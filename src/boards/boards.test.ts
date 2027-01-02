// Every level file in this folder is a board, so a new one is proven without touching this test.
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { test } from "node:test";
import { rate } from "../../scripts/rate.ts";
import { parseBoard, type BoardData } from "../rules/board.ts";
import { FIRST_BOARD } from "../rules/boards.fixtures.ts";
import { findSolutions } from "../rules/solver.ts";
import { levels } from "./levels.ts";

const files = readdirSync(import.meta.dirname).filter((name) => /^level-\d+\.ts$/.test(name)).sort();
const inFolder = await Promise.all(files.map(async (name) => (await import(`./${name}`) as { board: BoardData }).board));
const boards = levels.map((data, index) => ({ level: index + 1, board: parseBoard(data) }));
const ratings = boards.map(({ board }) => rate(board)!);
const firstBoard = rate(parseBoard(FIRST_BOARD))!;

test("version 1 has 10 levels", () => {
  assert.equal(levels.length, 10);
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

test("each level is harder than the one before: size and kind of step never drop, points always rise", () => {
  for (let i = 1; i < boards.length; i++) {
    const level = `level ${i + 1}`;
    assert.ok(boards[i]!.board.size >= boards[i - 1]!.board.size, level);
    assert.ok(ratings[i]!.hardest >= ratings[i - 1]!.hardest, level);
    assert.ok(ratings[i]!.points > ratings[i - 1]!.points, level);
  }
});

test("levels run from 7 x 7 to 10 x 10", () => {
  assert.deepEqual([boards[0]!.board.size, boards.at(-1)!.board.size], [7, 10]);
});

test("level 1 starts with a free first gem, a vault of one square", () => {
  assert.equal(ratings[0]!.smallestVault, 1);
});

test("each level scores at least what Juan's request for a harder start set", () => {
  [10, 13, 16, 17, 20, 23, 35, 51, 60, 70].forEach((points, index) =>
    assert.ok(ratings[index]!.points >= points, `level ${index + 1}: ${ratings[index]!.points}`));
});

test("levels 1 to 6 are easier than the first board, which a person found too hard to start on", () => {
  assert.deepEqual([firstBoard.points, firstBoard.hardest], [25, 2]);
  for (const rating of ratings.slice(0, 6)) assert.ok(rating.points < firstBoard.points, String(rating.points));
});

test("levels 4 to 10 give no gem away with a vault of one square", () => {
  for (const rating of ratings.slice(3)) assert.ok(rating.smallestVault > 1);
});
