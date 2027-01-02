// Every file in this folder is a board, so a new one is proven without touching this test.
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { test } from "node:test";
import { parseBoard, type BoardData } from "../rules/board.ts";
import { findSolutions } from "../rules/solver.ts";

const files = readdirSync(import.meta.dirname).filter((name) => name.endsWith(".ts") && !name.endsWith(".test.ts"));
const boards = await Promise.all(files.map(async (name) => {
  const { board } = await import(`./${name}`) as { board: BoardData };
  return { name, board: parseBoard(board) };
}));

test("version 1 has one 10 x 10 board", () => {
  assert.equal(boards.filter(({ board }) => board.size === 10).length, 1);
});

for (const { name, board } of boards) {
  test(`${name} has exactly one solution`, () => {
    assert.equal(findSolutions(board).length, 1);
  });
}
