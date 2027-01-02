# Re-check 1 — S1/S2 fixes

**Reviewed:** main at `ade074e754e14f2bd15e6e033f23b89cb6314f1e`. Read the packet's review rules, triage, PRs #40/#41 (diffs, discussions and merge results), issue #39, relevant code, tests and release files at that commit, and all 100 level files.

**Gate: MET WITH FIXES.** Ready to start release steps: YES. Ready to publish without further checks: NO.

## Findings marked Fix

Numbers refer to triage. Read = source inspection; ran = my own check; inferred = possible effect, not reproduced in a browser.

| # | Result | Evidence |
|---|---|---|
| 2 | **Fixed** | Read: `scripts/stamp.ts:stamp` fingerprints every asset including entry page. `src/service-worker.ts:install` checks HTTP success and SHA-256 before writing responses; activation follows successful writes. A wrong-version download is refused and the old active cache stays. `browser-checks/offline.check.ts` tests rejection and recovery in both engines. Fixes mixed stored files, not #4. |
| 3 | **Partly fixed** | Read: `src/screen/view.ts:make` calls `src/screen/progress.ts:saveReached`, taking the larger of stored and newly reached level. Tests catch ordinary stale-tab writes. Ran simulated interleaving: stored 20; old tab winning 19 reads 20, new tab winning 20 reads 20 and saves 21, old tab then writes 20. Read/write are separate ([HTML storage specification](https://html.spec.whatwg.org/multipage/webstorage.html#the-localstorage-attribute)); possible, not reproduced in a browser. Skip writes that make no advance; do not claim atomic cross-tab safety. |
| 7 | **Fixed** for revised vision | Ran: exactly the original 100 boards, within original size bands; 93 changed number. Independently implemented scoring and used both 400-order seed sets from `scripts/rate.ts:meanPoints`, plus 100 orders starting at seed 123456789 per board. Sorting-set means never fall within size; held-out set has 12 within-size falls, largest 2.28%; four of five size changes fall. Confirmed 42→43: 67.375→37.67. Extra 100-order sample has one 3.06% fall; possible sampling noise. Much sturdier measure, not proof of human difficulty. `src/boards/boards.test.ts` restores first-blocked-at-11 assertion; my default-order run confirms it. |
| 9 | **Fixed** | Read: `src/boards/boards.test.ts:solve` uses letters directly, independently of game solver, comparing actual positions. `scripts/rate.ts:crossOff` reports removed candidates. Ran independent enumeration: all 100 unique; across 90,000 sampled deduction runs plus default orders, no wrong placement, removal of a true gem or unfinished board. Repository callback test checks default order only. |
| 10 | **Fixed** | Read: `src/screen/gestures.ts:cancel` clears press and lastTap; specific regression test in `gestures.test.ts`. View calls cancellation on pointercancel/lostpointercapture. No new gesture fault found. |
| 11 | **Fixed** | Read/ran: `src/texts/en.ts`, `de.ts` now say exactly one, straight-line drag and off-solution penalty. Both languages rendered on live test page; German clear. Owner wording approval and narrow-phone check remain. |
| 12 | **Fixed** for identified test gap | Read: `browser-checks/privacy.check.ts` observes context requests including worker traffic, asserts worker requests were seen and permits only exact built URLs, favicon and GET. Covers wrong gem, win, next, language, sound, reload. No tracking found. Not proof of every path or WebKit traffic; retain static tests and page policy. |

## High findings without code fixes

- **#1: agree with all-or-nothing install; disagree with treating silent failure as fully closed.** Read: `offline.check.ts` removes an unused icon, waits for rejection, restores it and tests offline solve after another visit. Good regression check. `src/screen/install.ts:keepOffline` still swallows failure. Explain that offline needs a completed connected visit and verify retry on actual host/device before release. No new feature needed.
- **#4: disagree with downgrading the update race to low without testing it.** Read: `service-worker.ts:skipWaiting/activate/fetch` still switches controllers during an old page's module load and deletes old cache; fallback fetch is unhashed. Inferred: board modules can mix at startup, especially with renumbering. Fully loaded pages have no later imports; next clean load should recover. Ran: live `/test/commit.txt` returned the reviewed SHA, but page first showed old instructions, still did after one reload, updated after the second reload. Timing is not guaranteed; no mixed modules observed. Correct `STATUS.md`'s second-start claim. First root release should have no previous game worker, so do not require a general update redesign if the changed-code rehearsal succeeds.
- **#5: agree with owner decision.** Read: vision and README state Safari-tab limit. [WebKit's Home Screen exemption](https://webkit.org/tracking-prevention/) is specifically for the seven-day rule. Also disclose storage pressure/manual clearing can remove progress, preferences and offline files even in an installed app. No guaranteed local retention; no server or tracking warranted.

## New faults and limits

- **#2, read/inferred:** individual cache.put writes (unlike previous cache.addAll) may fail partway, leaving unused partial cache data. Worker does not activate on failure; successful retry overwrites files. Low risk; clean failed caches when practical. No observed corruption.
- **#7, read/ran:** retained `level:3` key preserves number, not board identity; test players can skip formerly later boards or replay solved ones. Root's key is separate and root has not released. Accept for test-only reorder; freeze release order.
- **#11, read:** PR #40 reports longer instructions need a small scroll. Penalty is important; check it is discoverable.
- Existing limits, not introduced: final-level restart resets progress; no keyboard/screen reader play (#15), next rather than replay (#6) are recorded owner choices reflected in `docs/ProjectVision.md`. First-drag sound and interruption recovery remain device checks.

## Verification limits

Ran independent board/rating calculations, simulated storage interleaving and live marker/page/language checks. GitHub reports successful `game`, `checks`, `merge-gate` push runs at pinned SHA; PR #41 reports 197 quick and 82 browser checks passed. I did not rerun npm/build/Playwright, inspect full CI logs, verify downloaded asset hashes, reproduce simultaneous writes/mixed modules on hardware, play through live levels, test sound/airplane/install/rollback, or verify factory totals. CANNOT TELL how late boards feel to a person.

## Can the project go on to issue #39?

**YES — start pre-release checks, not public deployment.** Before the game goes public:

1. Prevent unnecessary stale-tab writes (#3); verify ordinary two-tab play and rerun candidate checks if code changes.
2. Rehearse failed install/retry, changed-asset update with old page open, offline restart and rollback as in #39. Check actual build, distinct root/test caches, icons and levels; record both publish inputs. Fix any mixed-board/update recovery failure before publishing.
3. Owner tries 11, 25, 62 and 100 as specified, plus solves 1–5 and one Mac board on the final test candidate before approval. Check both languages, narrow screen, tap/drag/double-tap, mute/silent switch, music mixing, lock/app switch and aeroplane mode.
4. Update README (still says not online), storage caveat and STATUS; count factory step-ins, time and spend. Obtain explicit owner red-tier approval. Tag verified main commit; never move published tag. Check root `/commit.txt` and actual game on both devices before owner closes acceptance. No release merely to meet the date.
