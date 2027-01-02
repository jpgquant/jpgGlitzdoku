import type { Board } from "./board.ts";

// The placing rules for two gems: never in one row, column or vault, and never touching, not even at a corner.
export function conflicts(board: Board, a: number, b: number): boolean {
  const rows = Math.abs(Math.floor(a / board.size) - Math.floor(b / board.size));
  const columns = Math.abs((a % board.size) - (b % board.size));
  return rows === 0 || columns === 0 || board.vaultOf[a] === board.vaultOf[b] || (rows === 1 && columns === 1);
}

// A board has as many vaults as rows, so every solution has one gem in each row and the search can go row by row.
export function findSolutions(board: Board, limit = 2): number[][] {
  const found: number[][] = [];
  const gems: number[] = [];
  const search = (row: number) => {
    if (row === board.size) {
      found.push([...gems]);
      return;
    }
    for (let square = row * board.size; square < (row + 1) * board.size && found.length < limit; square++) {
      if (gems.some((gem) => conflicts(board, gem, square))) continue;
      gems.push(square);
      search(row + 1);
      gems.pop();
    }
  };
  search(0);
  return found;
}
