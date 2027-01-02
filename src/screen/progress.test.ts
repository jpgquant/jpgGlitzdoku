import assert from "node:assert/strict";
import { test } from "node:test";
import { askedLevel, levelKey, loadLevel, saveLevel, saveReached } from "./progress.ts";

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

test("a tab that is behind does not lower the level another tab reached", () => {
  const store = memory({ k: "7" });
  saveReached(store, "k", 3, 10);
  assert.equal(loadLevel(store, "k", 10), 7);
  saveReached(store, "k", 8, 10);
  assert.equal(loadLevel(store, "k", 10), 8);
});

test("a tab that is not further writes nothing, so it cannot undo a save made at the same moment", () => {
  const written: string[] = [];
  const store = () => ({ getItem: () => "7", setItem: (_: string, value: string) => void written.push(value) });
  saveReached(store, "k", 3, 10);
  saveReached(store, "k", 7, 10);
  assert.deepEqual(written, []);
  saveReached(store, "k", 8, 10);
  assert.deepEqual(written, ["8"]);
});

test("nothing stored, or something that is not a level, starts at level 1", () => {
  assert.equal(loadLevel(memory(), "k", 10), 1);
  for (const bad of ["", "abc", "0", "-3", "2.5", "11", "99"]) assert.equal(loadLevel(memory({ k: bad }), "k", 10), 1, bad);
});

test("blocked storage starts at level 1 and does not throw", () => {
  assert.equal(loadLevel(blocked, "k", 10), 1);
  saveLevel(blocked, "k", 2);
});

test("progress through an earlier set of boards does not skip anyone ahead in the new one", () => {
  const store = memory({ "glitzdoku:/test/:level": "7", "glitzdoku:/test/:level:2": "9" });
  assert.equal(loadLevel(store, levelKey("/test/"), 100), 1);
});

test("the test version and the released game keep their own level", () => {
  assert.notEqual(levelKey("/test/"), levelKey("/"));
});

test("the test version opens the level asked for in its address", () => {
  assert.equal(askedLevel("/test/", "?level=85", 100), 85);
  assert.equal(askedLevel("/test/index.html", "?level=100", 100), 100);
});

test("the main address ignores a level in its address", () => {
  assert.equal(askedLevel("/", "?level=85", 100), null);
  assert.equal(askedLevel("/index.html", "?level=85", 100), null);
});

test("a level that does not exist is ignored", () => {
  for (const bad of ["", "?level=", "?level=0", "?level=101", "?level=abc", "?level=2.5", "?level=-1", "?level=1e1"]) {
    assert.equal(askedLevel("/test/", bad, 100), null, bad);
  }
});
