// Serves dist/ under a sub-folder, as /test is on the real site, so an absolute path in the page fails here too.
// The release is at the root instead: serve("/"). Like the real site, it lets the browser keep a file for 10 minutes.
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { extname, join, normalize } from "node:path";

const DIST = join(import.meta.dirname, "..", "dist");
const TYPES: Record<string, string> = {
  ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png",
  ".webmanifest": "application/manifest+json",
};

export async function serve(folder: "/test/" | "/" = "/test/", root = DIST): Promise<{ url: string; close: () => void }> {
  const server = createServer(async (request, response) => {
    const path = new URL(request.url ?? "/", "http://localhost").pathname;
    if (path === "/favicon.ico") return void response.writeHead(204).end();
    let file = normalize(path).slice(folder.length);
    if (path.endsWith("/")) file = join(file, "index.html");
    try {
      if (!path.startsWith(folder)) throw new Error(`outside ${folder}`);
      const body = await readFile(join(root, file));
      const type = TYPES[extname(file)] ?? "application/octet-stream";
      response.writeHead(200, { "content-type": type, "cache-control": "max-age=600" }).end(body);
    } catch {
      response.writeHead(404).end();
    }
  });
  await new Promise<void>((ready) => server.listen(0, "127.0.0.1", ready));
  return { url: `http://127.0.0.1:${(server.address() as AddressInfo).port}${folder}`, close: () => { server.close(); server.closeAllConnections(); } };
}
