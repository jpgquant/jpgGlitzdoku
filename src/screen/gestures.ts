import type { Move } from "../rules/game.ts";

export const DOUBLE_TAP_MS = 350;

type Press = { column: number; row: number; axis: "row" | "column" | null };

// Turns presses on the board into game moves. Positions are in squares and may lie outside the board.
export function gestures(size: number) {
  let press: (Press & { at: number }) | null = null;
  let lastTap: { square: number; at: number } | null = null;
  const inside = (value: number) => Math.min(size - 1, Math.max(0, value));

  return {
    down(column: number, row: number, at: number): void {
      press = { column: inside(column), row: inside(row), axis: null, at };
    },
    move(column: number, row: number): Move | null {
      if (!press) return null;
      const across = inside(column) - press.column;
      const along = inside(row) - press.row;
      if (!press.axis) {
        if (across === 0 && along === 0) return null;
        press.axis = Math.abs(across) >= Math.abs(along) ? "row" : "column";
      }
      const distance = press.axis === "row" ? across : along;
      const step = (press.axis === "row" ? 1 : size) * Math.sign(distance);
      const start = press.row * size + press.column;
      return { type: "drag", squares: Array.from({ length: Math.abs(distance) + 1 }, (_, i) => start + i * step) };
    },
    up(at: number): Move | null {
      const done = press;
      press = null;
      if (!done) return null;
      if (done.axis) {
        lastTap = null;
        return null;
      }
      const square = done.row * size + done.column;
      if (lastTap?.square === square && done.at - lastTap.at <= DOUBLE_TAP_MS) {
        lastTap = null;
        return { type: "place", square };
      }
      lastTap = { square, at };
      return { type: "tap", square };
    },
    cancel(): void {
      press = null;
      lastTap = null;
    },
    reset(): void {
      press = null;
      lastTap = null;
    },
  };
}
