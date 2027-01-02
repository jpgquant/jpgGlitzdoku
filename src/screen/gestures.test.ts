import assert from "node:assert/strict";
import { test } from "node:test";
import { DOUBLE_TAP_MS, gestures } from "./gestures.ts";

// A 4 x 4 board, squares numbered row by row.
const SIZE = 4;

function tap(input: ReturnType<typeof gestures>, square: number, at: number) {
  input.down(square % SIZE, Math.floor(square / SIZE), at);
  return input.up(at + 50);
}

test("one tap is a tap", () => {
  assert.deepEqual(tap(gestures(SIZE), 5, 0), { type: "tap", square: 5 });
});

test("a second tap on the same square in time places a gem", () => {
  const input = gestures(SIZE);
  tap(input, 5, 0);
  assert.deepEqual(tap(input, 5, 200), { type: "place", square: 5 });
});

test("a slow second tap is just another tap", () => {
  const input = gestures(SIZE);
  tap(input, 5, 0);
  assert.deepEqual(tap(input, 5, 50 + DOUBLE_TAP_MS + 1), { type: "tap", square: 5 });
});

test("two quick taps on different squares are two taps", () => {
  const input = gestures(SIZE);
  tap(input, 5, 0);
  assert.deepEqual(tap(input, 6, 100), { type: "tap", square: 6 });
});

test("a third quick tap starts again instead of placing twice", () => {
  const input = gestures(SIZE);
  tap(input, 5, 0);
  tap(input, 5, 100);
  assert.deepEqual(tap(input, 5, 200), { type: "tap", square: 5 });
});

test("a drag along a row covers every square from the start", () => {
  const input = gestures(SIZE);
  input.down(0, 1, 0);
  assert.deepEqual(input.move(3, 1), { type: "drag", squares: [4, 5, 6, 7] });
  assert.equal(input.up(100), null);
});

test("a drag keeps to the line it started on, even when the finger drifts", () => {
  const input = gestures(SIZE);
  input.down(2, 0, 0);
  input.move(2, 1);
  assert.deepEqual(input.move(3, 1), { type: "drag", squares: [2, 6] });
  assert.deepEqual(input.move(3, 3), { type: "drag", squares: [2, 6, 10, 14] });
});

test("a drag that leaves the board stops at the edge", () => {
  const input = gestures(SIZE);
  input.down(1, 0, 0);
  assert.deepEqual(input.move(9, -2), { type: "drag", squares: [1, 2, 3] });
});

test("moving inside one square is still a tap", () => {
  const input = gestures(SIZE);
  input.down(1, 0, 0);
  assert.equal(input.move(1, 0), null);
  assert.deepEqual(input.up(50), { type: "tap", square: 1 });
});

test("a drag is not the first half of a double tap", () => {
  const input = gestures(SIZE);
  input.down(0, 0, 0);
  input.move(1, 0);
  input.up(50);
  assert.deepEqual(tap(input, 0, 100), { type: "tap", square: 0 });
});

test("a cancelled touch does nothing, and reset forgets the last tap", () => {
  const input = gestures(SIZE);
  input.down(0, 0, 0);
  input.cancel();
  assert.equal(input.up(50), null);
  tap(input, 0, 100);
  input.reset();
  assert.deepEqual(tap(input, 0, 200), { type: "tap", square: 0 });
});

test("a press the system cuts off ends a waiting double tap", () => {
  const input = gestures(SIZE);
  tap(input, 5, 0);
  input.down(1, 1, 100);
  input.cancel();
  assert.deepEqual(tap(input, 5, 200), { type: "tap", square: 5 });
});
