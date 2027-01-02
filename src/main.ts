import { board } from "./boards/board-1.ts";
import { parseBoard } from "./rules/board.ts";
import { show } from "./screen/view.ts";

show(parseBoard(board), document.querySelector<HTMLElement>("#game")!);
