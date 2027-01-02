import assert from "node:assert/strict";
import { test } from "node:test";
import { de } from "./de.ts";
import { en } from "./en.ts";

test("every text exists in English and German", () => {
  assert.deepEqual(Object.keys(de).sort(), Object.keys(en).sort());
  for (const [language, texts] of Object.entries({ en, de })) {
    for (const [key, text] of Object.entries(texts)) assert.ok(text.trim(), `${language}.${key} is empty`);
  }
});

test("both languages fill in the same placeholders", () => {
  const holes = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();
  for (const key of Object.keys(en) as (keyof typeof en)[]) assert.deepEqual(holes(de[key]), holes(en[key]), key);
});
