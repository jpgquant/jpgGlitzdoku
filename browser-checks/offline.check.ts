// Home Screen files and offline play in Chromium and in WebKit: no server, a changed build, and both versions at once.
import assert from "node:assert/strict";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { chromium, devices, webkit, type Browser, type Page } from "playwright";
import { stamp } from "../scripts/stamp.ts";
import { levels } from "../src/boards/levels.ts";
import { parseBoard } from "../src/rules/board.ts";
import { findSolutions } from "../src/rules/solver.ts";
import { en } from "../src/texts/en.ts";
import { serve } from "./serve.ts";

const DIST = join(import.meta.dirname, "..", "dist");
const solution = findSolutions(parseBoard(levels[0]!))[0]!;

const cacheNames = (page: Page) => page.evaluate(async () => (await caches.keys()).sort());
const heading = (page: Page) => page.locator("h1").textContent();

async function visit(page: Page, url: string): Promise<void> {
  await page.goto(url, { waitUntil: "networkidle" });
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => {}));
}

// Waits until the new copy is the only one: the old one is deleted when the new worker takes over.
async function replaced(page: Page, old: string): Promise<void> {
  const deadline = Date.now() + 10_000;
  let names = await cacheNames(page);
  while (names.length !== 1 || names[0] === old) {
    assert.ok(Date.now() < deadline, `the old copy is still there: ${names}`);
    await page.waitForTimeout(100);
    names = await cacheNames(page);
  }
}

// Playwright's waitForFunction takes a promise for "yes" at once, so a check that needs one is asked over and over.
async function until(page: Page, check: () => Promise<boolean>): Promise<void> {
  const deadline = Date.now() + 10_000;
  while (!(await page.evaluate(check))) {
    assert.ok(Date.now() < deadline, `never happened: ${check}`);
    await page.waitForTimeout(100);
  }
}

// A new version is stored and stands by, with nothing else on its way.
const waiting = (page: Page) => until(page, async () => {
  const found = (await navigator.serviceWorker.getRegistration())!;
  return !!found.waiting && !found.installing;
});

async function solve(page: Page): Promise<void> {
  for (const gem of solution) {
    const square = page.locator(`[data-square="${gem}"]`);
    await square.tap();
    await square.tap();
  }
  assert.equal(await page.locator(".result-title").textContent(), en.wonTitle);
}

async function inFolder(run: (folder: string) => Promise<void>): Promise<void> {
  const folder = mkdtempSync(join(tmpdir(), "glitzdoku-"));
  try {
    cpSync(DIST, folder, { recursive: true });
    await run(folder);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}

function change(folder: string, heading: string): void {
  const file = join(folder, "index.html");
  writeFileSync(file, readFileSync(file, "utf8").replace(/<h1>.*<\/h1>/, `<h1>${heading}</h1>`));
  stamp(folder);
}

for (const [name, engine] of Object.entries({ chromium, webkit })) {
  async function withPage(check: (page: Page, browser: Browser) => Promise<void>): Promise<void> {
    const browser = await engine.launch();
    try {
      const page = await (await browser.newContext({ ...devices["iPhone 15"], locale: "en-NZ" })).newPage();
      const errors: string[] = [];
      // The game calls two taps a double tap by the time between them, which a slow machine stretches. Stop that clock.
      await page.addInitScript(() => Object.defineProperty(Event.prototype, "timeStamp", { get: () => 0 }));
      page.on("pageerror", (error) => errors.push(String(error)));
      page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
      await check(page, browser);
      assert.deepEqual(errors, []);
    } finally {
      await browser.close();
    }
  }

  test(`${name}: after one visit the game loads and is solved with no server`, () =>
    withPage(async (page) => {
      const site = await serve();
      await visit(page, site.url);
      site.close();
      await assert.rejects(fetch(site.url), "the server is still answering");
      await page.goto(`${site.url}?level=85`, { waitUntil: "load" });
      assert.equal(await page.locator(".level-name").textContent(), "Level 85", "the level link does not open offline");
      await page.goto(site.url, { waitUntil: "load" });
      await solve(page);
      await page.reload({ waitUntil: "load" });
      assert.equal(await page.locator(".level-name").textContent(), "Level 2", "the level reached is not kept");
      const head = await page.evaluate(() => Promise.all(
        [...document.querySelectorAll<HTMLLinkElement>("link[rel=manifest], link[rel=apple-touch-icon]")]
          .map(async (link) => (await caches.match(link.href)) !== undefined)));
      assert.deepEqual(head, [true, true], "the manifest and the Home Screen icon are not kept");
    }));

  test(`${name}: a changed build replaces the stored copy`, () =>
    withPage((page) => inFolder(async (folder) => {
      const site = await serve("/test/", folder);
      try {
        await visit(page, site.url);
        const before = await cacheNames(page);
        assert.equal(before.length, 1);
        await solve(page);
        change(folder, "Changed");
        // The first start still shows the stored copy, and fetches the new one behind it.
        await page.reload({ waitUntil: "load" });
        await replaced(page, before[0]!);
        await page.reload({ waitUntil: "load" });
        assert.equal(await heading(page), "Changed");
        assert.equal(await page.locator(".level-name").textContent(), "Level 2", "an update lost the level reached");
        site.close();
        await page.reload({ waitUntil: "load" });
        assert.equal(await heading(page), "Changed");
      } finally {
        site.close();
      }
    })));

  // The check's own wait for a worker to give up: nothing installing, waiting or active.
  const gaveUp = (page: Page) => until(page, async () => {
    const found = await navigator.serviceWorker.getRegistration();
    return !found || (!found.installing && !found.waiting && !found.active);
  });

  test(`${name}: a first visit that misses a file is put right by the next one`, () =>
    withPage((page) => inFolder(async (folder) => {
      // The page itself does not ask for this file, so only the offline copy misses it.
      const icon = join(folder, "icons", "icon-test-512.png");
      const kept = readFileSync(icon);
      rmSync(icon);
      const site = await serve("/test/", folder);
      try {
        await page.goto(site.url, { waitUntil: "networkidle" });
        await gaveUp(page);
        writeFileSync(icon, kept);
        await visit(page, site.url);
        site.close();
        await page.reload({ waitUntil: "load" });
        await solve(page);
      } finally {
        site.close();
      }
    })));

  test(`${name}: an update with a file of another version is refused, and the next good one is taken`, () =>
    withPage((page) => inFolder(async (folder) => {
      const site = await serve("/test/", folder);
      try {
        await visit(page, site.url);
        const before = await cacheNames(page);
        change(folder, "Changed");
        // Not stamped again: the server hands out a style sheet the new version was not built with.
        const style = join(folder, "style.css");
        const right = readFileSync(style, "utf8");
        writeFileSync(style, `${right}\n/* another version */`);
        await page.reload({ waitUntil: "load" });
        await until(page, async () => (await caches.keys()).length === 2);
        await until(page, async () => !(await navigator.serviceWorker.getRegistration())!.installing);
        await page.reload({ waitUntil: "load" });
        assert.equal(await heading(page), "Glitzdoku", "the refused update was shown");
        assert.ok((await cacheNames(page)).includes(before[0]!), "the working copy was thrown away");
        writeFileSync(style, right);
        await page.reload({ waitUntil: "load" });
        await replaced(page, before[0]!);
        await page.reload({ waitUntil: "load" });
        assert.equal(await heading(page), "Changed");
        site.close();
        await page.reload({ waitUntil: "load" });
        assert.equal(await heading(page), "Changed");
      } finally {
        site.close();
      }
    })));

  for (const otherPage of [false, true]) test(`${name}: a page still loading when an update lands gets one version only${otherPage ? ", with a second page open" : ""}`, () =>
    withPage((page) => inFolder(async (folder) => {
      const edit = (file: string, from: string, to: string) => {
        const path = join(folder, file);
        const text = readFileSync(path, "utf8");
        assert.ok(text.includes(from), `${file} no longer has ${from}`);
        writeFileSync(path, text.replace(from, to));
      };
      // This version hands out its list of levels 5 seconds late, which stands for a slow start.
      edit("service-worker.js", "if (!kept)",
        `if (url.pathname.endsWith("boards/levels.js")) await new Promise((done) => setTimeout(done, 5000));\n    if (!kept)`);
      stamp(folder);
      const site = await serve("/test/", folder);
      try {
        await visit(page, site.url);
        // A second page, fully loaded, is the one that could tell the new version to take over too early.
        if (otherPage) await visit(await page.context().newPage(), site.url);
        const before = await cacheNames(page);
        // The next version renames something one file takes from another, so a mix of the two cannot run.
        edit("boards/level-001.js", "export const board =", "export const renamed =");
        edit("boards/levels.js", "board as level001", "renamed as level001");
        change(folder, "Changed");
        await page.reload({ waitUntil: "load" });
        assert.equal(await page.locator("[data-square]").count(), 25, "the board did not come up");
        if (otherPage) {
          await page.reload({ waitUntil: "load" });
          assert.equal(await heading(page), "Glitzdoku", "the new version took over with two pages open");
          assert.equal(await page.locator("[data-square]").count(), 25);
          return;
        }
        await replaced(page, before[0]!);
        for (const start of ["second", "third"]) {
          await page.reload({ waitUntil: "load" });
          assert.equal(await heading(page), "Changed");
          assert.equal(await page.locator("[data-square]").count(), 25, `the board did not come up on the ${start} start`);
        }
      } finally {
        site.close();
      }
    })));

  test(`${name}: with a second page open a new version waits, and one page alone takes the latest`, () =>
    withPage((first) => inFolder(async (folder) => {
      const site = await serve("/test/", folder);
      try {
        await visit(first, site.url);
        const second = await first.context().newPage();
        await visit(second, site.url);
        const before = await cacheNames(first);
        change(folder, "Changed");
        await second.reload({ waitUntil: "load" });
        await waiting(first);
        await second.reload({ waitUntil: "load" });
        assert.equal(await heading(second), "Glitzdoku", "the new version took over with two pages open");
        // A later version takes the waiting one's place.
        change(folder, "Later");
        await second.reload({ waitUntil: "load" });
        await until(first, async () => (await caches.keys()).length === 3);
        await waiting(first);
        await second.close();
        // The page starts with a version already waiting, is alone, and lets it take over.
        await first.reload({ waitUntil: "load" });
        await replaced(first, before[0]!);
        await first.reload({ waitUntil: "load" });
        assert.equal(await heading(first), "Later");
        assert.equal(await first.locator("[data-square]").count(), 25);
      } finally {
        site.close();
      }
    })));

  test(`${name}: a page that asked and has gone does not bring a new version in`, () =>
    withPage((first) => inFolder(async (folder) => {
      const site = await serve("/test/", folder);
      try {
        await visit(first, site.url);
        // A first visit is not yet served by a worker, and only a served page holds a new version back.
        await first.reload({ waitUntil: "load" });
        const second = await first.context().newPage();
        await visit(second, site.url);
        const before = await cacheNames(first);
        change(folder, "Changed");
        // The next version counts the pages a second after it is asked, so the one that asks can be gone by then.
        const worker = join(folder, "service-worker.js");
        const code = readFileSync(worker, "utf8");
        assert.ok(code.includes("const pages ="), "the worker no longer counts its pages this way");
        writeFileSync(worker, code.replace("const pages =", "await new Promise((done) => setTimeout(done, 1000));\n        const pages ="));
        stamp(folder);
        await second.reload({ waitUntil: "load" });
        await waiting(first);
        await first.waitForTimeout(1500);
        await second.evaluate(async () => (await navigator.serviceWorker.getRegistration())!.waiting!.postMessage("take over"));
        await second.close();
        // By now the one page left is the only one counted, but it is not the one that asked.
        await first.waitForTimeout(2000);
        await waiting(first);
        assert.ok((await cacheNames(first)).includes(before[0]!), "a page that had gone brought the new version in");
        await first.reload({ waitUntil: "load" });
        await replaced(first, before[0]!);
        await first.reload({ waitUntil: "load" });
        assert.equal(await heading(first), "Changed");
      } finally {
        site.close();
      }
    })));

  test(`${name}: the test version and the released game keep their own files, language and name`, () =>
    withPage((page) => inFolder(async (folder) => {
      cpSync(DIST, join(folder, "test"), { recursive: true });
      change(join(folder, "test"), "Test build");
      const site = await serve("/", folder);
      try {
        await visit(page, site.url);
        await page.locator(".language").click();
        // The released game's worker is in charge of /test/ until the test version has its own, and must let it through.
        await visit(page, `${site.url}test/`);
        assert.equal(await heading(page), "Test build");
        assert.equal(await page.locator("html").getAttribute("lang"), "en");
        const names = await cacheNames(page);
        assert.deepEqual(names.map((cache) => cache.split(":")[1]), ["/", "/test/"]);
        const installed = () => page.evaluate(() =>
          document.querySelector('meta[name="apple-mobile-web-app-title"]')!.getAttribute("content"));
        assert.equal(await installed(), "Glitzdoku Test");
        site.close();
        await page.goto(site.url, { waitUntil: "load" });
        assert.equal(await heading(page), "Glitzdoku");
        assert.equal(await page.locator("html").getAttribute("lang"), "de");
        assert.equal(await installed(), "Glitzdoku");
        await page.goto(`${site.url}test/`, { waitUntil: "load" });
        assert.equal(await heading(page), "Test build");
        assert.deepEqual(await cacheNames(page), names);
      } finally {
        site.close();
      }
    })));
}
