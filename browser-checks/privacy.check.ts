// Product rule: nothing is sent or loaded anywhere else. Every request of a whole game is looked at, the service
// worker's too, which the page's own rules do not bind. Only Chromium reports a service worker's requests.
import assert from "node:assert/strict";
import { readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { chromium } from "playwright";
import { levels } from "../src/boards/levels.ts";
import { parseBoard } from "../src/rules/board.ts";
import { findSolutions } from "../src/rules/solver.ts";
import { serve } from "./serve.ts";

const DIST = join(import.meta.dirname, "..", "dist");
const built = readdirSync(DIST, { recursive: true, encoding: "utf8" }).filter((file) => statSync(join(DIST, file)).isFile());

test("chromium: a whole game asks for nothing but the game's own files", async () => {
  const site = await serve();
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext();
    const asked: { url: string; method: string; worker: boolean }[] = [];
    context.on("request", (request) =>
      asked.push({ url: request.url(), method: request.method(), worker: request.serviceWorker() !== null }));
    const page = await context.newPage();
    await page.goto(site.url, { waitUntil: "networkidle" });
    await page.evaluate(() => navigator.serviceWorker.ready.then(() => {}));
    const board = parseBoard(levels[0]!);
    const solution = findSolutions(board)[0]!;
    const wrong = [...board.vaultOf.keys()].find((square) => !solution.includes(square))!;
    for (const square of [wrong, ...solution]) {
      await page.locator(`[data-square="${square}"]`).dblclick();
      await page.waitForTimeout(450);
    }
    await page.locator(".again").click();
    await page.locator(".language").click();
    await page.locator(".sound").click();
    await page.reload({ waitUntil: "networkidle" });

    const own = new Set([site.url, ...built.map((file) => new URL(file, site.url).href), new URL("/favicon.ico", site.url).href]);
    assert.ok(asked.some((request) => request.worker), "the service worker's requests were not seen");
    assert.deepEqual(asked.filter((request) => request.method !== "GET" || !own.has(request.url)), []);
  } finally {
    await browser.close();
    site.close();
  }
});
