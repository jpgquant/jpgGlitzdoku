# Triage: ChatGPT review of S1 and S2

Answers: `answers-part1.md` to `-part4.md`, on commit `8d3fcac`. Verdict there: not ready to release. Sorted by Claude on 3 January 2027 (Auckland). "Fix PR" is the pull request `S2.2: fixes from the ChatGPT review`, opened after this one merges.

**Nothing marked "Fix" is merged yet.** This pull request changes only `reviews/`, so the code on `main` still has every fault, and the release stays blocked until the fixes merge. The checks named for fixes #2, #3, #9, #10 and #12 ran on a local branch (`npm test`: 196 pass, 0 fail; `npm run browser-check`: 82 pass, 0 fail). The fix pull request has to show them again.

## Summary

| Decision | Count | What |
|---|---|---|
| Fix | 7 | Offline copy, second tab, cut-off tap, rule texts, level order, two test gaps |
| Owner decides | 3 | Safari tab can lose the level (#5, decided); the "replay" success line (#6, decided); no keyboard or screen reader play (#15, open) |
| Record | the rest | Known limits and steps for the release |

Both high risks are still open until the fix pull request merges. The offline one (#1, #2) has a fix and tests ready. Lost progress has a fix ready for two tabs (#3); what Safari deletes cannot be fixed here (#5). Corrected after the reviewer's check of commit `962b13f`.

## Findings

| # | Finding | Their level | Decision | What was checked | Tier |
|---|---|---|---|---|---|
| 1 | The offline copy is all or nothing, and a failure is silent | High | Record, and test added | Kept on purpose. New browser check: a first visit that misses a file is put right by the next one, in Chromium and WebKit | green |
| 2 | An update could store files of two versions under one name | High | **Fix**: every file is checked against its SHA-256, and nothing is stored unless all match | New browser check: a wrong file is refused, the old copy stays, the next good update is taken. It fails without the check. A first try of this fix left Safari's engine with 16 of 127 files after a failed first visit; the check from #1 caught it | green |
| 3 | A second tab that is behind can lower the stored level | High | **Fix** | Confirmed in `view.ts`. New unit and browser checks; the browser check fails on the old line | green |
| 4 | A new version can take over an open page; "second start" is not certain | High (part of their top risk) | Record, **our level: low** | Read `service-worker.ts` and `main.ts`: all code is loaded at the start, so only a load that races the update could get both versions, and the next load is whole again. Not tested | green |
| 5 | Safari in a tab may delete the level after seven days of use without a visit, or when space is short; a Home Screen app is exempt from the first | High | Skip the fix. **Owner decided, 3 January: accept it and say so in the README** | Matches WebKit's published policy as far as known; not tested on a device. No way to keep it for certain without a server. A storage request is no guarantee and some browsers show a prompt for it | none |
| 6 | The vision says the last gem "offers a replay"; the game offers the next level | part 1: not met | **Owner decided, 3 January: keep "next level" and change the vision line** | Confirmed in `view.ts`. Replay exists only after level 100 (back to level 1), and restart after a loss. The owner later asked for no way back ([#21](https://github.com/jpgquant/jpgGlitzdoku/issues/21)) | none |
| 7 | The difficulty score depends on the order the rater tries steps | Medium | **Fix**, in its own pull request before the release: the same 100 boards, sorted again inside each size by the average over many fixed step orders | Reproduced: taking the last open step instead of the first changes 90 of 100 scores. Averaged over 60 to 600 random orders, 46 of 99 levels are easier than the one before, 28 of them by more than 10%. The owner asked for each level to be a bit harder | amber |
| 8 | Late levels need many "blocked" steps, hard for a person | Medium | Record | Level 100 needs 11. Same sampling as #7 | none |
| 9 | The board tests share code with the board maker | part 2 | **Fix**: a second solver in the test, and a check that no step rules out part of the solution | All 100 pass. A deliberately wrong step makes the new check fail | green |
| 10 | A press cut off by the system leaves a double tap waiting | Medium | **Fix** | New unit check | green |
| 11 | The texts do not say that a gem outside the one solution costs a heart, or that a drag follows one line | Medium | **Fix**: both languages; "only one" is now "exactly one" | Screenshot in the fix PR. The German wording is still for the owner to approve | green |
| 12 | The no-tracking test could pass with a computed address in the service worker | Medium | **Fix**: a browser check looks at every request of a whole game, the worker's too | Chromium only. It fails when the worker asks for one extra file | green |
| 13 | The first drag after opening makes no tick | Medium | Record | Browsers start sound only once a finger has lifted | none |
| 14 | Sound on a real iPhone is unproven | Medium | Record | Owner's check before the release: silent switch, music, lock and return | none |
| 15 | No play by keyboard or screen reader | Medium | **Owner decides**: it would join the accepted limits in the vision | Read `view.ts` | none |
| 16 | Small squares at 320 points; touch drag checked only in Chromium; texts checked for presence, not meaning or large type | part 2 | Record | Owner's device check covers the iPhone | none |
| 17 | Try the final build on the owner's devices before it goes public, not after | part 3 | Record for S2.3 | Roadmap changes with the fix PR | none |
| 18 | Before tagging: rehearse an update and a rollback, note both publish inputs; a rollback does not reach copies already on phones | part 3 | Record for S2.3 | Read `publish-site.sh` | red (release) |
| 19 | `README.md` says the game is not online; do not move a published tag; do not force the release to meet the date | part 3 | Record for S2.3 | | none |
| 20 | The reviewer could not tell the step-ins, time and extra spend the release test asks for | part 1: cannot tell | Record for S2.3: count them from the pull requests and `Step-in:` issues, and ask the owner on a card | Factory test lines in the vision | none |

## Errors the reviewer found in the packet

- A win offers the next level, not a replay (#6).
- A new version usually, not certainly, shows on the second start (#4).

## Lesson

Two findings were missed by builder and reviewer alike and are worth a factory check: #7 (a computed measure was accepted without asking whether it changes with an arbitrary choice inside it) and #9 (a proof whose test shares its code with what it checks). Both go to the factory through the project chat.
