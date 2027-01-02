import assert from "node:assert/strict";
import { test } from "node:test";
import { parseBoard } from "./board.ts";
import { NO_SOLUTION, ONE_SOLUTION, TWO_SOLUTIONS } from "./boards.fixtures.ts";
import { conflicts, findSolutions } from "./solver.ts";

// A 6 x 6 board whose vaults are columns, except that the first one also takes the bottom row.
const board = parseBoard({ vaults: ["ABCDEF", "ABCDEF", "ABCDEF", "ABCDEF", "ABCDEF", "AAAAAA"] });
const at = (row: number, column: number) => row * 6 + column;

test("two gems in one row break a rule", () => {
  assert.equal(conflicts(board, at(0, 0), at(0, 3)), true);
});

test("two gems in one column break a rule", () => {
  assert.equal(conflicts(board, at(0, 1), at(4, 1)), true);
});

test("two gems in one vault break a rule", () => {
  assert.equal(conflicts(board, at(2, 0), at(5, 5)), true);
});

test("two gems that touch break a rule, also at a corner", () => {
  assert.equal(conflicts(board, at(1, 1), at(2, 2)), true);
  assert.equal(conflicts(board, at(1, 2), at(2, 1)), true);
});

test("gems in different rows, columns and vaults that do not touch are fine", () => {
  assert.equal(conflicts(board, at(0, 0), at(1, 2)), false);
  assert.equal(conflicts(board, at(0, 0), at(2, 2)), false);
});

test("the last square of a row and the first of the next do not touch", () => {
  assert.equal(conflicts(board, at(0, 5), at(1, 0)), false);
});

test("a board with one solution gives exactly that one", () => {
  assert.deepEqual(findSolutions(parseBoard(ONE_SOLUTION)), [[1, 7, 8, 14]]);
});

test("a board with two solutions gives both", () => {
  assert.deepEqual(findSolutions(parseBoard(TWO_SOLUTIONS)), [[1, 7, 8, 14], [2, 4, 11, 13]]);
});

test("a board without a solution gives none", () => {
  assert.deepEqual(findSolutions(parseBoard(NO_SOLUTION)), []);
});

test("the search stops at the limit", () => {
  assert.equal(findSolutions(parseBoard(TWO_SOLUTIONS), 1).length, 1);
});
