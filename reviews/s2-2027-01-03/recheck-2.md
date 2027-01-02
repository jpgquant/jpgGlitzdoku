# Re-check 2 — PR #43

**Reviewed:** main at `bfe0ddca4f99ae9819af52700158b34ad851b99d`, 3 January 2027 (Auckland).

**Gate: MET WITH FIXES.** Ready to start the release checks: YES. Ready to go public now: NO.

## Findings

### #3 — Saved progress: FIXED

Read: `src/screen/progress.ts:saveReached` now calls `saveLevel` only if the candidate level is strictly above `loadLevel`. `src/screen/view.ts:make` uses it after a win. The new `progress.test.ts` test checks which writes occur, not just the final value. This closes the specific hole in Re-check 1: a tab that reads level 20 and offers level 20 no longer writes 20 over another tab's new 21.

Ran: extracted the three pinned functions into an in-memory JavaScript check (removed TypeScript annotations only), with a store recording every write. Results below. No stale/equal write. This is not a real two-tab run.

Inferred: comparison and write are still separate operations. Two genuinely advancing writes could cross, particularly if storage has been cleared or a tab is further ahead than storage. This is not an atomic guarantee, but it is not the original stale-tab fault. The deliberate restart after level 100 is unaffected. No new fault found in normal play from this change.

### #4 — Offline update: PARTLY FIXED (High)

Read: `src/main.ts` loads the boards and shows the game before calling `keepOffline`. In `src/screen/install.ts`, `letTakeOver` signals both an already-waiting worker and a newly installed one. `src/service-worker.ts` no longer takes over immediately on install: its message handler counts game windows (including uncontrolled ones), with query/hash stripped, and calls `skipWaiting` only when the count is one. The SHA-256 install check from #2 remains. Cached file responses now have `cache-control: no-store`, avoiding an extra browser HTTP-cache copy without removing the offline Cache Storage copy.

Read: the three added scenarios per engine in `browser-checks/offline.check.ts` are well targeted: hold back the level index for 5 seconds while changing an export/import pair, try with one and two pages, verify the later starts have 25 squares; then replace a waiting update with a later one. Triage and PR #43 report that disabling individual protections makes WebKit fail, and that old-to-new and newer-to-newer updates worked, including with compressed responses. This is much stronger evidence than the earlier source-only decision. I agree the reproduced race is addressed.

Inferred, not reproduced: the new rule is a snapshot of the windows, not a guarantee that the page receiving files is the loaded page. PR #43 itself records that a second navigation still fetching its first response may not be counted. Also, the handler does not compare `event.source` with the sole matching window: if loaded A signals, then closes or navigates away before enumeration and B is loading, a count of one could refer to B. A file load can then cross activation, when the old cache is deleted. The next clean start should recover, but an empty board is still a possible first impression. The predicate check below confirms the logic gap, not browser timing. CANNOT TELL whether that interleaving occurs on the owner's iPhone. I would not claim that two versions can never mix, or lower this finding on source alone.

The deliberate waiting with two pages, and closing all pages once for a pre-#43 installed copy, are acceptable update delays, not lost progress. `STATUS.md` correctly stops promising the second start, but its milestone “an update no longer mixes two versions” is too absolute; qualify it to the reproduced slow-load case.

### README changes

- **FIXED — storage caveat.** `README.md`, Data, now says storage pressure or clearing website data can remove the level, preferences and offline copy, including Home Screen installs. It correctly does not present exemption from Safari's seven-day rule as permanent retention. Read, not tested on hardware.
- **PARTLY FIXED — offline prerequisite.** “Offline play needs one earlier visit that finished loading while online” is the right idea. Read: `keepOffline` registers asynchronously, after the board is shown, and swallows registration failure; a complete-looking board is not proof of a completed offline download. Clarify “a visit during which the offline copy finished downloading; if offline opening fails, visit again online and retry.” No new feature needed. The first paragraph still says the game is not online; #39 already requires changing this for release.

### Any new fault?

**No independently demonstrated new product fault.** The count-versus-sender gap above is a weakness in the new protection, not a separate reproduced regression; #4 remains partly fixed. The prescribed tests should not be taken as covering every simultaneous navigation. No other new fault found in the scoped diff. Read: the cache response wrapper retains status and headers, changing the cache-control header; the PR review reports compressed-file tests, which I did not repeat. I would keep the existing good hash-check and offline retry tests.

## Evidence and limits

**Read:** `triage.md`, review rules in `bundle.md`, `recheck-1.md`, PR #43 description, diff and comments, and issue #39. On the exact pinned main commit: `src/service-worker.ts`, `src/screen/install.ts`, `src/main.ts`, `src/screen/progress.ts`, `src/screen/progress.test.ts`, `src/screen/view.ts`, `scripts/stamp.ts`, `browser-checks/offline.check.ts`, `browser-checks/serve.ts`, `README.md`, `STATUS.md`, `docs/ProjectVision.md`, `scripts/publish-site.sh`, `web/index.html`, `src/no-tracking.test.ts`, `browser-checks/privacy.check.ts`, and `package.json`. PR #43's merge SHA matches the requested commit.

**Ran myself:** in-memory JavaScript, using the pinned `loadLevel`, `saveReached`, `saveLevel` bodies. Reproduction: store starts with string "7"; `getItem` returns it, `setItem` updates it and appends the value to a writes array; call `saveReached(store,"k",candidate,100)` sequentially. Reset value and writes for the last two rows.

```
candidate   stored after   writes so far
3           7              []
7           7              []
8           8              ["8"]
7           8              ["8"]
9           9              ["8","9"]
20 (at 21)  21             []
2 (invalid) 2              ["2"]
```

Modelled the worker's one-page predicate in JavaScript with the /test/ and /test/index.html URLs, stripping query/hash. Given signal from A, inputs and results:

```
windows returned by matchAll                         skipWaiting?
A (loaded)                                           true
A (loaded), B (/test/?level=2)                        false
B (loading; A absent)                                true
A (B's pending navigation not enumerated)             true
A, C (public root, not a /test/ game URL)              true
```

This models the decision, not a live service worker or actual `matchAll` timing.

**Ran live:** opened `/test/commit.txt` in the in-app browser; it returned the exact pinned SHA. Opened `/test/`: heading Glitzdoku, Level 1 of 100, 3 hearts, 25 board cells, rules present. No empty board in this ordinary opening. The marker identifies the deployed commit, not proof that every loaded asset came from it.

**Other people's runs:** GitHub's push runs for the SHA report success: [merge-gate](https://github.com/jpgquant/jpgGlitzdoku/actions/runs/53314381259), [checks](https://github.com/jpgquant/jpgGlitzdoku/actions/runs/53314381227), [game](https://github.com/jpgquant/jpgGlitzdoku/actions/runs/53314381266). PR #43 reports 198 quick tests and 88 browser checks passing; reviewer reports 17 offline/privacy checks passing plus deliberate breaks and compressed-file tests. I did not run those commands or inspect the full runner logs.

**Could not check:** real iPhone/Mac, live old-to-new service-worker takeover, controlled competing navigations or two-tab wins, offline installation failure/retry, hashes of served assets, compressed responses, storage eviction, airplane mode or rollback. CANNOT TELL whether the remaining update window produces an empty/mixed board on a real device. This is a narrow re-check, not a rerun of the whole review.

## Can the project go on to the release steps in issue #39?

**YES — begin the pre-release work, not publication.** The known reproducible #4 failure is addressed and the first root release has no previous game copy; do not require a general update redesign just to begin #39. Before the game goes public:

1. Rehearse a failed first offline download and retry, and the actual changed-asset update on the test site and an iPhone. Test pre-#43 installed copy → current (fully close once), then current → a later build. Try a slow start and another page opening/closing at takeover as well as the usual update; verify complete boards, retained progress and offline reopening. If mixed or empty boards occur, fix before release (a simpler fallback is to let updates wait naturally until all old pages close). Rerun candidate checks for any code change.
2. Complete #39's final-device play checks: levels 1–5, 11, 25, 62 and 100, a Mac board, both languages, narrow display, tap/drag/double-tap, sound with silent switch/music/lock, and airplane mode. Owner approves German. Freeze level order.
3. Rehearse rollback to the holding page and record both publish inputs; installed copies may not roll back. Clarify README offline wording and replace its not-online claim appropriately; qualify STATUS's update claim. Count factory step-ins, time and extra spend.
4. Obtain the owner's explicit release yes after the checks pass. Do not move a published tag or release merely to meet a date. At publication verify root `/commit.txt`, game on iPhone and Mac, and acceptance as #39 specifies.
