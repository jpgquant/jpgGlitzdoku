import assert from "node:assert/strict";
import { test } from "node:test";
import { parseBoard } from "./board.ts";
import { NO_SOLUTION, ONE_SOLUTION, TWO_SOLUTIONS } from "./boards.fixtures.ts";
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
