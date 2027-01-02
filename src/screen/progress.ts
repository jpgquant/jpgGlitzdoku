import { folderOf } from "./folder.ts";
import type { Store } from "./language.ts";

export function levelKey(path: string): string {
  // A new set of boards gets a new number, so progress through the old set does not skip anyone ahead.
  return `glitzdoku:${folderOf(path)}:level:3`;
}

// ?level=85 opens that level on the test version only, so the late ones can be tried. The main address ignores it.
export function askedLevel(path: string, search: string, count: number): number | null {
  if (!folderOf(path).endsWith("/test/")) return null;
  const asked = new URLSearchParams(search).get("level") ?? "";
  const level = /^[1-9]\d*$/.test(asked) ? Number(asked) : 0;
  return level >= 1 && level <= count ? level : null;
}

// The highest level reached, from 1. Anything else that is stored, or no storage at all, means level 1.
export function loadLevel(store: Store, key: string, count: number): number {
  try {
    const kept = Number(store().getItem(key));
    if (Number.isInteger(kept) && kept >= 1 && kept <= count) return kept;
  } catch {}
  return 1;
}

// Another open tab may have got further, so winning a level writes only when it is further than what is stored.
export function saveReached(store: Store, key: string, level: number, count: number): void {
  if (level > loadLevel(store, key, count)) saveLevel(store, key, level);
}

export function saveLevel(store: Store, key: string, level: number): void {
  try {
    store().setItem(key, String(level));
  } catch {}
}
