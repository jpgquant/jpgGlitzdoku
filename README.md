# Glitzdoku

A gem logic puzzle for phone and computer, in English and German. Place one gem in every coloured vault, one in every row and one in every column, and no two gems may touch. No ads, no sign-in. The board can be played in a build on your own computer; it is not online yet. Vision: [docs/ProjectVision.md](docs/ProjectVision.md). Roadmap: [docs/Roadmap.md](docs/Roadmap.md).

It will open at `glitzdoku.jpgaifactory.com` and can then be added to the Home Screen like an app. It sends nothing about you anywhere.

## Setup

Node 22.18 or newer. In a clone of this repository:

```sh
cd ~/Development/jpgGlitzdoku
npm ci --ignore-scripts
git config core.hooksPath tools/githooks
```

The last line turns on the secret scan before each commit.

## Build and test

```sh
cd ~/Development/jpgGlitzdoku
npm test
npm run build
```

`npm test` checks the types and runs the quick tests. `npm run build` writes the page to `dist/`. The browser checks open that page in Chromium and in WebKit, the engine inside Safari. They need the browsers that match the pinned Playwright version, which its container brings:

```sh
cd ~/Development/jpgGlitzdoku
docker run --rm -v "$PWD":/work -w /work mcr.microsoft.com/playwright:v1.66.1-noble npm run browser-check
```

On a Mac, run `npm ci --ignore-scripts` inside that container first, because the installed tools differ per system.

## Machines

- Building and testing: any computer with Node. Claude uses its cloud workspace, and GitHub runs the same checks on every pull request.
- Home Screen install, offline play and the feel of tapping: a real iPhone.

## Data

The game keeps your level, language and sound choice on your device and sends nothing. In a Safari browser tab, iPhone or Mac may delete them after seven days of Safari use without a visit, so you may start again at level 1. Added to the Home Screen, the app is exempt from that rule ([accepted 3 January 2027](https://claude.ai/code/project/chan_01LWPfPUtpSw2Tb6rvsyY9Br?thread=cmsg_01LWPfPUtpSw2Tb6rvsyY9BrTtMGMjB9j9p1BV6TV5Jo7X)). Any browser may also delete them when the device runs short of space or when you clear website data, Home Screen app included, and the offline copy goes with them.

Offline play needs one earlier visit online that lasted until the offline copy had downloaded. If the game does not open offline, open it online again.

## Secrets

`FACTORY_BOARD_TOKEN` (GitHub repository secret, for the Factory board). Nothing else.

## Working on it

Rules: [AGENTS.md](AGENTS.md) and [docs/FactoryRules.md](docs/FactoryRules.md). Claude instructions: [docs/ClaudeInstructions.md](docs/ClaudeInstructions.md). Status: [STATUS.md](STATUS.md). Handover: [docs/Handover.md](docs/Handover.md).

## Licence

No licence is given: you may read the code, but not reuse it. Three skill pages carry their own MIT licence ([skills/THIRD_PARTY.md](skills/THIRD_PARTY.md)).
