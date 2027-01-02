# Part 2 — Technical review

**Read** = source; **Ran** = independent calculation/live observation; **Inferred** = consequence, not reproduced. No repository tests rerun.

## Weak spots

1. **Proof (read/ran).** `rules/solver.ts:findSolutions` exhausts one column per row, rejecting repeated columns/vaults and adjacent diagonals; n distinct vaults in n rows fills every vault. Independently enumerated column permutations with unique vault letters and adjacent-row column separation: 100/100 unique. `scripts/rate.ts`: singles force a gem; line containment forces the shared group's gem into the intersection; blockers eliminate candidates conflicting with every remaining candidate of another required group. Each preserves true solutions. Blocked is one-step contradiction, not committing a guess, but mentally expensive. Separate rating implementation checked first/last available deductions against independent solutions: zero false eliminations. `solver.test.ts` has exact zero/one/two fixtures; `board.test.ts` rejects malformed boards. Add independent deduction assertions: `boards.test.ts` shares generator code.
2. **Difficulty (ran/inferred).** Choosing last instead of first within each easiest available deduction kind changes 90/100 scores and drops 42 times; level 4→5 scores 11→8 instead of 14→17. Original order increases; 68 adjacent pairs tie on points. Size transition 10→11 scores 20→24 (alternative 14→48); level 100 needs 11 blocker steps in original order. Early levels avoid blockers; human approachability CANNOT TELL. Sample size transitions and late levels.
3. **Offline (read/inferred).** `service-worker.ts:install` uses all-or-nothing `addAll`; `install.ts:keepOffline` swallows registration failure. One missing asset leaves first visit online-only. Old worker survives failed update; successful `skipWaiting` switches controlled pages to new assets; `activate` deletes old cache. Stable URLs risk mixing revisions; `scripts/stamp.ts` hashes local files, doesn't verify downloads. Scope prefixes, storage keys and exact URLs separate root/test; parent passes unmatched test requests through. Manifest/icons depend on JS. `offline.check.ts` tests successful heading change, not failed downloads or incompatible assets. Second-start update isn't guaranteed.
4. **Sound (read/inferred).** `view.ts` capture pointerup/touchend unlock despite cancelled touch defaults; first-ever drag marks before release/unlock, losing ticks. `sound.ts:speaker` retries resume, replaces interrupted/closed contexts, drops stale sounds; hidden/pagehide close it. Tests record oscillator scheduling, simulate lifecycle and pre-wake mouse drags, not actual audio or interruptions. [Audio Session](https://www.w3.org/TR/audio-session/) describes ambient mixing; [Apple ambient](https://developer.apple.com/documentation/AVFAudio/AVAudioSession/Category-swift.struct/ambient) respects silent mode/locking. Actual Safari routing CANNOT TELL; silent-mode silence is desirable.
5. **Texts (read).** German natural overall; “genau ein Edelstein” for rows/columns clearer in both languages. Neither `texts/en.ts` nor `de.ts` explains off-solution penalties; drag instruction omits straight-line restriction. Switch label intentionally uses destination language. Text tests check keys/placeholders, not meaning/hardcoded text. Narrow-screen checks cover rules at 375px and width at 320px, not all feedback or enlarged text.
6. **Touch/access (read/ran).** `view.ts:drawBoard` borders/maps help without colour; live cells exposed as images, not actions. No keyboard or screen-reader play. At 320px, ~30px cells worsen double-tap ambiguity. `gestures.ts:cancel` retains previous tap, potentially placing after interruption. Touch drag browser-tested only in Chromium. Significant exclusion for a public game; agree limited scope explicitly.
7. **Storage (read/inferred).** `progress.ts`, `view.ts:make` save on win, not partial board (intended); stale tabs can overwrite higher progress. [WebKit tracking prevention](https://webkit.org/tracking-prevention/) explicitly exempts installed first-party Home Screen apps from seven-day deletion; Safari tabs risk deletion after seven Safari-use days without interaction. [Storage policy](https://webkit.org/blog/14403/updates-to-storage-policy/) allows pressure eviction. Clearing data resets level/preferences and offline assets. Consider local persistence request; disclose limits.

## Risks

| Risk | Severity | Evidence and player impact |
|---|---|---|
| Offline/update integrity | High | #3: can't start offline or mixed files |
| Lost progress | High | #7: solved levels lost |
| Difficulty cliffs | Medium | #2: stuck |
| Touch/audio | Medium | #4,6: accidental loss/silence |
| Access | Medium | #6: impossible input |
| Misleading rules | Medium | #5: unexplained penalty |
| Privacy coverage | Medium | Read: `no-tracking.test.ts` regex misses computed URLs, allows worker fetch; page CSP isn't worker policy. `page.check.ts` observes initial page requests only, excludes favicon. No tracking found, but tests could pass with computed worker requests or same-origin analytics. |

Packet corrections: replay is normally next-level progression; Home Screen exemption above; second-start update isn't certain. Reported CI passes and exact deployment hash CANNOT TELL.
