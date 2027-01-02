import assert from "node:assert/strict";
import { test } from "node:test";
import { levelKey, loadLevel, saveLevel } from "./progress.ts";

function memory(start: Record<string, string> = {}) {
  const kept = new Map(Object.entries(start));
  return () => ({ getItem: (key: string) => kept.get(key) ?? null, setItem: (key: string, value: string) => void kept.set(key, value) });
}
const blocked = () => {
  throw new Error("blocked");
};

test("the level reached is kept", () => {
  const store = memory();
  saveLevel(store, "k", 7);
  assert.equal(loadLevel(store, "k", 10), 7);
});

test("nothing stored, or something that is not a level, starts at level 1", () => {
  assert.equal(loadLevel(memory(), "k", 10), 1);
  for (const bad of ["", "abc", "0", "-3", "2.5", "11", "99"]) assert.equal(loadLevel(memory({ k: bad }), "k", 10), 1, bad);
});

test("blocked storage starts at level 1 and does not throw", () => {
  assert.equal(loadLevel(blocked, "k", 10), 1);
  saveLevel(blocked, "k", 2);
});

test("progress through the first set of boards does not skip anyone ahead in the new one", () => {
  const store = memory({ "glitzdoku:/test/:level": "7" });
  assert.equal(loadLevel(store, levelKey("/test/"), 10), 1);
});

test("the test version and the released game keep their own level", () => {
  assert.notEqual(levelKey("/test/"), levelKey("/"));
});
