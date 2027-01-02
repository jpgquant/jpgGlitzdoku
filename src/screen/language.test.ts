import assert from "node:assert/strict";
import { test } from "node:test";
import { loadLanguage, saveLanguage, storageKey } from "./language.ts";

function memory(): Pick<Storage, "getItem" | "setItem"> {
  const values = new Map<string, string>();
  return { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => void values.set(key, value) };
}
const blocked = (): never => {
  throw new Error("storage is blocked");
};

test("the game starts in the device's language, or in English", () => {
  for (const [device, language] of [["de-AT", "de"], ["DE", "de"], ["en-NZ", "en"], ["fr-FR", "en"], ["", "en"]] as const) {
    assert.equal(loadLanguage(memory, "k", device), language, device);
  }
});

test("a kept choice wins over the device's language", () => {
  const store = memory();
  saveLanguage(() => store, "k", "en");
  assert.equal(loadLanguage(() => store, "k", "de-DE"), "en");
});

test("a kept value that is no language is ignored", () => {
  const store = memory();
  store.setItem("k", "xx");
  assert.equal(loadLanguage(() => store, "k", "de-DE"), "de");
});

test("blocked storage does not stop the game", () => {
  assert.equal(loadLanguage(blocked, "k", "de-DE"), "de");
  assert.doesNotThrow(() => saveLanguage(blocked, "k", "en"));
});

test("the test version and the released game keep separate choices", () => {
  assert.notEqual(storageKey("/test/"), storageKey("/"));
  assert.equal(storageKey("/test/index.html"), storageKey("/test/"));
});
