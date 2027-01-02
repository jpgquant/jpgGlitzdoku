import { folderOf } from "./folder.ts";

export type Language = "en" | "de";
export type Store = () => Pick<Storage, "getItem" | "setItem">;

export function storageKey(path: string): string {
  return `glitzdoku:${folderOf(path)}:language`;
}

// A browser can refuse storage, in private browsing for example; reaching for it may already throw.
export function loadLanguage(store: Store, key: string, device: string): Language {
  try {
    const kept = store().getItem(key);
    if (kept === "en" || kept === "de") return kept;
  } catch {}
  return device.toLowerCase().startsWith("de") ? "de" : "en";
}

export function saveLanguage(store: Store, key: string, language: Language): void {
  try {
    store().setItem(key, language);
  } catch {}
}
