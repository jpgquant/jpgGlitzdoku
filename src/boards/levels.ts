// The order in which the boards are played. A new level is a new board file and one line here.
import type { BoardData } from "../rules/board.ts";
import { board as level01 } from "./level-01.ts";
import { board as level02 } from "./level-02.ts";
import { board as level03 } from "./level-03.ts";
import { board as level04 } from "./level-04.ts";
import { board as level05 } from "./level-05.ts";
import { board as level06 } from "./level-06.ts";
import { board as level07 } from "./level-07.ts";
import { board as level08 } from "./level-08.ts";
import { board as level09 } from "./level-09.ts";
import { board as level10 } from "./level-10.ts";

export const levels: readonly BoardData[] = [
  level01, level02, level03, level04, level05, level06, level07, level08, level09, level10,
];
