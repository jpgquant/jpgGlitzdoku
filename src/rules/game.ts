import type { Board } from "./board.ts";
import { findSolutions, inLineOrTouching } from "./solver.ts";

// A "wrong" square is a mark the game made itself after a wrong gem; the player cannot clear it.
export type Square = "empty" | "marked" | "gem" | "wrong";
export type Status = "playing" | "won" | "lost";
export type Game = {
  board: Board;
  solution: readonly number[];
  squares: readonly Square[];
  hearts: number;
  status: Status;
};
export type Move =
  | { type: "tap"; square: number }
  | { type: "drag"; squares: readonly number[] }
  | { type: "place"; square: number };

const HEARTS = 3;

export function newGame(board: Board): Game {
  const [solution, another] = findSolutions(board);
  if (!solution || another) throw new Error("the board does not have exactly one solution");
  const squares = Array<Square>(board.size * board.size).fill("empty");
  return { board, solution, squares, hearts: HEARTS, status: "playing" };
}

export function play(game: Game, move: Move): Game {
  const targets = move.type === "drag" ? move.squares : [move.square];
  for (const square of targets) {
    if (game.squares[square] === undefined) throw new Error(`there is no square ${square}`);
  }
  if (game.status !== "playing") return game;
  if (move.type === "place") return placeGem(game, move.square);
  const squares = [...game.squares];
  for (const square of targets) {
    if (squares[square] === "empty") squares[square] = "marked";
    else if (squares[square] === "marked" && move.type === "tap") squares[square] = "empty";
  }
  return { ...game, squares };
}

function placeGem(game: Game, square: number): Game {
  if (game.squares[square] === "gem" || game.squares[square] === "wrong") return game;
  const squares = [...game.squares];
  if (game.solution.includes(square)) {
    squares[square] = "gem";
    // The gem's vault is left for the player to cross off. Marks and wrong squares already there stay as they are.
    squares.forEach((state, other) => {
      if (state === "empty" && other !== square && inLineOrTouching(game.board.size, square, other)) squares[other] = "marked";
    });
    const won = game.solution.every((gem) => squares[gem] === "gem");
    return { ...game, squares, status: won ? "won" : "playing" };
  }
  squares[square] = "wrong";
  const hearts = game.hearts - 1;
  return { ...game, squares, hearts, status: hearts === 0 ? "lost" : "playing" };
}

export function vaultsWithGem(game: Game): boolean[] {
  const filled = Array<boolean>(game.board.size).fill(false);
  game.squares.forEach((square, index) => {
    if (square === "gem") filled[game.board.vaultOf[index]!] = true;
  });
  return filled;
}
