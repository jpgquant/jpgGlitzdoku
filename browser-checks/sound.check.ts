// Records the notes the built game really starts, in the browser's own sound system. No check here can hear them.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { chromium, devices, webkit, type BrowserContextOptions, type Page } from "playwright";
import { levels } from "../src/boards/levels.ts";
import { parseBoard } from "../src/rules/board.ts";
import { findSolutions } from "../src/rules/solver.ts";
import { SOUNDS, type Sound } from "../src/screen/sound.ts";
import { de } from "../src/texts/de.ts";
import { en } from "../src/texts/en.ts";
import { serve } from "./serve.ts";

const board = parseBoard(levels[0]!);
const gems = findSolutions(board)[0]!;
const wrong = [...board.vaultOf.keys()].filter((square) => !gems.includes(square));
const SHOTS = process.env.SHOTS;
const PHONE = devices["iPhone 15"];

let site: Awaited<ReturnType<typeof serve>>;
before(async () => { site = await serve(); });
after(() => site.close());

type Recorded = { notes: number[]; opened: number };

function record(): void {
  const kept: Recorded = { notes: [], opened: 0 };
  Object.assign(window, { recorded: kept });
  const Real = window.AudioContext;
  window.AudioContext = class extends Real {
    constructor() {
      super();
      kept.opened++;
    }
  };
  const start = AudioScheduledSourceNode.prototype.start;
  AudioScheduledSourceNode.prototype.start = function (when) {
    kept.notes.push((this as OscillatorNode).frequency.value);
    start.call(this, when);
  };
}

const recorded = (page: Page) => page.evaluate(() => (window as unknown as { recorded: Recorded }).recorded);
const hz = (...sounds: Sound[]) => sounds.flatMap((sound) => SOUNDS[sound].map((note) => note.hz));
const pause = (page: Page) => page.waitForTimeout(450);

async function tap(page: Page, square: number, touch: boolean): Promise<void> {
  const box = (await page.locator(`[data-square="${square}"]`).boundingBox())!;
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
  if (touch) await page.touchscreen.tap(x, y);
  else await page.mouse.click(x, y);
}

async function place(page: Page, square: number, touch = true): Promise<void> {
  await tap(page, square, touch);
  await tap(page, square, touch);
  await page.waitForTimeout(250);
}

for (const [name, engine] of Object.entries({ chromium, webkit })) {
  async function run(options: BrowserContextOptions, check: (page: Page) => Promise<void>, prepare = record) {
    const browser = await engine.launch();
    try {
      const page = await (await browser.newContext(options)).newPage();
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(String(error)));
      page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
      await page.addInitScript(prepare);
      await page.goto(site.url, { waitUntil: "networkidle" });
      await check(page);
      assert.deepEqual(errors, []);
    } finally {
      await browser.close();
    }
  }

  // Touching only the board, as the first thing done after opening the game.
  for (const [size, device, touch] of [["desktop", {}, false], ["iPhone", PHONE, true]] as const) {
    test(`${name}, ${size}: a mark is silent, and a right gem, a wrong gem and a win each sound`, () =>
      run(device, async (page) => {
        await tap(page, wrong[0]!, touch);
        await pause(page);
        assert.deepEqual((await recorded(page)).notes, []);
        await place(page, gems[0]!, touch);
        assert.deepEqual((await recorded(page)).notes, hz("gem"));
        await place(page, wrong[1]!, touch);
        assert.deepEqual((await recorded(page)).notes, hz("gem", "wrong"));
        for (const gem of gems.slice(1)) await place(page, gem, touch);
        const between = gems.slice(1, -1).map(() => "gem" as const);
        assert.deepEqual(await recorded(page), { notes: hz("gem", "wrong", ...between, "won"), opened: 1 });
      }));
  }

  test(`${name}: the third wrong gem sounds the loss`, () =>
    run(PHONE, async (page) => {
      for (const square of wrong.slice(0, 3)) await place(page, square);
      assert.deepEqual((await recorded(page)).notes, hz("wrong", "wrong", "lost"));
    }));

  // Locking the phone or switching apps hides the page; leaving it sends pagehide.
  for (const [how, putAway] of [
    ["left", () => { window.dispatchEvent(new Event("pagehide")); }],
    ["hidden", () => {
      Object.defineProperty(document, "visibilityState", { get: () => "hidden", configurable: true });
      document.dispatchEvent(new Event("visibilitychange"));
    }],
  ] as const) {
    test(`${name}: after the page was ${how}, the next gem sounds again from a new sound system`, () =>
      run(PHONE, async (page) => {
        await place(page, gems[0]!);
        await page.evaluate(putAway);
        await place(page, gems[1]!);
        assert.deepEqual(await recorded(page), { notes: hz("gem", "gem"), opened: 2 });
      }));
  }

  test(`${name}: the button turns sound off, it stays off after a reload, and on again`, () =>
    run(PHONE, async (page) => {
      const button = page.locator(".sound");
      assert.equal(await button.getAttribute("aria-label"), en.sound);
      assert.equal(await button.getAttribute("aria-pressed"), "true");
      await button.tap();
      assert.equal(await button.getAttribute("aria-pressed"), "false");
      await page.reload({ waitUntil: "networkidle" });
      assert.equal(await button.getAttribute("aria-pressed"), "false");
      await place(page, gems[0]!);
      await place(page, wrong[0]!);
      assert.deepEqual(await recorded(page), { notes: [], opened: 0 });
      await button.tap();
      await place(page, gems[1]!);
      assert.deepEqual(await recorded(page), { notes: hz("gem"), opened: 1 });
    }));

  for (const [how, prepare] of [
    ["no sound system", () => { Object.assign(window, { AudioContext: undefined }); }],
    ["a sound system that refuses to start", () => {
      window.AudioContext.prototype.resume = () => Promise.reject(new Error("refused"));
      Object.defineProperty(window.AudioContext.prototype, "state", { get: () => "suspended" });
    }],
  ] as const) {
    test(`${name}: with ${how} the board can still be won`, () =>
      run(PHONE, async (page) => {
        for (const gem of gems) await place(page, gem);
        await page.locator(".again").waitFor({ state: "visible" });
      }, prepare));
  }

  test(`${name}: at 320 points the sound button is a full touch target on one line, in both languages`, () =>
    run({ ...PHONE, viewport: { width: 320, height: 568 }, locale: "de-DE" }, async (page) => {
      for (const label of [de.sound, en.sound]) {
        assert.equal(await page.locator(".sound").getAttribute("aria-label"), label);
        const sound = (await page.locator(".sound").boundingBox())!;
        const language = (await page.locator(".language").boundingBox())!;
        assert.ok(sound.width >= 44 && sound.height >= 44, `${sound.width} x ${sound.height}`);
        assert.equal(sound.y, language.y);
        assert.ok(language.x + language.width <= 320);
        await page.locator(".language").click();
      }
    }));

  // No error check: WebKit's screenshot adds its own style, which the page's security rule rightly refuses.
  if (SHOTS) test(`${name}: screenshots for the pull request`, async () => {
    const browser = await engine.launch();
    try {
      const page = await (await browser.newContext({ ...PHONE, viewport: { width: 320, height: 568 }, locale: "de-DE" })).newPage();
      await page.goto(site.url, { waitUntil: "networkidle" });
      await page.screenshot({ path: `${SHOTS}/${name}-sound-on.png` });
      await page.locator(".sound").tap();
      await page.screenshot({ path: `${SHOTS}/${name}-sound-off.png` });
    } finally {
      await browser.close();
    }
  });
}
