import assert from "node:assert/strict";
import { test } from "node:test";
import { parseBoard } from "./board.ts";

test("a board is read row by row, and equal letters share a vault", () => {
  assert.deepEqual(parseBoard({ vaults: ["XY", "XY"] }), { size: 2, vaultOf: [0, 1, 0, 1] });
});

test("a board that is not square is refused", () => {
  assert.throws(() => parseBoard({ vaults: ["AB", "A"] }), /square/);
  assert.throws(() => parseBoard({ vaults: ["ABC", "ABC"] }), /square/);
  assert.throws(() => parseBoard({ vaults: [] }), /square/);
});

test("a board needs as many vaults as it has rows", () => {
  assert.throws(() => parseBoard({ vaults: ["AA", "AA"] }), /vaults/);
  assert.throws(() => parseBoard({ vaults: ["AB", "CA"] }), /vaults/);
});

test("a vault in two separate pieces is refused, and a corner does not join them", () => {
  assert.throws(() => parseBoard({ vaults: ["AB", "BA"] }), /one piece/);
});
