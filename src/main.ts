import { board } from "./boards/board-1.ts";
import { parseBoard } from "./rules/board.ts";
import { keepOffline, offerInstall } from "./screen/install.ts";
import { show } from "./screen/view.ts";

offerInstall(location.pathname);
show(parseBoard(board), document.querySelector<HTMLElement>("#game")!);
keepOffline();
