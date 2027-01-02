// Every level file in this folder is a board, so a new one is proven without touching this test.
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { test } from "node:test";
import { meanPoints, rate } from "../../scripts/rate.ts";
import { parseBoard, type BoardData } from "../rules/board.ts";
import { FIRST_BOARD } from "../rules/boards.fixtures.ts";
import { findSolutions } from "../rules/solver.ts";
import { levels } from "./levels.ts";

const files = readdirSync(import.meta.dirname).filter((name) => /^level-\d+\.ts$/.test(name)).sort();
const inFolder = await Promise.all(files.map(async (name) => (await import(`./${name}`) as { board: BoardData }).board));
const boards = levels.map((data, index) => ({ level: index + 1, data, board: parseBoard(data) }));
const ratings = boards.map(({ board }) => rate(board)!);
const firstBoard = rate(parseBoard(FIRST_BOARD))!;

test("version 1 has 100 levels", () => {
  assert.equal(levels.length, 100);
});

test("the level list names every board file exactly once, in the order of their numbers", () => {
  assert.equal(files.length, levels.length);
  levels.forEach((data, index) => assert.equal(data, inFolder[index], `level ${index + 1}`));
});

for (const { level, board } of boards) {
  test(`level ${level} has exactly one solution and needs no guessing`, () => {
    assert.equal(findSolutions(board).length, 1);
    assert.notEqual(rate(board), null);
  });
}

// A second solver that shares no code with the game's: one column per row, read straight from the letters.
function solve(vaults: readonly string[], columns: number[] = []): number[][] {
  const row = columns.length;
  if (row === vaults.length) return [columns.map((column, r) => r * vaults.length + column)];
  return [...vaults.keys()].flatMap((column) => {
    const taken = columns.some((other, r) =>
      other === column || vaults[r]![other] === vaults[row]![column] || (r === row - 1 && Math.abs(other - column) < 2));
    return taken ? [] : solve(vaults, [...columns, column]);
  });
}

test("a second solver finds the same single solution on every level", () => {
  for (const { level, data, board } of boards) assert.deepEqual(solve(data.vaults), findSolutions(board), `level ${level}`);
});

test("no step of the no-guessing solver rules out a square of the solution", () => {
  for (const { level, data, board } of boards) {
    const solution = solve(data.vaults)[0]!;
    rate(board, (square) => assert.ok(!solution.includes(square), `level ${level}, square ${square}`));
  }
});

test("the sizes run from 5 x 5 to 10 x 10, each for its block of levels", () => {
  const sizes = [[5, 10], [6, 14], [7, 18], [8, 19], [9, 19], [10, 20]].flatMap(([size, count]) => Array(count).fill(size));
  assert.deepEqual(boards.map(({ board }) => board.size), sizes);
});

// Set 1 puts the levels in order (scripts/make-levels.ts). The other set is used here only, to check that order.
const sorting = boards.map(({ board }) => meanPoints(board, 1));
const other = boards.map(({ board }) => meanPoints(board, 5_000_011));
const sameSize = (i: number) => boards[i]!.board.size === boards[i - 1]!.board.size;

test("inside a size, no level costs fewer points on average than the one before; equals are told apart", () => {
  for (let i = 1; i < boards.length; i++) {
    const [before, after] = [ratings[i - 1]!, ratings[i]!];
    const tieBreak = after.points > before.points || (after.points === before.points && after.tightness > before.tightness);
    if (sameSize(i)) {
      assert.ok(sorting[i]! > sorting[i - 1]! || (sorting[i] === sorting[i - 1] && tieBreak),
        `level ${i + 1}: ${sorting[i - 1]} then ${sorting[i]}`);
    }
  }
});

test("on solving orders not used for sorting, no level is over 3% easier than the one before in its size", () => {
  for (let i = 1; i < boards.length; i++) {
    if (sameSize(i)) assert.ok(other[i]! >= other[i - 1]! * 0.97, `level ${i + 1}: ${other[i - 1]} then ${other[i]}`);
  }
});

test("levels 1 to 10 never need the hardest kind of step, which first appears at level 11", () => {
  assert.equal(ratings.findIndex((rating) => rating.hardest === 3) + 1, 11);
});

test("level 1 scores at least what Juan's request for a harder start set", () => {
  assert.ok(ratings[0]!.points >= 10);
});

test("levels 1 to 6 are easier than the first board, which a person found too hard to start on", () => {
  assert.deepEqual([firstBoard.points, firstBoard.hardest], [25, 2]);
  for (const rating of ratings.slice(0, 6)) assert.ok(rating.points < firstBoard.points, String(rating.points));
});

test("no level gives a gem away with a vault of one square", () => {
  ratings.forEach((rating, index) => assert.ok(rating.smallestVault > 1, `level ${index + 1}`));
});

test("no two levels have their gems on the same squares", () => {
  const places = boards.map(({ board }) => `${board.size}: ${findSolutions(board)[0]}`);
  assert.equal(new Set(places).size, levels.length);
});

// The eight ways to turn and mirror a board; vaults are renamed in reading order, so colours do not count.
function shape({ vaults }: BoardData): string {
  const size = vaults.length;
  const turns = [0, 1, 2, 3, 4, 5, 6, 7].map((way) => {
    const letters = Array.from({ length: size * size }, (_, square) => {
      let [row, column] = [Math.floor(square / size), square % size];
      if (way & 1) row = size - 1 - row;
      if (way & 2) column = size - 1 - column;
      if (way & 4) [row, column] = [column, row];
      return vaults[row]![column]!;
    });
    const names = [...new Set(letters)];
    return letters.map((letter) => names.indexOf(letter)).join("");
  });
  return turns.sort()[0]!;
}

test("no two levels are the same board, also turned or mirrored", () => {
  assert.equal(new Set(levels.map(shape)).size, levels.length);
});

test("the comparison of shapes sees through a turn and new vault letters", () => {
  assert.equal(shape({ vaults: ["AAB", "CAB", "CCB"] }), shape({ vaults: ["ZZX", "ZXX", "YYY"] }));
  assert.notEqual(shape({ vaults: ["AAB", "CAB", "CCB"] }), shape({ vaults: ["AAA", "BBB", "CCC"] }));
});
