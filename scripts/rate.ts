// How hard a board is: solved the way a person would, always with the easiest step that works, never by trial.
import type { Board } from "../src/rules/board.ts";
import { conflicts } from "../src/rules/solver.ts";

const POINTS = { single: 1, line: 3, blocked: 6 };
type Kind = keyof typeof POINTS;
// tightness, from 0 to 1, is higher when fewer of the harder steps were open at the same time. It only breaks ties.
export type Rating = { steps: Record<Kind, number>; points: number; tightness: number; hardest: 1 | 2 | 3; smallestVault: number };

// null when these steps cannot finish the board; such a board is not used.
// crossedOff hears every square a step rules out, so a test can check that no step rules out part of the solution.
// pick chooses among the equally easy steps that are open; by default the first.
export function rate(
  board: Board, crossedOff: (square: number) => void = () => {}, pick: (count: number) => number = () => 0,
): Rating | null {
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
  const crossOff = (squares: number[]) => {
    const gone = squares.filter((s) => open.delete(s));
    gone.forEach(crossedOff);
    return gone.length > 0;
  };

  // A vault, row or column with one square left: a gem goes there.
  function single(): boolean {
    const ready = units.filter((u) => unsolved(u) && left(u).length === 1);
    const unit = ready[pick(ready.length)];
    if (!unit) return false;
    const gem = left(unit)[0]!;
    gems.add(gem);
    open.delete(gem);
    crossOff(all.filter((s) => conflicts(board, gem, s)));
    return true;
  }

  // A vault that fits in one row or column, or the other way round: the rest of that line can be crossed off.
  function lines(): number[][] {
    const found = new Map<string, number[]>();
    for (const [from, to] of [[vaults, rows], [vaults, columns], [rows, vaults], [columns, vaults]] as const) {
      for (const unit of from) {
        const squares = left(unit);
        if (!unsolved(unit) || squares.length === 0) continue;
        const holder = to.find((other) => squares.every((s) => other.includes(s)));
        const rest = holder ? left(holder).filter((s) => !unit.includes(s)) : [];
        if (rest.length > 0) found.set(String(rest), rest);
      }
    }
    return [...found.values()];
  }

  // A gem on one of these would leave a vault, row or column without a square.
  function blockers(): number[][] {
    return [...open]
      .filter((s) => units.some((u) => unsolved(u) && !u.includes(s) && left(u).length > 0 && left(u).every((o) => conflicts(board, s, o))))
      .map((s) => [s]);
  }

  let choices = 0;
  function crossFirst(found: number[][]): boolean {
    if (found.length === 0) return false;
    choices += 1 / found.length;
    return crossOff(found[pick(found.length)]!);
  }

  const solvers = { single, line: () => crossFirst(lines()), blocked: () => crossFirst(blockers()) };
  const steps = { single: 0, line: 0, blocked: 0 };
  while (gems.size < size) {
    const kind = (Object.keys(solvers) as Kind[]).find((k) => solvers[k]());
    if (!kind) return null;
    steps[kind]++;
  }
  const harder = steps.line + steps.blocked;
  return {
    steps,
    tightness: harder ? choices / harder : 0,
    points: steps.single * POINTS.single + steps.line * POINTS.line + steps.blocked * POINTS.blocked,
    hardest: steps.blocked ? 3 : steps.line ? 2 : 1,
    smallestVault: Math.min(...vaults.map((v) => v.length)),
  };
}

// How many points a board costs depends on which open step is taken, so the levels are put in order by the
// average over many orders. The same set of numbers gives the same orders.
export function meanPoints(board: Board, set: number, orders = 400): number {
  let total = 0;
  for (let order = 0; order < orders; order++) {
    let seed = set + order * 7919;
    total += rate(board, undefined, (count) => (seed = (seed * 48271) % 2147483647) % count)!.points;
  }
  return total / orders;
}
