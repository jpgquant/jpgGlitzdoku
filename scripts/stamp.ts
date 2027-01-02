// Writes the list of built files, and a fingerprint of them, into the built service worker.
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const WORKER = "service-worker.js";

export function stamp(folder: string): void {
  const files = readdirSync(folder, { recursive: true, encoding: "utf8" })
    .filter((file) => file !== WORKER && statSync(join(folder, file)).isFile())
    .map((file) => file.replaceAll("\\", "/"))
    .sort();
  const hash = createHash("sha256");
  let code = readFileSync(join(folder, WORKER), "utf8");
  // The worker's own code counts too, without the two lines this function rewrites.
  const blank = code.replace(/^const (VERSION|FILES)\b.*$/gm, "");
  hash.update(blank);
  for (const file of files) hash.update(`\0${file}\0`).update(readFileSync(join(folder, file)));
  const fingerprint = (file: string) => createHash("sha256").update(readFileSync(join(folder, file))).digest("hex");
  // "./" is the address the page itself is opened by, and answers with index.html.
  const kept = [["./", fingerprint("index.html")], ...files.map((file) => [file, fingerprint(file)])];
  const lines = { VERSION: JSON.stringify(hash.digest("hex").slice(0, 16)), FILES: JSON.stringify(kept) };
  for (const [name, value] of Object.entries(lines)) {
    const line = new RegExp(`^const ${name} = .*;$`, "m");
    if (!line.test(code)) throw new Error(`${WORKER} has no line for ${name}`);
    code = code.replace(line, () => `const ${name} = ${value};`);
  }
  writeFileSync(join(folder, WORKER), code);
}
