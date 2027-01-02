# Triage: ChatGPT review of S1 and S2

Answers: `answers-part1.md` to `-part4.md`, on commit `8d3fcac`. Verdict there: not ready to release. Sorted by Claude on 3 January 2027 (Auckland). "Fix PR" is PR #40.

**Update, 3 January: the first round of fixes is merged.** [PR #40](https://github.com/jpgquant/jpgGlitzdoku/pull/40) has #1 (test), #2, #3, #9, #10, #11, #12, and the text changes for #5 and #6. [PR #41](https://github.com/jpgquant/jpgGlitzdoku/pull/41) has #7. Both are on `main` at `ade074e` and on the test address. Re-check 1 is answered at the end of this file; it adds to #3 and changes #4. Those fixes are merged in [PR #43](https://github.com/jpgquant/jpgGlitzdoku/pull/43), on `main` at `bfe0ddc` and on the test address. Re-check 2 is answered at the end of this file.

## Summary

| Decision | Count | What |
|---|---|---|
| Fix | 7 | Offline copy, second tab, cut-off tap, rule texts, level order, two test gaps |
| Owner decides | 3 | Safari tab can lose the level (#5, decided); the "replay" success line (#6, decided); no keyboard or screen reader play (#15, decided) |
| Record | the rest | Known limits and steps for the release |

The offline risk (#1, #2) is fixed and merged. The second-tab risk (#3) is fixed, with the addition from Re-check 1. What Safari deletes cannot be fixed here (#5); the owner accepted it.

## Findings

| # | Finding | Their level | Decision | What was checked | Tier |
|---|---|---|---|---|---|
| 1 | The offline copy is all or nothing, and a failure is silent | High | Record, and test added | Kept on purpose. New browser check: a first visit that misses a file is put right by the next one, in Chromium and WebKit | green |
| 2 | An update could store files of two versions under one name | High | **Fix**: every file is checked against its SHA-256, and nothing is stored unless all match | New browser check: a wrong file is refused, the old copy stays, the next good update is taken. It fails without the check. A first try of this fix left Safari's engine with 16 of 127 files after a failed first visit; the check from #1 caught it | green |
| 3 | A second tab that is behind can lower the stored level | High | **Fix** | Confirmed in `view.ts`. New unit and browser checks; the browser check fails on the old line | green |
| 4 | A new version can take over an open page; "second start" is not certain | High (part of their top risk) | Record, **our level: low**. Changed in Re-check 1: High, fix | Read `service-worker.ts` and `main.ts`: all code is loaded at the start, so only a load that races the update could get both versions, and the next load is whole again. Not tested then | green |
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
| 15 | No play by keyboard or screen reader | Medium | **Owner decided, 3 January: accepted for version 1**, now in the vision's limits | Read `view.ts` | none |
| 16 | Small squares at 320 points; touch drag checked only in Chromium; texts checked for presence, not meaning or large type | part 2 | Record | Owner's device check covers the iPhone | none |
| 17 | Try the final build on the owner's devices before it goes public, not after | part 3 | Record for S2.3 | Roadmap changes with the fix PR | none |
| 18 | Before tagging: rehearse an update and a rollback, note both publish inputs; a rollback does not reach copies already on phones | part 3 | Record for S2.3 | Read `publish-site.sh` | red (release) |
| 19 | `README.md` says the game is not online; do not move a published tag; do not force the release to meet the date | part 3 | Record for S2.3 | | none |
| 20 | The reviewer could not tell the step-ins, time and extra spend the release test asks for | part 1: cannot tell | Record for S2.3: count them from the pull requests and `Step-in:` issues, and ask the owner on a card | Factory test lines in the vision | none |

## Result of the level order (#7)

Measured over 400 solving orders that were not used for sorting. Of the 99 steps from one level to the next, 45 went down before and 16 do now. Of those 16, 12 are inside a board size, by at most 2.3%, and 4 are where the board gets bigger. The owner accepted the drop at a bigger board, on a card on 3 January.

## Errors the reviewer found in the packet

- A win offers the next level, not a replay (#6).
- A new version usually, not certainly, shows on the second start (#4).

## Lesson

Two findings were missed by builder and reviewer alike and are worth a factory check: #7 (a computed measure was accepted without asking whether it changes with an arbitrary choice inside it) and #9 (a proof whose test shares its code with what it checks). Both go to the factory through the project chat.

## Re-check 1 (3 January)

Answers `recheck-1.md`, on commit `ade074e`. Its verdict: met with fixes. Release steps can start; the game should not go public before the checks in [#39](https://github.com/jpgquant/jpgGlitzdoku/issues/39). Agreed. #2, #7, #9, #10, #11 and #12 came back fixed.

The fixes marked below are merged in PR #43, with their checks.

| Point | Decision | What was checked | Tier |
|---|---|---|---|
| #3 partly fixed: a tab that is behind still writes, and can undo a save made between its read and its write | **Fix**: it writes only when it is further than what is stored | Confirmed in `progress.ts`. The new test fails on the old line. Two tabs winning at the very same moment could still cross; one person cannot do that | green |
| #4 should not be low without a test | **Agreed, and fix.** Back to their level, High | Reproduced in Safari's engine with a start made 5 seconds slow: an empty board on the first start after an update, whole again on the next. Not seen in Chromium. Not tried on a real iPhone | green |
| #1 a failed offline copy is silent | Record; the README will say offline play needs one visit that finished loading | Confirmed in `install.ts`. No new feature | none |
| #5 also say that full storage or clearing removes data, installed app too | **Fix** the README | Agreed as general browser behaviour; not tested | none |
| #2 a failed save of the offline copy can leave part of it behind | Record | A version that failed never takes over; the next try writes over it, and the next good version deletes it | none |
| #7 the saved level is a number, not a board; one extra sample of theirs (unconfirmed) had a fall of 3.06% | Record for S2.3: after release, the order of the levels stays | Test version only so far | none |
| #9, #12 one test covers one solving order; the privacy check is Chromium only | Record | #9 rests on our own second solver in `npm test`. Their 90,000 sampled runs are unconfirmed | none |
| #11 longer rules need a small scroll | Record for S2.3: look at it on the phone | | none |
| Their release list | Record for S2.3: add it to [#39](https://github.com/jpgquant/jpgGlitzdoku/issues/39) | | none |
| `STATUS.md` promises a new version on the second start | **Fix** the line: usually, not always | They saw it take one more reload on the test address | none |

ChatGPT's own runs and figures in `recheck-1.md` come without commands or output. We have not repeated them, so they are unconfirmed and no decision rests on them alone.

What we ran ourselves:

```
npm test, on the code of ade074e
  # tests 197  # pass 197  # fail 0

#4 on the code of ade074e, Safari's engine, list of levels served 5 s late
  first start after update: 0 squares, SyntaxError: Importing binding name 'board' is not found.
  second start: 25 squares, no error

#4 browser checks for the fix, with one part taken out
  without "no-store":          webkit fails: the board did not come up on the second start
  takes over on its own again: webkit fails: the board did not come up
  without the one-page rule:   webkit fails: the board did not come up (second page open)
```

The fix for #4 has three parts. A new version waits until the one open page says it has loaded. With a second page open it waits until they are closed. The offline copy tells the browser not to keep its own copy of a file; without that, a first try left Safari's engine with one old file and an empty board on later starts. A copy installed before this fix takes the new version only after the game is closed fully.

Because the fix changes the offline code, ChatGPT re-checks it (round 2, of at most 3).

Lesson: a High finding was lowered by reading the code, without trying it. Our own reviewer passed that too. A factory check could be: a High finding is not lowered without a reproduction. It goes to the factory through the project chat.

## Re-check 2 (3 January)

Answers `recheck-2.md`, on commit `bfe0ddc`. Its verdict: met with fixes. The release checks can start; the game should not go public before them. Agreed. #3 came back fixed.

**Nothing marked "Fix" below is merged yet.** The fixes are in the pull request after this one.

| Point | Decision | What was checked | Tier |
|---|---|---|---|
| #4 partly fixed: the page that asked can be gone when the pages are counted, so a loading page is the "only one" | **Fix**: the one game page must be the one that asked | Read `service-worker.ts`. New browser check in both engines; it fails without the comparison | green |
| #4: a second page still waiting for its first answer is not counted | Record. **Owner decided, 3 January: accept, no third re-check** ([card](https://claude.ai/code/project/chan_01LWPfPUtpSw2Tb6rvsyY9Br?thread=cmsg_01LWPfPUtpSw2Tb6rvsyY9BrTtMGMjB9j9p1BV6TV5Jo7X)). The update is tried on the iPhone in [#39](https://github.com/jpgquant/jpgGlitzdoku/issues/39); if a mixed or empty board shows, updates wait for a full close | Their model of the rule; not reproduced in a browser | none |
| The README's offline sentence can be read as "the board showed" | **Fix** the sentence | Read `install.ts` | none |
| `STATUS.md` says an update "no longer mixes two versions" | **Fix**: name the case that was reproduced | | none |
| #3: two tabs that both move on at once can still cross | Record | Not the old fault | none |
| Their release list; README still says not online | Record for S2.3: in #39 | | none |

### A fault in our own checks

Found while writing the new check. Playwright's `waitForFunction` does not wait for an `async` test: it passes at once. Six waits in `offline.check.ts` (from PR #40 and PR #43) never waited. The two-page check of PR #43 therefore did not prove what its description said about a version that is already waiting, or a later one replacing it. The game's code was right. The waits are replaced, and each part of the update code was taken out again:

```
page.waitForFunction(async () => false)    resolves after 24 ms (Chromium), 20 ms (WebKit)
npm test                                   198 pass, 0 fail
browser checks, with the fix               90 pass, 0 fail
offline checks (18) with one part out:
  the one-page rule                        5 fail
  the "page that asked" comparison         2 fail
  "no-store"                               1 fail (WebKit)
  taking over only when asked              6 fail
  the file hash check                      2 fail
```

Lesson: a check is not trusted until it has failed once with its fix removed. A factory check could refuse `waitForFunction(async`. It goes to the factory through the project chat.
