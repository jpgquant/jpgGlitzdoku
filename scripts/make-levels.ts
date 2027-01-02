// Writes src/boards/level-NN.ts. The same seed gives the same boards. Usage: node scripts/make-levels.ts
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseBoard, type BoardData } from "../src/rules/board.ts";
import { findSolutions } from "../src/rules/solver.ts";
import { rate } from "./rate.ts";

// Per level: size, hardest kind of step, points from and to, and the size of its smallest vault, from and to.
// A vault of one square is a free first gem, so only the first levels have one.
const LADDER = [
  [7, 2, 10, 10, 1, 1],
  [7, 2, 13, 13, 1, 2],
  [7, 2, 16, 16, 1, 2],
  [8, 2, 17, 17, 2, 3],
  [8, 2, 20, 20, 2, 3],
  [8, 2, 23, 23, 2, 3],
  [8, 3, 35, 38, 2, 3],
  [9, 3, 51, 57, 2, 4],
  [9, 3, 60, 66, 2, 4],
  [10, 3, 70, 91, 2, 4],
] as const;
const LETTERS = "ABCDEFGHIJ";
// A vault that swallows the board looks like a background, so none may hold much more than a quarter of a big one.
const largestAllowed = (size: number) => Math.round(size * 2.6);

let seed = 20270102;
const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
const below = (n: number) => Math.floor(random() * n);

function sides(size: number, square: number): number[] {
  const column = square % size;
  const near = [square - size, square + size, column > 0 ? square - 1 : -1, column < size - 1 ? square + 1 : -1];
  return near.filter((s) => s >= 0 && s < size * size);
}

// One column per row, no two gems touching.
function gemColumns(size: number): number[] {
  for (;;) {
    const columns = [...Array(size).keys()];
    for (let i = size - 1; i > 0; i--) {
      const j = below(i + 1);
      [columns[i], columns[j]] = [columns[j]!, columns[i]!];
    }
    if (columns.every((c, i) => i === 0 || Math.abs(c - columns[i - 1]!) > 1)) return columns;
  }
}

// Grows a vault around each gem, then moves squares between vaults until only that one solution is left.
function board(size: number): BoardData | null {
  const gems = gemColumns(size).map((column, row) => row * size + column);
  const vaultOf = Array<number>(size * size).fill(-1);
  gems.forEach((gem, vault) => (vaultOf[gem] = vault));
  // Uneven growth leaves some vaults very small, which gives a board its first moves.
  const weight = gems.map(() => random() ** 3 + 0.001);
  for (let free = size * size - size; free > 0; free--) {
    const near = vaultOf.flatMap((vault, square) =>
      vault >= 0 ? [] : sides(size, square).filter((s) => vaultOf[s]! >= 0).map((s) => [square, vaultOf[s]!] as const));
    const roomy = near.filter(([, vault]) => vaultOf.filter((v) => v === vault).length < largestAllowed(size));
    const edges = roomy.length > 0 ? roomy : near;
    let pick = random() * edges.reduce((sum, [, vault]) => sum + weight[vault]!, 0);
    const [square, vault] = edges.find(([, v]) => (pick -= weight[v]!) <= 0) ?? edges[0]!;
    vaultOf[square] = vault;
  }

  const data = () => ({
    vaults: Array.from({ length: size }, (_, row) =>
      vaultOf.slice(row * size, (row + 1) * size).map((vault) => LETTERS[vault]).join("")),
  });
  const onePiece = () => {
    try {
      parseBoard(data());
      return true;
    } catch {
      return false;
    }
  };

  for (let repair = 0; repair < 80; repair++) {
    if (!onePiece()) return null;
    const solutions = findSolutions(parseBoard(data()));
    if (solutions.length === 1) return data();
    const other = solutions.find((solution) => solution.some((s) => !gems.includes(s)))!;
    const moves = other.filter((s) => !gems.includes(s)).flatMap((square) =>
      sides(size, square).filter((s) => vaultOf[s] !== vaultOf[square]).map((s) => [square, vaultOf[s]!] as const));
    let moved = false;
    for (let attempt = 0; attempt < 20 && !moved && moves.length > 0; attempt++) {
      const [square, vault] = moves[below(moves.length)]!;
      const old = vaultOf[square]!;
      vaultOf[square] = vault;
      moved = onePiece();
      if (!moved) vaultOf[square] = old;
    }
    if (!moved) return null;
  }
  return null;
}

const name = (data: BoardData, square: number) => data.vaults.join("")[square]!;

function judge(data: BoardData) {
  try {
    const parsed = parseBoard(data);
    if (findSolutions(parsed).length !== 1) return null;
    const letters = data.vaults.join("");
    const tooBig = [...letters].some((l) => letters.split(l).length - 1 > largestAllowed(parsed.size));
    return tooBig ? null : rate(parsed);
  } catch {
    return null;
  }
}

// Very high points are too rare to meet by chance: move one square at a time and keep what does not make it easier.
function climb(start: BoardData, from: number, to: number, fits: (smallest: number) => boolean): BoardData | null {
  const size = start.vaults.length;
  let data = start;
  let points = judge(data)!.points;
  for (let move = 0; move < 4000 && points < from; move++) {
    const square = below(size * size);
    const near = sides(size, square)[below(sides(size, square).length)]!;
    const letters = [...data.vaults.join("")];
    if (letters[square] === name(data, near)) continue;
    letters[square] = name(data, near);
    const next = { vaults: data.vaults.map((_, row) => letters.slice(row * size, (row + 1) * size).join("")) };
    const rating = judge(next);
    if (!rating || rating.points < points || rating.points > to || !fits(rating.smallestVault)) continue;
    data = next;
    points = rating.points;
  }
  return points >= from ? data : null;
}

// A level number as argument makes only that level; that works for the last one, which has its own seed.
const only = Number(process.argv[2] ?? 0);
LADDER.forEach(([size, hardest, from, to, least, most], index) => {
  if (only && only !== index + 1) return;
  const last = index === LADDER.length - 1;
  if (last) seed = 20270110;
  const fits = (smallest: number) => smallest >= least && smallest <= most;
  for (let attempt = 0; ; attempt++) {
    if (attempt > 2_000_000) throw new Error(`no board found for level ${index + 1}`);
    let data = board(size);
    let rating = data && judge(data);
    if (!data || !rating || rating.hardest !== hardest || !fits(rating.smallestVault) || rating.points > to) continue;
    if (last && rating.points < from) {
      data = climb(data, from, to, fits);
      rating = data && judge(data);
    }
    if (!data || !rating || rating.points < from) continue;
    const file = `level-${String(index + 1).padStart(2, "0")}.ts`;
    const rows = data.vaults.map((row) => `    "${row}",\n`).join("");
    writeFileSync(join(import.meta.dirname, "..", "src", "boards", file),
      `import type { BoardData } from "../rules/board.ts";\n\nexport const board: BoardData = {\n  vaults: [\n${rows}  ],\n};\n`);
    console.log(`level ${index + 1}: ${size} x ${size}, kind ${rating.hardest}, ${rating.points} points, ${attempt} tries`);
    break;
  }
});
