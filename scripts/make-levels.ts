// Writes src/boards/level-NNN.ts and levels.ts. The same seed gives the same boards.
// Usage: node scripts/make-levels.ts [size ...]   (all sizes when none is given)
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseBoard, type BoardData } from "../src/rules/board.ts";
import { findSolutions } from "../src/rules/solver.ts";
import { meanPoints, rate, type Rating } from "./rate.ts";

// Per size: how many levels, the points of the first and the last of them, and the hardest kind of step.
// Points move in steps of 3 within a size, so several levels share a score; tightness keeps those apart.
const SIZES = [
  { size: 5, count: 10, from: 14, to: 20, hardest: 2 },
  { size: 6, count: 14, from: 24, to: 42, hardest: 3 },
  { size: 7, count: 18, from: 43, to: 55, hardest: 3 },
  { size: 8, count: 19, from: 56, to: 68, hardest: 3 },
  { size: 9, count: 19, from: 69, to: 81, hardest: 3 },
  { size: 10, count: 20, from: 82, to: 100, hardest: 3 },
];
const LETTERS = "ABCDEFGHIJ";
// A vault that swallows the board looks like a background, so none may hold much more than a quarter of a big one.
const largestAllowed = (size: number) => Math.round(size * 2.6);

let seed = 0;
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

// Grows a vault of two squares or more around each gem, so no gem is given away, then moves squares between vaults until only that one solution is left.
function board(size: number): BoardData | null {
  const gems = gemColumns(size).map((column, row) => row * size + column);
  const vaultOf = Array<number>(size * size).fill(-1);
  gems.forEach((gem, vault) => (vaultOf[gem] = vault));
  // Uneven growth leaves some vaults very small, which gives a board its first moves.
  const weight = gems.map(() => random() ** 3 + 0.001);
  for (const [vault, gem] of gems.entries()) {
    const free = sides(size, gem).filter((s) => vaultOf[s]! < 0);
    if (free.length === 0) return null;
    vaultOf[free[below(free.length)]!] = vault;
  }
  for (let free = size * size - 2 * size; free > 0; free--) {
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
      moved = vaultOf.filter((v) => v === old).length > 1 && onePiece();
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

// High points are too rare to meet by chance: move one square at a time and keep what does not make it easier.
function climb(start: BoardData, target: number, hardest: number): BoardData | null {
  const size = start.vaults.length;
  let data = start;
  let points = judge(data)!.points;
  for (let move = 0; move < 1500 && points < target; move++) {
    const square = below(size * size);
    const near = sides(size, square)[below(sides(size, square).length)]!;
    const letters = [...data.vaults.join("")];
    if (letters[square] === name(data, near)) continue;
    letters[square] = name(data, near);
    const next = { vaults: data.vaults.map((_, row) => letters.slice(row * size, (row + 1) * size).join("")) };
    const rating = judge(next);
    if (!rating || rating.points < points || rating.points > target || rating.hardest > hardest || rating.smallestVault < 2) continue;
    data = next;
    points = rating.points;
  }
  return points === target ? data : null;
}

// A board of this size, score and kind of step whose gems lie where no earlier level has them.
function find({ size, hardest }: { size: number; hardest: number }, points: number, taken: Set<string>) {
  for (let attempt = 1; attempt <= 200_000; attempt++) {
    let data = board(size);
    let rating = data && judge(data);
    if (!data || !rating || rating.points > points || rating.hardest > hardest) continue;
    if (rating.points < points) {
      data = climb(data, points, hardest);
      rating = data && judge(data);
    }
    if (!data || !rating || rating.points !== points || rating.hardest !== hardest) continue;
    const gems = String(findSolutions(parseBoard(data))[0]);
    if (taken.has(gems)) continue;
    taken.add(gems);
    return { data, rating, attempt };
  }
  throw new Error(`no board of size ${size} with ${points} points`);
}

const fileName = (level: number) => `level-${String(level).padStart(3, "0")}.ts`;
const boardsFolder = join(import.meta.dirname, "..", "src", "boards");
const wanted = process.argv.slice(2).map(Number);

let level = 0;
for (const band of SIZES) {
  const { size, count, from, to } = band;
  const first = level + 1;
  level += count;
  if (wanted.length > 0 && !wanted.includes(size)) continue;
  seed = 20270102 + size * 7919;
  const taken = new Set<string>();
  const made: { data: BoardData; rating: Rating }[] = [];
  const tight = new Set<string>();
  for (let i = 0; i < count; i++) {
    const points = from + 3 * Math.floor((i * ((to - from) / 3 + 1)) / count);
    let found = find(band, points, taken);
    // Two boards with the same score and tightness have no order, so one of them is made again.
    while (tight.has(`${points} ${found.rating.tightness.toFixed(4)}`)) found = find(band, points, taken);
    tight.add(`${points} ${found.rating.tightness.toFixed(4)}`);
    made.push(found);
  }
  const sorted = made.map((one) => ({ ...one, mean: meanPoints(parseBoard(one.data), 1) }))
    // Two boards with the same average are told apart by score and tightness in the default order.
    .sort((a, b) => a.mean - b.mean || a.rating.points - b.rating.points || a.rating.tightness - b.rating.tightness);
  sorted.forEach(({ data, rating, mean }, i) => {
    const rows = data.vaults.map((row) => `    "${row}",\n`).join("");
    writeFileSync(join(boardsFolder, fileName(first + i)),
      `import type { BoardData } from "../rules/board.ts";\n\nexport const board: BoardData = {\n  vaults: [\n${rows}  ],\n};\n`);
    console.log(`level ${first + i}: ${size} x ${size}, kind ${rating.hardest}, ${rating.points} points, ${mean.toFixed(2)} on average`);
  });
}

const numbers = Array.from({ length: level }, (_, i) => String(i + 1).padStart(3, "0"));
writeFileSync(join(boardsFolder, "levels.ts"), [
  "// The order in which the boards are played. Written by scripts/make-levels.ts.",
  'import type { BoardData } from "../rules/board.ts";',
  ...numbers.map((n) => `import { board as level${n} } from "./level-${n}.ts";`),
  "",
  "export const levels: readonly BoardData[] = [",
  ...Array.from({ length: 10 }, (_, row) => `  ${numbers.slice(row * 10, row * 10 + 10).map((n) => `level${n}`).join(", ")},`),
  "];",
  "",
].join("\n"));
