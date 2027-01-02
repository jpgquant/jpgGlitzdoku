# AGENTS.md: Glitzdoku

Rules for working on Glitzdoku, a gem logic puzzle for the browser that installs on a phone, in English and German. Shared factory rules: `docs/FactoryRules.md`; they apply here, and where the two differ the stricter rule wins.

Start of every thread: read this file, `docs/FactoryRules.md`, `STATUS.md` and `docs/Roadmap.md`, then only what the task needs and the skill in `skills/` that covers it ([skills/README.md](skills/README.md)).

## Product rules

- **Treat this repository as public.** It starts private and becomes public before day 1, with its whole history. Anyone can then read the code, issues, pull requests, comments and review notes, and copies may remain after a deletion. Never write a personal detail in any of them: no email or home address, phone number, real file paths, account details or anything about Juan's life. `tools/check_repo.py` scans files; nothing scans issues and comments, so read them before posting.
- **Everything is our own.** Name, art, boards, wording and code are made here. Never name another game in this repository, and never copy its name, art, sounds, levels or code.
- Do not open an issue titled `S1 ...` before Juan starts the build: the 7 days count from it.
- Stack (approved 1 Jan 2027): TypeScript, with the board drawn as web page elements. No game engine and no outside code inside the game. TypeScript, its Node types and Playwright are tools used only to build and test.
- Rules, boards, texts and screen stay apart. Rule files never touch `document`, `window` or a clock. Each board is a data file and each language is a text file, so adding one changes no game code.
- Every board is proven by a test to have exactly one solution. Every text exists in English and German, and a test fails if one is missing.
- The game works offline after the first visit through a web app manifest and a service worker. The service worker lives in `src/service-worker.ts` and is the only file that may call `fetch`, for this site's own files.
- `/test` and the released game share one address, so each uses its own storage keys, cache name and icon.
- Quick tests: `npm test`. Build: `npm run build`. Browser checks in Chromium and WebKit: `npm run browser-check` (`skills/browser-game-testing.md`). CI runs all three on every PR that changes code.
- Tests sit beside the code as `src/**/*.test.ts`, and the browser checks in `browser-checks/`. Neither folder is protected, so adding a test waits for nobody; removing or weakening one is still P0.
- Test gate by change type: docs only = `checks`; rules, boards or texts = quick tests; anything on the screen = browser checks with a screenshot in the PR; Home Screen install, aeroplane mode and the feel of tapping = Juan's own iPhone.
- Red-tier paths (Juan approves every change): `.github/workflows/` and `scripts/*publish*`, because they put the game online. Also red, with no file of their own: starting the build, the first release on the main address, and any change to the address glitzdoku.jpgaifactory.com. Juan's go for the build covers test versions at `/test`.
- Amber paths (one-screen plan first, approved by the reviewer or Juan): `package.json` and `package-lock.json`, because that is where outside code comes in.
- Never: track players, or send or load anything from another site; show ads.
- **Reviewer (D-065 trial):** a separate Claude thread answers the coder and approves pull requests for Juan (`skills/project-reviewer.md`). Codex and the ChatGPT review in S2 stay. Juan is asked three times: go, try it, publish.
- Merge mode: `trusted` (`docs/FactoryRules.md` section 4). Profile: JPGAIFactory `projects/jpgGlitzdoku.yaml`, copied to `docs/profile.yaml`, which `tools/merge_check.py` reads.

## Code comments
- Don't write comments that repeat what the code does. Use clear names instead.
- Add a comment only when the reason isn't visible in the code: a safety
  rule, a workaround, or an order that matters. Keep it to one line.
- Never leave commented-out code.
- Don't remove existing comments unless you are changing that code and
  they are no longer true.
- Keep comments that tools need, licence notices and spec or decision IDs.

## Code Review Rules

For the automatic reviewer (Codex).

- Read the issue the PR closes. A done-when item the diff does not meet, or work the issue did not ask for, is P1.
- P0: a secret, credential, account ID or personal detail; a skipped, deleted or weakened test or CI check; a change to a protected file (`docs/FactoryRules.md` section 4) in a PR whose title does not start with `rules:`; a merge by Claude that `docs/FactoryRules.md` section 4 does not allow; anything that tracks players, or sends or loads data from another site; a workflow that runs code from a pull request with a secret or a write token.
- P1: a red-tier path changed without `Tier: red` in the metrics block; a rule file that reads the screen or a clock; a board without a one-solution test; a text that exists in one language only; art, names or a board that look copied from an existing game, or another game's name; a "works" or "passes" claim without command output; a score or check that can read as a pass when a run failed or is missing; a metrics block line left blank.
