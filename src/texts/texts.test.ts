import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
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

test("the page says in both languages that it needs JavaScript", () => {
  const html = readFileSync(join(import.meta.dirname, "..", "..", "web", "index.html"), "utf8");
  const notice = html.match(/<noscript>(.*?)<\/noscript>/s)?.[1] ?? "";
  assert.match(notice, /<p lang="en">[^<]+<\/p>/);
  assert.match(notice, /<p lang="de">[^<]+<\/p>/);
});
