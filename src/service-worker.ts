// Keeps a copy of this version's own files, so the game starts without a connection.

// scripts/build.mjs writes both lines, so a changed build is a changed service worker, which browsers then install.
const VERSION = "unbuilt";
// Each file of this version with the SHA-256 of its content.
const FILES: [file: string, hash: string][] = [];

interface Lifecycle extends Event { waitUntil(done: Promise<unknown>): void }
interface Message extends Lifecycle { source: { id: string } | null }
interface Fetching extends Event { request: Request; respondWith(response: Promise<Response>): void }
const worker = globalThis as unknown as {
  registration: { scope: string };
  skipWaiting(): Promise<void>;
  clients: { matchAll(options: { type: "window"; includeUncontrolled: true }): Promise<{ id: string; url: string }[]> };
  addEventListener(type: "install" | "activate", listener: (event: Lifecycle) => void): void;
  addEventListener(type: "fetch", listener: (event: Fetching) => void): void;
  addEventListener(type: "message", listener: (event: Message) => void): void;
};

const scope = new URL(worker.registration.scope);
// The test version and the released game share one address, so each names its cache after its folder.
const PREFIX = `glitzdoku:${scope.pathname}:`;
const CACHE = PREFIX + VERSION;
const urls = FILES.map(([file]) => new URL(file, scope).href);

// A file's address without what follows "?" or "#", as it is listed.
const plain = (address: string) => {
  const url = new URL(address);
  url.search = "";
  url.hash = "";
  return url.href;
};

const hex = (bytes: ArrayBuffer) => Array.from(new Uint8Array(bytes), (byte) => byte.toString(16).padStart(2, "0")).join("");

worker.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // Nothing is stored until every file has proved to be this version's, as a file of another version would stay for
    // as long as this one. A refused install is tried again at a later visit.
    const files = await Promise.all(FILES.map(async ([, hash], index) => {
      const url = urls[index]!;
      // "reload" skips the browser's own short-lived copy, which may still hold the version before.
      const response = await fetch(url, { cache: "reload" });
      const got = hex(await crypto.subtle.digest("SHA-256", await response.clone().arrayBuffer()));
      if (!response.ok || got !== hash) throw new Error(`${url} is not this version's file`);
      return [url, response] as const;
    }));
    await Promise.all(files.map(([url, response]) => cache.put(url, response)));
  })());
});

// Only a lone, loaded page brings a new version in: one still loading would get files of two versions.
worker.addEventListener("message", (event) => {
  event.waitUntil((async () => {
    const pages = await worker.clients.matchAll({ type: "window", includeUncontrolled: true });
    const games = pages.filter((page) => urls.includes(plain(page.url)));
    // The page that asked may be gone by now, and the one counted still loading.
    if (games.length === 1 && games[0]!.id === event.source?.id) await worker.skipWaiting();
  })());
});

worker.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const old = (await caches.keys()).filter((name) => name.startsWith(PREFIX) && name !== CACHE);
    await Promise.all(old.map((name) => caches.delete(name)));
  })());
});

// Only this version's own files are answered. The released game's folder holds /test/, which must pass through.
worker.addEventListener("fetch", (event) => {
  const url = new URL(plain(event.request.url));
  if (event.request.method !== "GET" || !urls.includes(url.href)) return;
  event.respondWith((async () => {
    const kept = await (await caches.open(CACHE)).match(url.href);
    if (!kept) return fetch(event.request);
    // "no-store": Safari's engine would otherwise hand a file of this version to the next one without asking.
    const headers = new Headers(kept.headers);
    headers.set("cache-control", "no-store");
    return new Response(kept.body, { status: kept.status, headers });
  })());
});
