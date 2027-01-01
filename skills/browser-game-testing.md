# Test a browser game

Use when building or checking anything in the game: rules, boards, texts, screen, taps, install or offline play.

## Which level

| Change | Run | Where |
| --- | --- | --- |
| Rules, boards, texts | `npm test` | Any workspace, in about a second |
| Screen, taps, install, offline | also `npm run browser-check` | The Playwright container below |
| Home Screen icon, aeroplane mode, feel of tapping | Juan tries it on his iPhone | S1.5 and S2.4 only |

## Rules without a screen

- A rule file takes the game state and the player's move, and returns the new state. It never reads `document`, `window`, `Date.now()` or `Math.random()`.
- Prove each board with a solver that counts solutions and stops at two: exactly one passes. Give the solver a board with none and a board with two, so the proof itself is tested.
- Test the limits first: gems touching at a corner, the third wrong gem, the last gem while one heart is left, a tap on a square that already has a gem, and a move after the game has ended.
- Load a second board of another size in a test, so nothing assumes 10 x 10.
- Compare the English and German text files key by key.

## Browser checks

Chromium and WebKit must both pass. WebKit is the engine inside Safari, not Safari itself, so it does not prove install, offline play or taps on a real iPhone.

In Claude's cloud workspace, WebKit runs only from the container (its download site is blocked):

```sh
sudo dockerd >/tmp/dockerd.log 2>&1 &
docker run --rm -v "$PWD":/work -w /work --network host mcr.microsoft.com/playwright:v1.66.1-noble npm run browser-check
```

- The container version, `playwright` in `package.json` and `.github/workflows/game.yml` must name the same version.
- The checks serve the page under `/test/`, as the test version is online, so an absolute path such as `/main.js` fails here instead of on Juan's phone.
- Emulate the iPhone with Playwright's own device entry. Send taps and drags as touch events, not mouse moves, and check that the page does not scroll or zoom along.
- Offline: load once, stop the server, reload, and solve the board. Then serve a changed build and check that the stored copy updates.
- The test version and the released game must not read each other's storage or cache: open both in one browser context.
- Reload to test the kept language, and block storage once: private browsing can refuse it, and the game must still run.
- Check at 320 points wide, and read the vault borders in a grey screenshot: vaults must be clear without colour.
- Put a screenshot of each changed screen, in both languages, in the PR.
