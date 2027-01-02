// Plays the built game in Chromium and in WebKit: taps, drags, gems, hearts, win, loss and both languages.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { chromium, devices, webkit, type Browser, type BrowserContextOptions, type Page } from "playwright";
import { levels } from "../src/boards/levels.ts";
import { parseBoard } from "../src/rules/board.ts";
import { findSolutions, inLineOrTouching } from "../src/rules/solver.ts";
import { de } from "../src/texts/de.ts";
import { en } from "../src/texts/en.ts";
import { serve } from "./serve.ts";

// Most checks play the last level, a 10 x 10 board, as if it had been reached.
const board = parseBoard(levels.at(-1)!);
const solution = findSolutions(board)[0]!;
const solutionOf = (level: number) => findSolutions(parseBoard(levels[level - 1]!))[0]!;
const LEVEL_KEY = "glitzdoku:/test/:level:3";
const wrong = [...board.vaultOf.keys()].filter((square) => !solution.includes(square));
const SHOTS = process.env.SHOTS;
const PHONE = devices["iPhone 15"];

let site: Awaited<ReturnType<typeof serve>>;
before(async () => { site = await serve(); });
after(() => site.close());

async function centre(page: Page, square: number): Promise<{ x: number; y: number }> {
  const box = (await page.locator(`[data-square="${square}"]`).boundingBox())!;
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

async function tap(page: Page, square: number, touch: boolean): Promise<void> {
  const { x, y } = await centre(page, square);
  if (touch) await page.touchscreen.tap(x, y);
  else await page.mouse.click(x, y);
}

async function place(page: Page, square: number, touch: boolean): Promise<void> {
  await tap(page, square, touch);
  await tap(page, square, touch);
}

const state = (page: Page, square: number) => page.locator(`[data-square="${square}"]`).getAttribute("data-state");
const states = (page: Page, squares: number[]) => Promise.all(squares.map((square) => state(page, square)));
const heartsLeft = (page: Page) => page.locator(".heart:not(.lost)").count();
// Longer than the time in which a second tap counts as a double tap.
const pause = (page: Page) => page.waitForTimeout(450);

async function open(
  browser: Browser, options: BrowserContextOptions, errors: string[], stored: string | null = String(levels.length),
): Promise<Page> {
  const page = await (await browser.newContext(options)).newPage();
  // Only when nothing is stored yet, so that a reload keeps what the game itself saved.
  if (stored !== null) await page.addInitScript(([key, value]) => {
    if (localStorage.getItem(key!) === null) localStorage.setItem(key!, value!);
  }, [LEVEL_KEY, stored]);
  page.on("pageerror", (error) => errors.push(String(error)));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  await page.goto(site.url, { waitUntil: "networkidle" });
  return page;
}

for (const [name, engine] of Object.entries({ chromium, webkit })) {
  async function run(
    options: BrowserContextOptions, check: (page: Page, browser: Browser) => Promise<void>, stored?: string | null,
  ) {
    const browser = await engine.launch();
    const errors: string[] = [];
    try {
      await check(await open(browser, options, errors, stored), browser);
      assert.deepEqual(errors, []);
    } finally {
      await browser.close();
    }
  }

  test(`${name}: each rule's picture shows what the rule says`, () =>
    run(PHONE, async (page) => {
      const shown = await page.locator(".rule").evaluateAll(([vaults, lines, touch]) => {
        const all = (rule: Element, part: string) => [...rule.querySelectorAll<SVGGeometryElement>(part)];
        const middle = (part: SVGGeometryElement) => {
          const box = part.getBBox();
          return new DOMPoint(box.x + box.width / 2, box.y + box.height / 2);
        };
        const gem = middle(all(lines!, ".rule-gem")[0]!);
        const ringed = middle(all(touch!, ".rule-gem")[0]!);
        const halo = middle(all(touch!, ".halo")[0]!);
        return {
          gemsPerVault: all(vaults!, ".shape").map((shape) => all(vaults!, ".rule-gem").filter((g) => shape.isPointInFill(middle(g))).length),
          beams: all(lines!, ".beam").map((beam) => {
            const box = beam.getBBox();
            return [beam.isPointInFill(gem), Math.max(box.width, box.height)];
          }),
          ringAroundGem: [halo.x === ringed.x, Math.abs(halo.y - ringed.y) < 1],
          texts: [vaults!, lines!, touch!].map((rule) => rule.querySelector(".rule-text")!.textContent),
        };
      });
      assert.deepEqual(shown, {
        gemsPerVault: [1, 1],
        beams: [[true, 30], [true, 30]],
        ringAroundGem: [true, true],
        texts: [en.ruleVaults, en.ruleLines, en.ruleTouch],
      });
    }));

  for (const [size, device, touch] of [["desktop", {}, false], ["iPhone", PHONE, true]] as const) {
    test(`${name}, ${size}: tap marks and unmarks, double tap places, the board is won and replayed`, () =>
      run(device, async (page) => {
        const first = wrong[0]!;
        await tap(page, first, touch);
        assert.equal(await state(page, first), "marked");
        await pause(page);
        await tap(page, first, touch);
        assert.equal(await state(page, first), "empty");
        for (const gem of solution) await place(page, gem, touch);
        // The box is still fading in, so its button must not take a tap yet.
        assert.equal(await page.locator(".again").isVisible(), false);
        await page.locator(".again").waitFor({ state: "visible" });
        assert.deepEqual(await states(page, solution), solution.map(() => "gem"));
        assert.equal(await page.locator(".vault-map.filled").count(), board.size);
        assert.equal(await page.locator(".vault-count").textContent(), `${board.size} of ${board.size} vaults`);
        assert.equal(await page.locator(".result-title").textContent(), en.wonTitle);
        await page.locator(".again").click();
        assert.equal(await page.locator(".result").isVisible(), false);
        assert.equal(await page.locator('.square:not([data-state="empty"])').count(), 0);
      }));

    test(`${name}, ${size}: three wrong gems cost three hearts and the game restarts`, () =>
      run(device, async (page) => {
        for (const [i, square] of wrong.slice(0, 3).entries()) {
          await place(page, square, touch);
          assert.equal(await state(page, square), "wrong");
          assert.equal(await heartsLeft(page), 2 - i);
        }
        assert.equal(await page.locator(".result-title").textContent(), en.lostTitle);
        await page.locator(".again").click();
        assert.equal(await heartsLeft(page), 3);
        assert.equal(await state(page, wrong[0]!), "empty");
      }));
  }

  test(`${name}: a win leads to the next level, which is kept after a reload, and there is no way back`, () =>
    run(PHONE, async (page) => {
      const squares = () => page.locator(".square").count();
      const title = () => page.locator(".level-name").textContent();
      const sizeOf = (level: number) => levels[level - 1]!.vaults.length;
      assert.equal(await title(), "Level 1");
      assert.equal(await squares(), sizeOf(1) ** 2);
      // While a board is played there are two buttons, sound and language: no way back and no hint.
      assert.deepEqual(await page.locator("button:visible").evaluateAll((all) => all.map((b) => b.className)), ["sound", "language"]);
      for (const gem of solutionOf(1)) await place(page, gem, true);
      await page.locator(".again").waitFor({ state: "visible" });
      assert.equal(await page.locator(".again").textContent(), en.next);
      await page.locator(".again").tap();
      assert.equal(await title(), "Level 2");
      assert.equal(await page.locator(".vault-map").count(), sizeOf(2));
      assert.equal(await page.locator(".vault-count").textContent(), `0 of ${sizeOf(2)} vaults`);
      await page.reload({ waitUntil: "networkidle" });
      assert.equal(await title(), "Level 2");
      // The gestures must follow the board's size: the square below the first one.
      await tap(page, sizeOf(2), true);
      assert.equal(await state(page, sizeOf(2)), "marked");
    }, null));

  // The last level before the board grows, so that the gestures have a new size to follow without a reload.
  const grows = levels.findIndex((data, i) => i > 0 && data.vaults.length > levels[i - 1]!.vaults.length);
  test(`${name}: taps land on the right square when the next level has a bigger board`, () =>
    run(PHONE, async (page) => {
      for (const gem of solutionOf(grows)) await place(page, gem, true);
      await page.locator(".again").waitFor({ state: "visible" });
      await page.locator(".again").tap();
      const size = levels[grows]!.vaults.length;
      assert.ok(size > levels[grows - 1]!.vaults.length);
      assert.equal(await page.locator(".square").count(), size ** 2);
      // The second square of the second row: a column count left over from the smaller board would miss it.
      await tap(page, size + 1, true);
      assert.equal(await state(page, size + 1), "marked");
      const corner = size * size - 1;
      await tap(page, corner, true);
      assert.equal(await state(page, corner), "marked");
      assert.equal(await page.locator('.square[data-state="marked"]').count(), 2);
    }, String(grows)));

  test(`${name}: after the last level the game says that all are solved and offers level 1 again`, () =>
    run(PHONE, async (page) => {
      for (const gem of solution) await place(page, gem, true);
      await page.locator(".again").waitFor({ state: "visible" });
      assert.equal(await page.locator(".result-text").textContent(), en.doneText.replace("{total}", String(levels.length)));
      assert.equal(await page.locator(".again").textContent(), en.fromStart);
      // Closing the game on this box keeps the last level; only the button starts over.
      await page.reload({ waitUntil: "networkidle" });
      assert.equal(await page.locator(".level-name").textContent(), `Level ${levels.length}`);
      for (const gem of solution) await place(page, gem, true);
      await page.locator(".again").waitFor({ state: "visible" });
      await page.locator(".again").tap();
      assert.equal(await page.locator(".level-name").textContent(), "Level 1");
      await page.reload({ waitUntil: "networkidle" });
      assert.equal(await page.locator(".level-name").textContent(), "Level 1");
    }));

  test(`${name}: a stored level that makes no sense, or from an earlier set of boards, starts at level 1`, () =>
    run(PHONE, async (page) => {
      assert.equal(await page.locator(".level-name").textContent(), "Level 1");
      await page.evaluate(() => {
        localStorage.removeItem("glitzdoku:/test/:level:3");
        localStorage.setItem("glitzdoku:/test/:level", "7");
        localStorage.setItem("glitzdoku:/test/:level:2", "9");
      });
      await page.reload({ waitUntil: "networkidle" });
      assert.equal(await page.locator(".level-name").textContent(), "Level 1");
    }, "999"));

  test(`${name}: on the test version ?level opens a late level, and winning it changes no saved level`, () =>
    run(PHONE, async (page) => {
      const title = () => page.locator(".level-name").textContent();
      await page.goto(`${site.url}?level=85`, { waitUntil: "networkidle" });
      assert.equal(await title(), "Level 85");
      for (const gem of solutionOf(85)) await place(page, gem, true);
      await page.locator(".again").waitFor({ state: "visible" });
      await page.locator(".again").tap();
      assert.equal(await title(), "Level 86");
      await page.goto(site.url, { waitUntil: "networkidle" });
      assert.equal(await title(), "Level 3");
      // Also when the asked level is the one reached, and when it is the last one.
      for (const level of [3, levels.length]) {
        await page.goto(`${site.url}?level=${level}`, { waitUntil: "networkidle" });
        for (const gem of solutionOf(level)) await place(page, gem, true);
        await page.locator(".again").waitFor({ state: "visible" });
        await page.locator(".again").tap();
        await page.goto(site.url, { waitUntil: "networkidle" });
        assert.equal(await title(), "Level 3", `after winning level ${level}`);
      }
    }, "3"));

  test(`${name}: the main address ignores ?level`, async () => {
    const released = await serve("/");
    const browser = await engine.launch();
    try {
      const page = await (await browser.newContext(PHONE)).newPage();
      await page.goto(`${released.url}?level=85`, { waitUntil: "networkidle" });
      assert.equal(await page.locator(".level-name").textContent(), "Level 1");
    } finally {
      await browser.close();
      released.close();
    }
  });

  test(`${name}: on a small phone the rules stay on the first screen, at level 1 and the last level, in German`, async () => {
    for (const level of [1, levels.length]) {
      await run({ ...PHONE, viewport: { width: 375, height: 553 }, locale: "de-DE" }, async (page) => {
        const bottom = await page.locator(".rules").evaluate((rules) => rules.getBoundingClientRect().bottom);
        assert.ok(bottom <= 553, `level ${level}: the rules end at ${bottom}`);
      }, String(level));
    }
  });

  // No engine here zooms as an iPhone does, so this checks the two things that stop it, not the zoom itself.
  test(`${name}: a double tap on the board is closed to the browser's zoom`, () =>
    run(PHONE, async (page) => {
      const open = await page.locator(".square").first().evaluate((square) => ({
        actions: [...new Set([...document.querySelectorAll(".board, .board *")].map((e) => getComputedStyle(e).touchAction))],
        left: ["touchstart", "touchend"].filter((type) => square.dispatchEvent(new Event(type, { bubbles: true, cancelable: true }))),
        rest: [...document.querySelectorAll("body *")].filter((e) => getComputedStyle(e).touchAction === "auto").length,
      }));
      assert.deepEqual(open, { actions: ["none"], left: [], rest: 0 });
    }));

  test(`${name}: a right gem crosses off its row, its column and its neighbours`, () =>
    run(PHONE, async (page) => {
      const gem = solution[0]!;
      await place(page, gem, true);
      const out = [...board.vaultOf.keys()].filter((square) => square !== gem && inLineOrTouching(board.size, gem, square));
      assert.equal(await page.locator('.square[data-state="marked"]').count(), out.length);
      assert.deepEqual(await states(page, out), out.map(() => "marked"));
    }));

  test(`${name}: a thick line separates two vaults, and only two vaults`, () =>
    run(PHONE, async (page) => {
      const line = (square: number, side: "right" | "bottom") =>
        page.locator(`[data-square="${square}"]`).evaluate(
          (node, property) => parseFloat(getComputedStyle(node).getPropertyValue(property)), `border-${side}-width`);
      for (const [side, step] of [["right", 1], ["bottom", board.size]] as const) {
        const inside = [...board.vaultOf.keys()].filter((square) =>
          side === "right" ? square % board.size < board.size - 1 : square < board.size * (board.size - 1));
        const apart = inside.find((square) => board.vaultOf[square] !== board.vaultOf[square + step])!;
        const together = inside.find((square) => board.vaultOf[square] === board.vaultOf[square + step])!;
        const [thick, thin] = [await line(apart, side), await line(together, side)];
        assert.ok(thick >= 2 * thin, `${side}: ${thick} between vaults, ${thin} inside one`);
      }
    }));

  test(`${name}: a mouse drag marks one line and never unmarks`, () =>
    run({}, async (page) => {
      await tap(page, 22, false);
      await pause(page);
      const from = await centre(page, 20);
      const to = await centre(page, 35);
      await page.mouse.move(from.x, from.y);
      await page.mouse.down();
      await page.mouse.move(from.x + 40, from.y);
      await page.mouse.move(to.x, to.y, { steps: 3 });
      await page.mouse.up();
      assert.deepEqual(await states(page, [20, 21, 22, 23, 24, 25]), Array(6).fill("marked"));
      assert.deepEqual(await states(page, [26, 30, 35]), Array(3).fill("empty"));
    }));

  test(`${name}: the language follows the device, switches and is kept after a reload`, () =>
    run({ ...PHONE, locale: "de-DE" }, async (page) => {
      assert.equal(await page.locator(".rule").first().textContent(), de.ruleVaults);
      assert.equal(await page.locator("html").getAttribute("lang"), "de");
      assert.equal(await page.locator(".vault-count").textContent(), `0 von ${board.size} Tresoren`);
      await page.locator(".language").click();
      assert.equal(await page.locator(".rule").first().textContent(), en.ruleVaults);
      await page.reload({ waitUntil: "networkidle" });
      assert.equal(await page.locator(".rule").first().textContent(), en.ruleVaults);
    }));

  test(`${name}: blocked storage does not stop the game`, () =>
    run(PHONE, async (page) => {
      await page.addInitScript(() => {
        Object.defineProperty(window, "localStorage", { get: () => { throw new Error("blocked"); } });
      });
      await page.reload({ waitUntil: "networkidle" });
      await page.locator(".language").click();
      assert.equal(await page.locator(".rule").first().textContent(), de.ruleVaults);
      await tap(page, 0, true);
      assert.equal(await state(page, 0), "marked");
    }));

  test(`${name}: at 320 points wide the page fits, in both languages`, () =>
    run({ ...PHONE, viewport: { width: 320, height: 568 } }, async (page) => {
      for (let language = 0; language < 2; language++) {
        const width = await page.evaluate(() => document.documentElement.scrollWidth);
        assert.ok(width <= 320, `the page is ${width} points wide`);
        const grid = (await page.locator(".board").boundingBox())!;
        assert.ok(Math.abs(grid.width - grid.height) < 1, `the board is not square: ${grid.width} x ${grid.height}`);
        await page.locator(".language").click();
      }
    }));

  // No error check here: WebKit's screenshot adds its own style, which the page's security rule rightly refuses.
  if (SHOTS) test(`${name}: screenshots for the pull request`, async () => {
    const browser = await engine.launch();
    try {
      for (const locale of ["en-NZ", "de-DE"]) {
        const page = await open(browser, { ...PHONE, locale }, []);
        const file = (screen: string) => `${SHOTS}/${name}-${locale.slice(0, 2)}-${screen}.png`;
        for (const gem of solution.slice(0, 3)) await place(page, gem, true);
        await place(page, wrong[0]!, true);
        await tap(page, wrong[5]!, true);
        await page.waitForTimeout(1200);
        await page.screenshot({ path: file("playing") });
        for (const gem of solution.slice(3)) await place(page, gem, true);
        await page.waitForTimeout(1200);
        await page.screenshot({ path: file("won") });
        await page.locator(".again").click();
        for (const square of wrong.slice(0, 3)) await place(page, square, true);
        await page.waitForTimeout(1200);
        await page.screenshot({ path: file("lost") });
      }
    } finally {
      await browser.close();
    }
  });
}

// WebKit offers no way to send a finger drag, so the real touch drag is checked in Chromium only.
test("chromium, iPhone: a finger drag marks a column and the page does not scroll", async () => {
  const browser = await chromium.launch();
  try {
    const errors: string[] = [];
    const page = await open(browser, { ...PHONE, viewport: { width: 393, height: 500 } }, errors);
    const touch = await page.context().newCDPSession(page);
    const from = await centre(page, 3);
    const to = await centre(page, 53);
    await touch.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [from] });
    for (let step = 1; step <= 6; step++) {
      const point = { x: from.x, y: from.y + ((to.y - from.y) * step) / 6 };
      await touch.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [point] });
    }
    await touch.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    assert.deepEqual(await states(page, [3, 13, 23, 33, 43, 53]), Array(6).fill("marked"));
    assert.equal(await page.evaluate(() => window.scrollY), 0);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
});

for (const [name, engine] of Object.entries({ chromium, webkit })) {
  test(`${name}: winning in a tab that is behind keeps the level another tab reached`, async () => {
    const browser = await engine.launch();
    try {
      const page = await open(browser, {}, [], "1");
      await page.evaluate((key) => localStorage.setItem(key, "20"), LEVEL_KEY);
      for (const gem of solutionOf(1)) {
        await place(page, gem, false);
        await pause(page);
      }
      assert.equal(await page.locator(".result-title").textContent(), en.wonTitle);
      assert.equal(await page.evaluate((key) => localStorage.getItem(key), LEVEL_KEY), "20");
    } finally {
      await browser.close();
    }
  });
}
