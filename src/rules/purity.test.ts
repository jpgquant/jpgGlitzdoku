// Product rule: rule files never read the screen, a clock or chance (AGENTS.md).
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

const OUTSIDE_WORLD = /\b(?:document|window|Date|performance|setTimeout|setInterval|requestAnimationFrame|localStorage)\b|Math\.random/;

test("rule files read no screen, clock, storage or chance", () => {
  const files = readdirSync(import.meta.dirname).filter((name) => name.endsWith(".ts") && !name.endsWith(".test.ts"));
  assert.ok(files.includes("game.ts"));
  for (const name of files) {
    assert.doesNotMatch(readFileSync(join(import.meta.dirname, name), "utf8"), OUTSIDE_WORLD, name);
  }
});

test("the check itself catches them", () => {
  for (const line of ["document.title", "window.innerWidth", "Date.now()", "Math.random()"]) {
    assert.match(line, OUTSIDE_WORLD);
  }
});
