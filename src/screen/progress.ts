import { folderOf } from "./folder.ts";
import type { Store } from "./language.ts";

export function levelKey(path: string): string {
  // A new set of boards gets a new number, so progress through the old set does not skip anyone ahead.
  return `glitzdoku:${folderOf(path)}:level:2`;
}

// The highest level reached, from 1. Anything else that is stored, or no storage at all, means level 1.
export function loadLevel(store: Store, key: string, count: number): number {
  try {
    const kept = Number(store().getItem(key));
    if (Number.isInteger(kept) && kept >= 1 && kept <= count) return kept;
  } catch {}
  return 1;
}

export function saveLevel(store: Store, key: string, level: number): void {
  try {
    store().setItem(key, String(level));
  } catch {}
}
