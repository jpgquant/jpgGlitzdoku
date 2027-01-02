// How hard a board is: solved the way a person would, always with the easiest step that works, never by trial.
import type { Board } from "../src/rules/board.ts";
import { conflicts } from "../src/rules/solver.ts";

const POINTS = { single: 1, line: 3, blocked: 6 };
type Kind = keyof typeof POINTS;
export type Rating = { steps: Record<Kind, number>; points: number; hardest: 1 | 2 | 3; smallestVault: number };

// null when these steps cannot finish the board; such a board is not used.
export function rate(board: Board): Rating | null {
  const { size } = board;
  const all = [...Array(size * size).keys()];
  const groups = (of: (square: number) => number) => [...Array(size).keys()].map((n) => all.filter((s) => of(s) === n));
  const vaults = groups((s) => board.vaultOf[s]!);
  const rows = groups((s) => Math.floor(s / size));
  const columns = groups((s) => s % size);
  const units = [...vaults, ...rows, ...columns];
  const open = new Set(all);
  const gems = new Set<number>();

  const unsolved = (unit: number[]) => !unit.some((s) => gems.has(s));
  const left = (unit: number[]) => unit.filter((s) => open.has(s));
  const crossOff = (squares: number[]) => squares.filter((s) => open.delete(s)).length > 0;

  // A vault, row or column with one square left: a gem goes there.
  function single(): boolean {
    const unit = units.find((u) => unsolved(u) && left(u).length === 1);
    if (!unit) return false;
    const gem = left(unit)[0]!;
    gems.add(gem);
    open.delete(gem);
    crossOff(all.filter((s) => conflicts(board, gem, s)));
    return true;
  }

  // A vault that fits in one row or column, or the other way round: the rest of that line is crossed off.
  function line(): boolean {
    for (const [from, to] of [[vaults, rows], [vaults, columns], [rows, vaults], [columns, vaults]] as const) {
      for (const unit of from) {
        const squares = left(unit);
        if (!unsolved(unit) || squares.length === 0) continue;
        const holder = to.find((other) => squares.every((s) => other.includes(s)));
        if (holder && crossOff(left(holder).filter((s) => !unit.includes(s)))) return true;
      }
    }
    return false;
  }

  // A gem here would leave a vault, row or column without a square.
  function blocked(): boolean {
    const square = [...open].find((s) =>
      units.some((u) => unsolved(u) && !u.includes(s) && left(u).length > 0 && left(u).every((o) => conflicts(board, s, o))));
    return square !== undefined && crossOff([square]);
  }

  const solvers = { single, line, blocked };
  const steps = { single: 0, line: 0, blocked: 0 };
  while (gems.size < size) {
    const kind = (Object.keys(solvers) as Kind[]).find((k) => solvers[k]());
    if (!kind) return null;
    steps[kind]++;
  }
  return {
    steps,
    points: steps.single * POINTS.single + steps.line * POINTS.line + steps.blocked * POINTS.blocked,
    hardest: steps.blocked ? 3 : steps.line ? 2 : 1,
    smallestVault: Math.min(...vaults.map((v) => v.length)),
  };
}
