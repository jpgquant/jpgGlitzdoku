import { levels } from "./boards/levels.ts";
import { parseBoard } from "./rules/board.ts";
import { keepOffline, offerInstall } from "./screen/install.ts";
import { show } from "./screen/view.ts";

offerInstall(location.pathname);
show(levels.map(parseBoard), document.querySelector<HTMLElement>("#game")!);
keepOffline();
