// One text row per board row, one letter per square: squares with the same letter form one vault.
export type BoardData = { vaults: readonly string[] };

// Squares are numbered row by row from 0. Vaults are numbered in the order their letters first appear.
export type Board = { size: number; vaultOf: readonly number[] };

export function parseBoard(data: BoardData): Board {
  const size = data.vaults.length;
  if (size === 0 || data.vaults.some((row) => row.length !== size)) throw new Error("the board is not square");
  const letters = data.vaults.join("");
  const names = [...new Set(letters)];
  if (names.length !== size) throw new Error(`a board of size ${size} needs ${size} vaults, not ${names.length}`);
  const vaultOf = [...letters].map((letter) => names.indexOf(letter));
  names.forEach((name, vault) => {
    if (!isOnePiece(size, vaultOf, vault)) throw new Error(`vault ${name} is not in one piece`);
  });
  return { size, vaultOf };
}

function isOnePiece(size: number, vaultOf: readonly number[], vault: number): boolean {
  const reached = new Set([vaultOf.indexOf(vault)]);
  for (const square of reached) {
    const column = square % size;
    const sides = [square - size, square + size, column > 0 ? square - 1 : -1, column < size - 1 ? square + 1 : -1];
    for (const side of sides) if (vaultOf[side] === vault) reached.add(side);
  }
  return reached.size === vaultOf.filter((other) => other === vault).length;
}
