import { folderOf } from "./folder.ts";

// The test version gets its own name and icon, so the two are never mistaken on a Home Screen.
export function installFiles(path: string) {
  const test = folderOf(path).endsWith("/test/");
  const suffix = test ? "-test" : "";
  return {
    name: test ? "Glitzdoku Test" : "Glitzdoku",
    manifest: `manifest${suffix}.webmanifest`,
    touchIcon: `icons/icon${suffix}-180.png`,
    icon: `icons/icon${suffix}-192.png`,
  };
}

// Added by script, not written in the page, so a browser only ever sees the right version's files.
export function offerInstall(path: string): void {
  const files = installFiles(path);
  const add = (tag: "link" | "meta", attributes: Record<string, string>) => {
    const made = document.createElement(tag);
    for (const [name, value] of Object.entries(attributes)) made.setAttribute(name, value);
    document.head.append(made);
  };
  add("link", { rel: "manifest", href: files.manifest });
  add("link", { rel: "apple-touch-icon", href: files.touchIcon });
  add("link", { rel: "icon", href: files.icon });
  add("meta", { name: "apple-mobile-web-app-title", content: files.name });
}

// A browser can refuse a service worker, in private browsing for example; the game runs without it.
export function keepOffline(): void {
  navigator.serviceWorker?.register("service-worker.js", { type: "module" }).catch(() => {});
}
