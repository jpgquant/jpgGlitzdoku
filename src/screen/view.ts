import type { Board } from "../rules/board.ts";
import { newGame, play, vaultsWithGem, type Game, type Move } from "../rules/game.ts";
import { de } from "../texts/de.ts";
import { en, type Texts } from "../texts/en.ts";
import { gestures } from "./gestures.ts";
import { loadLanguage, saveLanguage, storageKey, type Language } from "./language.ts";

const TEXTS: Record<Language, Texts> = { en, de };
const SVG = "http://www.w3.org/2000/svg";
const VAULT_COLOURS = 10;

// One 3 x 3 example per rule: where the gem is, and which squares it therefore rules out.
const PICTURES = [
  { name: "ruleVaults", vault: [0, 1, 2, 3, 6], gem: 0, crossed: [1, 2, 3, 6] },
  { name: "ruleLines", vault: [], gem: 4, crossed: [1, 3, 5, 7] },
  { name: "ruleTouch", vault: [], gem: 4, crossed: [0, 1, 2, 3, 5, 6, 7, 8] },
] as const;

const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (_, name: string) => String(values[name]));

function element<Tag extends keyof HTMLElementTagNameMap>(tag: Tag, className: string, parent: Element) {
  const made = document.createElement(tag);
  made.className = className;
  parent.append(made);
  return made;
}

function picture({ vault, gem, crossed }: (typeof PICTURES)[number], parent: Element): void {
  const drawing = document.createElementNS(SVG, "svg");
  drawing.setAttribute("viewBox", "0 0 30 30");
  drawing.setAttribute("class", "rule-picture");
  drawing.setAttribute("aria-hidden", "true");
  const draw = (tag: "rect" | "path", attributes: Record<string, string>) => {
    const part = document.createElementNS(SVG, tag);
    for (const [name, value] of Object.entries(attributes)) part.setAttribute(name, value);
    drawing.append(part);
  };
  for (let square = 0; square < 9; square++) {
    const x = (square % 3) * 10;
    const y = Math.floor(square / 3) * 10;
    const inVault = (vault as readonly number[]).includes(square);
    draw("rect", { x: String(x + 0.5), y: String(y + 0.5), width: "9", height: "9", rx: "1", class: inVault ? "in-vault" : "plain" });
    if ((crossed as readonly number[]).includes(square)) draw("path", { d: `M${x + 3} ${y + 3}l4 4m0-4l-4 4`, class: "cross" });
    if (square === gem) draw("path", { d: `M${x + 3} ${y + 2}h4l2 2.6-4 5.4-4-5.4z`, class: "rule-gem" });
  }
  parent.append(drawing);
}

export function show(board: Board, root: HTMLElement): void {
  const { size } = board;
  const key = storageKey(location.pathname);
  const store = () => localStorage;
  let language = loadLanguage(store, key, navigator.language);
  let game: Game = newGame(board);
  const input = gestures(size);
  let pointer: number | null = null;

  root.replaceChildren();
  const bar = element("div", "bar", root);
  const hearts = element("div", "hearts", bar);
  hearts.setAttribute("role", "img");
  const switcher = element("button", "language", bar);
  switcher.type = "button";

  const area = element("div", "board-area", root);
  const grid = element("div", "board", area);
  grid.setAttribute("role", "group");
  grid.style.setProperty("--size", String(size));
  const squares = board.vaultOf.map((vault, index) => {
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

  const result = element("div", "result", area);
  result.setAttribute("role", "alertdialog");
  const resultTitle = element("h2", "result-title", result);
  const resultText = element("p", "result-text", result);
  const again = element("button", "again", result);
  again.type = "button";

  // One small map of the board per vault, so the row can be read without colour.
  const row = element("div", "vaults", root);
  row.setAttribute("role", "img");
  const maps = Array.from({ length: size }, (_, vault) => {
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

  const rules = element("ul", "rules", root);
  const ruleItems = PICTURES.map((example) => {
    const item = element("li", "rule", rules);
    picture(example, item);
    return { name: example.name, text: element("span", "rule-text", item) };
  });
  const howTo = element("p", "how-to", root);

  function render(): void {
    const texts = TEXTS[language];
    document.documentElement.lang = language;
    switcher.textContent = texts.switchTo;
    switcher.lang = language === "en" ? "de" : "en";
    switcher.setAttribute("aria-label", texts.switchLabel);
    hearts.replaceChildren(
      ...[0, 1, 2].map((i) => {
        const heart = document.createElement("span");
        heart.className = i < game.hearts ? "heart" : "heart lost";
        heart.textContent = i < game.hearts ? "♥︎" : "♡︎";
        return heart;
      }),
    );
    hearts.setAttribute("aria-label", fill(texts.hearts, { count: game.hearts }));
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
    row.setAttribute("aria-label", fill(texts.vaults, { count: filled.filter(Boolean).length, total: size }));
    for (const { name, text } of ruleItems) text.textContent = texts[name];
    howTo.textContent = texts.howTo;
    result.hidden = game.status === "playing";
    resultTitle.textContent = game.status === "won" ? texts.wonTitle : texts.lostTitle;
    resultText.textContent = game.status === "won" ? texts.wonText : texts.lostText;
    again.textContent = game.status === "won" ? texts.replay : texts.restart;
  }

  function make(move: Move | null): void {
    if (!move) return;
    game = play(game, move);
    render();
  }

  function position(event: PointerEvent): [number, number] {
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
  grid.addEventListener("contextmenu", (event) => event.preventDefault());
  switcher.addEventListener("click", () => {
    language = language === "en" ? "de" : "en";
    saveLanguage(store, key, language);
    render();
  });
  again.addEventListener("click", () => {
    game = newGame(board);
    input.reset();
    render();
  });
  render();
}
