export type Language = "en" | "de";
type Store = () => Pick<Storage, "getItem" | "setItem">;

// The test version and the released game share one address, so the key carries the folder.
export function storageKey(path: string): string {
  return `glitzdoku:${path.slice(0, path.lastIndexOf("/") + 1)}:language`;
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
