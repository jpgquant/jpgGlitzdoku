import assert from "node:assert/strict";
import { test } from "node:test";
import { parseBoard } from "./board.ts";
import { FIRST_BOARD, NO_SOLUTION, ONE_SOLUTION, TWO_SOLUTIONS } from "./boards.fixtures.ts";
import { newGame, play, vaultsWithGem, type Game, type Move } from "./game.ts";

const board = parseBoard(ONE_SOLUTION);
const RIGHT = [1, 7, 8, 14] as const;
const place = (square: number): Move => ({ type: "place", square });
const tap = (square: number): Move => ({ type: "tap", square });
const after = (...moves: Move[]): Game => moves.reduce(play, newGame(board));

test("a new game is empty, with three hearts", () => {
  const game = newGame(board);
  assert.deepEqual(game.squares, Array(16).fill("empty"));
  assert.equal(game.hearts, 3);
  assert.equal(game.status, "playing");
});

test("a board without exactly one solution cannot be played", () => {
  assert.throws(() => newGame(parseBoard(TWO_SOLUTIONS)), /exactly one solution/);
  assert.throws(() => newGame(parseBoard(NO_SOLUTION)), /exactly one solution/);
});

test("a tap marks a square and a second tap clears it", () => {
  assert.equal(after(tap(0)).squares[0], "marked");
  assert.equal(after(tap(0), tap(0)).squares[0], "empty");
});

test("a drag marks every square it crosses and never clears one", () => {
  const game = after(tap(0), place(1), { type: "drag", squares: [0, 1, 2, 3] });
  assert.deepEqual(game.squares.slice(0, 4), ["marked", "gem", "marked", "marked"]);
  // The bottom row touches no gem, so here only the drag can have marked it; dragging again clears nothing.
  const row: Move = { type: "drag", squares: [12, 13, 14, 15] };
  assert.deepEqual(after(tap(12), row, row).squares.slice(12), Array(4).fill("marked"));
});

test("a right gem crosses off its row, its column and every square touching it, but not the rest of its vault", () => {
  // The gem on square 5 (row 1, column 6) has vault squares such as 10, 12 and 13 that the player must cross off.
  const game = play(newGame(parseBoard(FIRST_BOARD)), place(5));
  const letters = FIRST_BOARD.vaults.join("");
  const row = [0, 1, 2, 3, 4, 6, 7, 8, 9];
  const column = [15, 25, 35, 45, 55, 65, 75, 85, 95];
  const touching = [4, 6, 14, 15, 16];
  const vault = [...[...letters].keys()].filter((square) => square !== 5 && letters[square] === letters[5]);
  const expected = [...new Set([...row, ...column, ...touching])].sort((a, b) => a - b);
  assert.deepEqual([...game.squares.keys()].filter((square) => game.squares[square] === "marked"), expected);
  assert.ok([10, 12, 13].every((square) => vault.includes(square) && game.squares[square] === "empty"));
});

test("crossing off leaves the player's marks, wrong squares and gems as they are", () => {
  const game = after(place(3), tap(6), place(7));
  assert.deepEqual([game.squares[3], game.squares[6], game.squares[7]], ["wrong", "marked", "gem"]);
  assert.equal(after(place(1), place(7)).squares[1], "gem");
});

test("a wrong gem crosses off no other square", () => {
  assert.equal(after(place(0)).squares.filter((square) => square !== "empty").length, 1);
});

test("a crossed-off square can be cleared by a tap, like any mark", () => {
  assert.equal(after(place(7), tap(3)).squares[3], "empty");
});

test("a right gem is placed and costs nothing", () => {
  const game = after(place(1));
  assert.equal(game.squares[1], "gem");
  assert.equal(game.hearts, 3);
});

test("a right gem can go on a square the player had marked", () => {
  assert.equal(after(tap(1), place(1)).squares[1], "gem");
});

test("a gem outside the solution costs a heart, even if it breaks no visible rule yet", () => {
  const game = after(place(0));
  assert.equal(game.hearts, 2);
  assert.equal(game.squares[0], "wrong");
});

test("a wrong square stays marked, and trying it again costs nothing", () => {
  const game = after(place(0), tap(0), { type: "drag", squares: [0] }, place(0));
  assert.equal(game.squares[0], "wrong");
  assert.equal(game.hearts, 2);
});

test("a tap or a gem on a square that already has a gem changes nothing", () => {
  const game = after(place(1));
  assert.deepEqual(play(game, tap(1)), game);
  assert.deepEqual(play(game, place(1)), game);
});

test("the third wrong gem loses the game", () => {
  assert.equal(after(place(0), place(2)).status, "playing");
  const game = after(place(0), place(2), place(3));
  assert.equal(game.hearts, 0);
  assert.equal(game.status, "lost");
});

test("the last gem wins, also with one heart left", () => {
  assert.equal(after(...RIGHT.slice(0, 3).map(place)).status, "playing");
  const game = after(place(0), place(2), ...RIGHT.map(place));
  assert.equal(game.hearts, 1);
  assert.equal(game.status, "won");
});

test("nothing changes after the game has ended", () => {
  for (const game of [after(place(0), place(2), place(3)), after(...RIGHT.map(place))]) {
    for (const move of [tap(4), place(1), place(5), { type: "drag", squares: [4] } as const]) {
      assert.deepEqual(play(game, move), game);
    }
  }
});

test("a move never changes the game it was made from", () => {
  const game = newGame(board);
  play(game, place(0));
  play(game, tap(5));
  assert.deepEqual(game, newGame(board));
});

test("a square that is not on the board is refused", () => {
  for (const square of [-1, 16, 1.5]) {
    assert.throws(() => play(newGame(board), tap(square)), /no square/);
    assert.throws(() => play(newGame(board), { type: "drag", squares: [0, square] }), /no square/);
    assert.throws(() => play(newGame(board), place(square)), /no square/);
  }
});

test("the game knows which vaults have their gem", () => {
  assert.deepEqual(vaultsWithGem(after(place(0), place(7))), [false, true, false, false]);
});
