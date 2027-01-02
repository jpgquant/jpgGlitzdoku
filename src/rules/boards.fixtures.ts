import type { BoardData } from "./board.ts";

// Small boards with a known number of solutions.
export const ONE_SOLUTION: BoardData = { vaults: ["AAAB", "ACBB", "CCDB", "CDDD"] };
export const TWO_SOLUTIONS: BoardData = { vaults: ["AAAA", "BBBB", "CCCC", "DDDD"] };
export const NO_SOLUTION: BoardData = { vaults: ["AAA", "BBB", "CCC"] };

// The first board made, which a person found far too hard to start on. Level ratings are measured against it.
export const FIRST_BOARD: BoardData = {
  vaults: [
    "AAAAAAAACC",
    "ABAAAAAACC",
    "ABAAAAACCC",
    "BBDDAACCCC",
    "EDDDDACCCC",
    "EEHDFAFCCC",
    "IEHHFFFFCG",
    "IEHHHFFFJG",
    "IIIHHHFFJG",
    "IIHHHHHFJG",
  ],
};
