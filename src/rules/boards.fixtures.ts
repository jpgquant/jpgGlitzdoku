import type { BoardData } from "./board.ts";

// Small boards with a known number of solutions.
export const ONE_SOLUTION: BoardData = { vaults: ["AAAB", "ACBB", "CCDB", "CDDD"] };
export const TWO_SOLUTIONS: BoardData = { vaults: ["AAAA", "BBBB", "CCCC", "DDDD"] };
export const NO_SOLUTION: BoardData = { vaults: ["AAA", "BBB", "CCC"] };
