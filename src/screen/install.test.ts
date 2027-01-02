import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { installFiles } from "./install.ts";

const web = join(import.meta.dirname, "..", "..", "web");
const size = (file: string) => {
  const png = readFileSync(join(web, file));
  return [png.readUInt32BE(16), png.readUInt32BE(20)];
};

test("the test version has its own name, manifest and icons", () => {
  const released = installFiles("/");
  const tested = installFiles("/test/index.html");
  for (const key of ["name", "manifest", "touchIcon", "icon"] as const) assert.notEqual(released[key], tested[key], key);
  assert.deepEqual(installFiles("/test/"), tested);
});

for (const path of ["/", "/test/"]) {
  test(`${path}: the manifest is complete and its icons have the sizes it names`, () => {
    const files = installFiles(path);
    const manifest = JSON.parse(readFileSync(join(web, files.manifest), "utf8"));
    assert.equal(manifest.name, files.name);
    assert.equal(manifest.short_name, files.name);
    assert.equal(manifest.display, "standalone");
    // Relative, so the same file works in any folder.
    assert.equal(manifest.start_url, "./");
    assert.equal(manifest.scope, "./");
    assert.deepEqual(manifest.icons.map((icon: { sizes: string }) => icon.sizes), ["192x192", "512x512"]);
    for (const icon of manifest.icons) assert.deepEqual(size(icon.src), icon.sizes.split("x").map(Number), icon.src);
    assert.deepEqual(size(files.touchIcon), [180, 180]);
    assert.ok(existsSync(join(web, files.icon)));
  });
}
