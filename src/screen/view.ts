import type { Board } from "../rules/board.ts";
import { newGame, play, vaultsWithGem, type Game, type Move } from "../rules/game.ts";
import { de } from "../texts/de.ts";
import { en, type Texts } from "../texts/en.ts";
import { gestures } from "./gestures.ts";
import { loadLanguage, saveLanguage, storageKey, type Language } from "./language.ts";
import { askedLevel, levelKey, loadLevel, saveLevel, saveReached } from "./progress.ts";
import { loadSound, openAudio, saveSound, newMarks, soundFor, soundKey, speaker } from "./sound.ts";

const TEXTS: Record<Language, Texts> = { en, de };
const SVG = "http://www.w3.org/2000/svg";
const VAULT_COLOURS = 10;

const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (_, name: string) => String(values[name]));

function element<Tag extends keyof HTMLElementTagNameMap>(tag: Tag, className: string, parent: Element) {
  const made = document.createElement(tag);
  made.className = className;
  parent.append(made);
  return made;
}

// A speaker with waves when sound is on, crossed out when off, so the two differ without colour.
const SPEAKER = "M3 9h4l5-4v14l-5-4H3z";
const SOUND_MARKS = { on: "M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11", off: "M15.5 9.5l5 5M20.5 9.5l-5 5" };

function speakerIcon(parent: Element) {
  const drawing = document.createElementNS(SVG, "svg");
  drawing.setAttribute("viewBox", "0 0 24 24");
  drawing.setAttribute("class", "sound-picture");
  drawing.setAttribute("aria-hidden", "true");
  const [body, mark] = ["speaker", "sound-mark"].map((name) => {
    const part = document.createElementNS(SVG, "path");
    part.setAttribute("class", name);
    drawing.append(part);
    return part;
  });
  body!.setAttribute("d", SPEAKER);
  parent.append(drawing);
  return mark!;
}

// A drawing per rule: two vaults with a gem each, a gem lighting its row and column, a gem with a ring no other may enter.
const PICTURES = {
  ruleVaults: [
    ["path", { d: "M2 2H20V13H13V28H2Z", class: "shape vault-2" }],
    ["path", { d: "M20 2H28V28H13V13H20Z", class: "shape vault-0" }],
    ["path", gemAt(8.5, 8)],
    ["path", gemAt(20.5, 21)],
  ],
  ruleLines: [
    ["rect", { x: "0", y: "11.5", width: "30", height: "7", rx: "3.5", class: "beam row" }],
    ["rect", { x: "11.5", y: "0", width: "7", height: "30", rx: "3.5", class: "beam column" }],
    ["path", gemAt(15, 15)],
  ],
  ruleTouch: [
    ["circle", { cx: "15", cy: "15", r: "13.5", class: "halo" }],
    ["path", gemAt(15, 15)],
  ],
} as const;

function gemAt(x: number, y: number) {
  return { d: `M${x - 2.5} ${y - 4.75}h5l2.5 3-5 6.5-5-6.5z`, class: "rule-gem" };
}

function picture(name: keyof typeof PICTURES, parent: Element): void {
  const drawing = document.createElementNS(SVG, "svg");
  drawing.setAttribute("viewBox", "0 0 30 30");
  drawing.setAttribute("class", "rule-picture");
  drawing.setAttribute("aria-hidden", "true");
  for (const [tag, attributes] of PICTURES[name]) {
    const part = document.createElementNS(SVG, tag);
    for (const [attribute, value] of Object.entries(attributes)) part.setAttribute(attribute, value);
    drawing.append(part);
  }
  parent.append(drawing);
}

export function show(levels: readonly Board[], root: HTMLElement): void {
  const key = storageKey(location.pathname);
  const progressKey = levelKey(location.pathname);
  const store = () => localStorage;
  let language = loadLanguage(store, key, navigator.language);
  let reached = loadLevel(store, progressKey, levels.length);
  const asked = askedLevel(location.pathname, location.search, levels.length);
  let level = asked ?? reached;
  const soundStore = soundKey(location.pathname);
  let soundOn = loadSound(store, soundStore);
  const audio = speaker(() => openAudio(window), soundOn, () => performance.now());
  let board: Board;
  let game: Game;
  let input: ReturnType<typeof gestures>;
  let squares: HTMLElement[];
  let maps: SVGSVGElement[];
  let pointer: number | null = null;

  root.replaceChildren();
  const bar = element("div", "bar", root);
  const hearts = element("div", "hearts", bar);
  hearts.setAttribute("role", "img");
  const label = element("div", "level", bar);
  const levelName = element("strong", "level-name", label);
  const levelTotal = element("span", "level-total", label);
  const controls = element("div", "controls", bar);
  const soundButton = element("button", "sound", controls);
  soundButton.type = "button";
  const soundMark = speakerIcon(soundButton);
  const switcher = element("button", "language", controls);
  switcher.type = "button";

  const area = element("div", "board-area", root);
  const grid = element("div", "board", area);
  grid.setAttribute("role", "group");

  const result = element("div", "result", area);
  result.setAttribute("role", "alertdialog");
  const resultTitle = element("h2", "result-title", result);
  const resultText = element("p", "result-text", result);
  const again = element("button", "again", result);
  again.type = "button";

  const row = element("div", "vaults", root);
  row.setAttribute("role", "img");
  // The row's own label already says this to a screen reader.
  const vaultCount = element("p", "vault-count", root);
  vaultCount.setAttribute("aria-hidden", "true");

  function drawBoard(): void {
    const { size } = board;
    grid.style.setProperty("--size", String(size));
    grid.replaceChildren();
    squares = board.vaultOf.map((vault, index) => {
      const square = element("div", `square vault-${vault % VAULT_COLOURS}`, grid);
      const column = index % size;
      square.setAttribute("role", "img");
      square.dataset.square = String(index);
      // A thick line wherever the neighbour belongs to another vault, so vaults show without colour.
      if (index < size || board.vaultOf[index - size] !== vault) square.classList.add("edge-top");
      if (index >= size * (size - 1) || board.vaultOf[index + size] !== vault) square.classList.add("edge-bottom");
      if (column === 0 || board.vaultOf[index - 1] !== vault) square.classList.add("edge-left");
      if (column === size - 1 || board.vaultOf[index + 1] !== vault) square.classList.add("edge-right");
      return square;
    });

    // One small map of the board per vault, so the row can be read without colour.
    row.replaceChildren();
    maps = Array.from({ length: size }, (_, vault) => {
      const map = document.createElementNS(SVG, "svg");
      map.setAttribute("viewBox", `0 0 ${size} ${size}`);
      map.setAttribute("class", `vault-map vault-${vault % VAULT_COLOURS}`);
      board.vaultOf.forEach((other, index) => {
        if (other !== vault) return;
        const part = document.createElementNS(SVG, "rect");
        part.setAttribute("x", String(index % size));
        part.setAttribute("y", String(Math.floor(index / size)));
        part.setAttribute("width", "1.05");
        part.setAttribute("height", "1.05");
        map.append(part);
      });
      row.append(map);
      return map;
    });
  }

  function start(to: number): void {
    level = to;
    board = levels[level - 1]!;
    game = newGame(board);
    input = gestures(board.size);
    pointer = null;
    drawBoard();
  }

  const rules = element("ul", "rules", root);
  const ruleItems = (["ruleVaults", "ruleLines", "ruleTouch"] as const).map((name) => {
    const item = element("li", "rule", rules);
    picture(name, item);
    return { name, text: element("span", "rule-text", item) };
  });
  const howTo = element("p", "how-to", root);

  function render(): void {
    const { size } = board;
    const texts = TEXTS[language];
    document.documentElement.lang = language;
    switcher.textContent = texts.switchTo;
    switcher.lang = language === "en" ? "de" : "en";
    switcher.setAttribute("aria-label", texts.switchLabel);
    soundButton.setAttribute("aria-label", texts.sound);
    soundButton.setAttribute("aria-pressed", String(soundOn));
    soundMark.setAttribute("d", SOUND_MARKS[soundOn ? "on" : "off"]);
    hearts.replaceChildren(
      ...[0, 1, 2].map((i) => {
        const heart = document.createElement("span");
        heart.className = i < game.hearts ? "heart" : "heart lost";
        heart.textContent = i < game.hearts ? "♥︎" : "♡︎";
        return heart;
      }),
    );
    hearts.setAttribute("aria-label", fill(texts.hearts, { count: game.hearts }));
    levelName.textContent = fill(texts.level, { level });
    levelTotal.textContent = fill(texts.levelOf, { total: levels.length });
    grid.setAttribute("aria-label", texts.board);
    squares.forEach((square, index) => {
      const state = game.squares[index]!;
      square.dataset.state = state;
      square.setAttribute(
        "aria-label",
        fill(texts.square, {
          row: Math.floor(index / size) + 1,
          column: (index % size) + 1,
          vault: board.vaultOf[index]! + 1,
          state: texts[state],
        }),
      );
    });
    const filled = vaultsWithGem(game);
    maps.forEach((map, vault) => map.classList.toggle("filled", filled[vault]));
    const count = filled.filter(Boolean).length;
    row.setAttribute("aria-label", fill(texts.vaults, { count, total: size }));
    vaultCount.textContent = fill(texts.vaultCount, { count, total: size });
    for (const { name, text } of ruleItems) text.textContent = texts[name];
    howTo.textContent = texts.howTo;
    result.hidden = game.status === "playing";
    resultTitle.textContent = game.status === "won" ? texts.wonTitle : texts.lostTitle;
    const last = level === levels.length;
    resultText.textContent =
      game.status === "lost" ? texts.lostText : last ? fill(texts.doneText, { total: levels.length }) : texts.wonText;
    again.textContent = game.status === "lost" ? texts.restart : last ? texts.fromStart : texts.next;
  }

  function make(move: Move | null): void {
    if (!move) return;
    const before = game;
    game = play(game, move);
    const sound = soundFor(before, game);
    if (sound) audio.play(sound, sound === "mark" ? newMarks(before, game) : 1);
    // Saved at the win, so closing the game on the result box loses nothing.
    if (game.status === "won" && asked === null && level === reached && level < levels.length) {
      reached = level + 1;
      saveReached(store, progressKey, reached, levels.length);
    }
    render();
  }

  function position(event: PointerEvent): [number, number] {
    const { size } = board;
    const box = grid.getBoundingClientRect();
    const inner = box.width - 2 * grid.clientLeft;
    return [
      Math.floor(((event.clientX - box.left - grid.clientLeft) / inner) * size),
      Math.floor(((event.clientY - box.top - grid.clientTop) / inner) * size),
    ];
  }

  grid.addEventListener("pointerdown", (event) => {
    // A second finger is ignored until the first one lifts.
    if (pointer !== null || event.button !== 0) return;
    pointer = event.pointerId;
    grid.setPointerCapture(pointer);
    input.down(...position(event), event.timeStamp);
  });
  grid.addEventListener("pointermove", (event) => {
    if (event.pointerId === pointer) make(input.move(...position(event)));
  });
  grid.addEventListener("pointerup", (event) => {
    if (event.pointerId !== pointer) return;
    pointer = null;
    make(input.up(event.timeStamp));
  });
  for (const type of ["pointercancel", "lostpointercapture"] as const) {
    grid.addEventListener(type, (event) => {
      if (event.pointerId !== pointer) return;
      pointer = null;
      input.cancel();
    });
  }
  // Safari zooms on a double tap in spite of touch-action; only cancelling the touch stops it. Pointer events still come.
  for (const type of ["touchstart", "touchend"] as const) {
    grid.addEventListener(type, (event) => event.preventDefault(), { passive: false });
  }
  grid.addEventListener("contextmenu", (event) => event.preventDefault());
  switcher.addEventListener("click", () => {
    language = language === "en" ? "de" : "en";
    saveLanguage(store, key, language);
    render();
  });
  soundButton.addEventListener("click", () => {
    soundOn = !soundOn;
    saveSound(store, soundStore, soundOn);
    audio.turn(soundOn);
    audio.unlock();
    render();
  });
  // Capture, so sound is unlocked before the board acts on the same touch. The board's taps never become clicks.
  for (const type of ["pointerup", "touchend", "click"] as const) {
    document.addEventListener(type, () => audio.unlock(), { capture: true });
  }
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") audio.close();
  });
  window.addEventListener("pagehide", () => audio.close());
  function go(to: number): void {
    start(to);
    render();
  }
  again.addEventListener("click", () => {
    if (game.status !== "won") return go(level);
    // After the last level the run starts over, and only then does the stored level go back.
    if (level === levels.length && asked === null) saveLevel(store, progressKey, (reached = 1));
    go(level === levels.length ? 1 : level + 1);
  });
  go(level);
}
