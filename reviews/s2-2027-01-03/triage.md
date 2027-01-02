# Triage: ChatGPT review of S1 and S2

Answers: `answers-part1.md` to `-part4.md`, on commit `8d3fcac`. Verdict there: not ready to release. Sorted by Claude on 3 January 2027 (Auckland). "Fix PR" is the pull request `S2.2: fixes from the ChatGPT review`, opened after this one merges.

## Summary

| Decision | Count | What |
|---|---|---|
| Fix | 6 | Offline copy, second tab, cut-off tap, rule texts, two test gaps |
| Owner decides | 2 | Safari tab can lose the level (#5); the "replay" success line (#6) |
| Record | the rest | Known limits and steps for the release |

Both high risks: the offline one (#1, #2) is fixed or tested. Lost progress is fixed for two tabs (#3); what Safari deletes cannot be fixed here (#5).

## Findings

| # | Finding | Their level | Decision | What was checked | Tier |
|---|---|---|---|---|---|
| 1 | The offline copy is all or nothing, and a failure is silent | High | Record, and test added | Kept on purpose. New browser check: a first visit that misses a file is put right by the next one, in Chromium and WebKit | green |
| 2 | An update could store files of two versions under one name | High | **Fix**: every file is checked against its SHA-256, and nothing is stored unless all match | New browser check: a wrong file is refused, the old copy stays, the next good update is taken. It fails without the check. A first try of this fix left Safari's engine with 16 of 127 files after a failed first visit; the check from #1 caught it | green |
| 3 | A second tab that is behind can lower the stored level | High | **Fix** | Confirmed in `view.ts`. New unit and browser checks; the browser check fails on the old line | green |
| 4 | A new version can take over an open page; "second start" is not certain | High | Record | Read `service-worker.ts` and `main.ts`: the page's code is all loaded at the start. A very short race during one load remains, not tested | green |
| 5 | Safari in a tab may delete the level after seven days of use without a visit, or when space is short; a Home Screen app is exempt from the first | High | Skip the fix; **owner decides** | Matches WebKit's published policy as far as known; not tested on a device. No way to keep it for certain without a server. A storage request is no guarantee and some browsers show a prompt for it | none |
| 6 | The vision says the last gem "offers a replay"; the game offers the next level | part 1: not met | **Owner decides** | Confirmed in `view.ts`. Replay exists only after level 100 (back to level 1), and restart after a loss. The owner later asked for no way back ([#21](https://github.com/jpgquant/jpgGlitzdoku/issues/21)) | none |
| 7 | The difficulty score depends on the order the rater tries steps | Medium | Record | Reproduced: taking the last open step instead of the first changes 90 of 100 scores, with 42 drops. 68 neighbours tie on points. "Measures harder" holds for the fixed measure only, not for how it feels. The owner samples levels 11, 25, 62 and 100 before the release | none |
| 8 | Late levels need many "blocked" steps, hard for a person | Medium | Record | Level 100 needs 11. Same sampling as #7 | none |
| 9 | The board tests share code with the board maker | part 2 | **Fix**: a second solver in the test, and a check that no step rules out part of the solution | All 100 pass. A deliberately wrong step makes the new check fail | green |
| 10 | A press cut off by the system leaves a double tap waiting | Medium | **Fix** | New unit check | green |
| 11 | The texts do not say that a gem outside the one solution costs a heart, or that a drag follows one line | Medium | **Fix**: both languages; "only one" is now "exactly one" | Screenshot in the fix PR. The German wording is still for the owner to approve | green |
| 12 | The no-tracking test could pass with a computed address in the service worker | Medium | **Fix**: a browser check looks at every request of a whole game, the worker's too | Chromium only. It fails when the worker asks for one extra file | green |
| 13 | The first drag after opening makes no tick | Medium | Record | Browsers start sound only once a finger has lifted | none |
| 14 | Sound on a real iPhone is unproven | Medium | Record | Owner's check before the release: silent switch, music, lock and return | none |
| 15 | No play by keyboard or screen reader | Medium | Record as a limit of version 1 | Read `view.ts` | none |
| 16 | Small squares at 320 points; touch drag checked only in Chromium; texts checked for presence, not meaning or large type | part 2 | Record | Owner's device check covers the iPhone | none |
| 17 | Try the final build on the owner's devices before it goes public, not after | part 3 | Record for S2.3 | Roadmap changes with the fix PR | none |
| 18 | Before tagging: rehearse an update and a rollback, note both publish inputs; a rollback does not reach copies already on phones | part 3 | Record for S2.3 | Read `publish-site.sh` | red (release) |
| 19 | `README.md` says the game is not online; do not move a published tag; do not force the release to meet the date | part 3 | Record for S2.3 | | none |

## Errors the reviewer found in the packet

- A win offers the next level, not a replay (#6).
- A new version usually, not certainly, shows on the second start (#4).

## Lesson

No finding reached players of a released game. Nothing here is reported to the factory.
