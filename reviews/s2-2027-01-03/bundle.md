# Independent review: Glitzdoku, stages S1 and S2, before version 1

## The packet

- **What it is:** a gem logic puzzle for the browser. It installs on a phone, works offline and is in English and German. One gem per coloured vault, one per row, one per column, and no two gems touch.
- **Stages reviewed:** S1 (one playable board) and S2 (release). Gate issue: [#26](https://github.com/jpgquant/jpgGlitzdoku/issues/26). This is the only outside review; S1 was not reviewed on its own.
- **Reviewed commit:** `8d3fcac94df33592729759222886b9d2d09a375b` on `main`.
- **Test version:** https://glitzdoku.jpgaifactory.com/test/ runs that commit (https://glitzdoku.jpgaifactory.com/test/commit.txt names it). `/test/?level=85` opens any level from 1 to 100. The main address still shows a holding page.
- **Done when (roadmap):** "every success line in the vision is true and Juan has closed the acceptance issue." The release and that issue come after this review, so the question here is: is the game ready to be released as version 1?
- **Out of scope for version 1:** new features, including a hint button, music, scores, timers, more levels. Name them under "later" at most.

### What the builder claims (check, do not trust)

| Step | Claim | PR |
|---|---|---|
| S1.1 | Rules and board are separate from the screen; each board has exactly one solution | #10 |
| S1.2 | The screen: marking, placing gems, hearts, win and lose, English and German | #12 |
| S1.3 | Installs on the Home Screen and plays offline | #14 |
| S1.4 | A test version is online at `/test/` | #16 |
| S1.6, S1.7 | Levels in order, the level reached is kept, no way to skip or go back | #20, #22 |
| S1.8 | A right gem crosses off its row, column and touching squares, but not the rest of its vault (the owner's choice) | #25 |
| S2.1 | A label counts the vaults with a gem; browser checks run in Chromium and WebKit | #28 |
| S2.5 | 100 levels from 5 x 5 to 10 x 10; each has one solution, needs no guessing and measures harder than the one before | #31 |
| S2.6 | Short sounds made in code, with an off button | #34, #35 |

At the reviewed commit `npm test` reports 192 tests, 192 pass. The pull request checks (tests, build, Chromium and WebKit browser checks) passed before merge.

### What you cannot see

CI logs, the builder's chats, and the owner's iPhone and Mac. The owner installed the test version on an iPhone, opened it full screen and in aeroplane mode, and used it on a Mac, before the 100 levels and the sound were added. After sound was added the owner tried it and said "looks good", without saying which checks were run. So on a real iPhone these are **not** confirmed: sound with the silent switch on, sound while music plays, sound after locking the phone or switching apps. Nobody has played most of the 100 levels. The German wording has not been approved yet.

### Why you are asked

The builder and the reviewer of the pull requests are two models of the same AI family, so they may miss the same things. Codex also checked each pull request. Please attack these weak spots first.

1. **The one-solution and no-guessing proof.** `findSolutions` (`src/rules/solver.ts`) both proves the boards and gives the game its answer key. "Needs no guessing" means `rate()` in `scripts/rate.ts` can finish the board; the generator uses the same function, so the test is partly circular. Can any step in `rate()` cross off a square that the solution needs? Is the "blocked" step (a gem here would leave some vault, row or column with no square) fair logic for a person, or a guess in disguise? Do the tests catch a wrong board?
2. **The difficulty order.** The measure is points per step kind, then "tightness". Does it depend on the order in which `rate()` happens to try things? Will neighbouring levels feel the same? Are there jumps or drops, for example where the board size changes? Levels 1 to 10 never need the hardest step; is the start gentle enough and the end reachable by a person?
3. **Offline play and updates of an installed copy** (`src/service-worker.ts`, `scripts/stamp.ts`, `scripts/publish-site.sh`). A new version shows on the second start. Check: a half-finished install, an old open page after a new worker takes over, `/test/` sitting inside the released game's scope on one address, storage or cache mix-ups between the two, and the manifest and icons being added by script. The first visit keeps 127 addresses (about 150 KB before compression) with `cache.addAll`, so one failed download means no offline copy. The comment at the top of `publish.yml` ("Juan says yes before every run") is known to be out of date for `/test/`: `AGENTS.md` is right.
4. **Sound on iPhone** (`src/screen/sound.ts`, `src/screen/view.ts`). The board cancels `touchstart` and `touchend` to stop Safari's zoom. Can sound still be unlocked and recovered? What happens after a call, a lock, or a switch of apps? What does `audioSession = "ambient"` really promise?
5. **The English and German texts** (`src/texts/`). Is the German natural and correct, and does it fit a narrow phone? Do the rules in both languages say exactly what the code does? Is anything shown or read aloud that is in one language only?
6. **Touch and access.** A 10 x 10 board leaves about 36 points per square on an iPhone. Squares are plain elements with `role="img"`, so the game cannot be played with a keyboard or a screen reader. Say how much this matters for a free public puzzle.
7. **Stored data that Safari deletes.** The level reached, the language, the sound choice and the offline copy live in browser storage. Safari can delete what a site stored after seven days of Safari use without a visit to that site; a Home Screen app counts its own days. The vision promises that the game remembers the level reached. Nothing here tests or handles this. Say what really happens on current iPhones, for the browser tab and for the installed app, and whether it matters for the release.

### Rules that live outside the repository

- Reports to the owner use plain, simple English.
- The game never tracks players and never sends or loads data from another site.
- Nothing is named or copied from another game. Do not name other games in your answers.
- The repository is public, so your answers are public too: no personal details.

## Your role and the rules for every part

You are an independent senior reviewer of web games and their tests. You were not involved. Another AI built this; check its claims against the files below.

Questions the whole review answers:

1. Is version 1 ready to release?
2. What is wrong, risky or unproven, and what must be fixed before the release?
3. What is missing or mis-ordered in the release steps and after?

Rules: be critical and specific. Cite file paths (and the function or line). Keep facts (what a file shows) apart from inference (what you conclude). Write CANNOT TELL rather than guess. Say for each finding whether you ran it, read it or inferred it. Open the test address only if you can; otherwise say you could not. Do not propose new tools or process unless a real risk needs it. Do not propose new features for version 1. Use plain English.

Answer in four parts. Each part is its own file in `reviews/s2-2027-01-03/` on the branch `claude/project-thread-2wgsbb`, one commit each, message `review: ChatGPT answers part N`. Go on to the next part without waiting. If you cannot commit, give each part in the chat instead.

### Part 1 (under 600 words), file `answers-part1.md`

- The last `===== FILE:` header you read (so we know you got the whole bundle).
- A 2-line verdict: gate MET / MET WITH FIXES / NOT MET, and ready to release YES / YES WITH CHANGES / NO.
- A table with one row per success line in `docs/ProjectVision.md`, including the factory test lines: line, result (MET / NOT MET / NEEDS THE RELEASE OR THE OWNER'S DEVICE / CANNOT TELL), evidence.

Commit it as `answers-part1.md`, then go on to part 2.

### Part 2 (under 700 words), file `answers-part2.md`

- Soundness of what was built, going through weak spots 1 to 7 above, with named files.
- Also check: game rules and gestures (tap, drag, double tap), saved progress, the "no tracking" promise and its test, and whether any test would still pass if the thing it checks were broken.
- Top risks, at most 7: risk, severity (high / medium / low), evidence, what breaks for the player.
- Errors in this packet's claims.

Commit it, then go on to part 3.

### Part 3 (under 600 words), file `answers-part3.md`

- The next steps are S2.3 (GitHub release and version 1 online), S2.4 (the owner solves levels 1 to 5 on the iPhone and one level on the Mac, one device in German, then accepts) and S3 (grow or finish, 14 days later).
- What is missing, unnecessary or in the wrong order?
- Which steps cannot be undone or are risky, and what should be designed first (for example: going live on the main address, rolling back, an installed copy updating)?
- A done-when for the release that you would accept.

Commit it, then go on to part 4.

### Part 4 (under 500 words), file `answers-part4.md`

- Final verdict.
- Recommendations, at most 8: change, why, effort S/M/L, tier (green: ordinary fix; amber: needs a plan first; red: goes online, costs money or weakens a safety rule), before the release or later.
- What you could not check.

Write only the four answer files in this folder, on this branch. Never touch another file, branch or pull request. If you stop early, the user will type: continue. Then carry on from the next part without repeating anything.

---

# Review bundle (snapshot 2027-01-02)

Snapshot: glitzdoku @ `8d3fcac`.

Each file starts with a line '===== FILE: <repo>/<path> ====='.

## File tree: glitzdoku

```
.claude/settings.json
.github/CODEOWNERS
.github/ISSUE_TEMPLATE/config.yml
.github/ISSUE_TEMPLATE/release-acceptance.yml
.github/ISSUE_TEMPLATE/request.yml
.github/ISSUE_TEMPLATE/task.yml
.github/pull_request_template.md
.github/workflows/board.yml
.github/workflows/checks.yml
.github/workflows/game.yml
.github/workflows/merge-gate.yml
.github/workflows/publish.yml
.gitignore
AGENTS.md
CLAUDE.md
README.md
STATUS.md
browser-checks/offline.check.ts
browser-checks/page.check.ts
browser-checks/play.check.ts
browser-checks/serve.ts
browser-checks/sound.check.ts
docs/ClaudeInstructions.md
docs/FactoryRules.md
docs/Handover.md
docs/ProjectVision.md
docs/Roadmap.md
docs/profile.yaml
docs/screens/s1-2.png
docs/screens/s1-levels.png
docs/screens/s1-rules.png
docs/screens/s2-1.png
docs/screens/s2-5-level-1.png
docs/screens/s2-5-level-100.png
docs/screens/s2-6.png
package-lock.json
package.json
reviews/README.md
scripts/build.mjs
scripts/make-levels.ts
scripts/publish-site.sh
scripts/rate.ts
scripts/stamp.ts
skills/README.md
skills/THIRD_PARTY.md
skills/browser-game-testing.md
skills/ci-on-a-budget.md
skills/diagrams.md
skills/metrics-block.md
skills/plan-request.md
skills/project-reviewer.md
skills/research-article.md
skills/stage-review.md
skills/systematic-debugging.md
skills/test-driven-development.md
skills/verification-before-completion.md
src/boards/boards.test.ts
src/boards/level-001.ts
src/boards/level-002.ts
src/boards/level-003.ts
src/boards/level-004.ts
src/boards/level-005.ts
src/boards/level-006.ts
src/boards/level-007.ts
src/boards/level-008.ts
src/boards/level-009.ts
src/boards/level-010.ts
src/boards/level-011.ts
src/boards/level-012.ts
src/boards/level-013.ts
src/boards/level-014.ts
src/boards/level-015.ts
src/boards/level-016.ts
src/boards/level-017.ts
src/boards/level-018.ts
src/boards/level-019.ts
src/boards/level-020.ts
src/boards/level-021.ts
src/boards/level-022.ts
src/boards/level-023.ts
src/boards/level-024.ts
src/boards/level-025.ts
src/boards/level-026.ts
src/boards/level-027.ts
src/boards/level-028.ts
src/boards/level-029.ts
src/boards/level-030.ts
src/boards/level-031.ts
src/boards/level-032.ts
src/boards/level-033.ts
src/boards/level-034.ts
src/boards/level-035.ts
src/boards/level-036.ts
src/boards/level-037.ts
src/boards/level-038.ts
src/boards/level-039.ts
src/boards/level-040.ts
src/boards/level-041.ts
src/boards/level-042.ts
src/boards/level-043.ts
src/boards/level-044.ts
src/boards/level-045.ts
src/boards/level-046.ts
src/boards/level-047.ts
src/boards/level-048.ts
src/boards/level-049.ts
src/boards/level-050.ts
src/boards/level-051.ts
src/boards/level-052.ts
src/boards/level-053.ts
src/boards/level-054.ts
src/boards/level-055.ts
src/boards/level-056.ts
src/boards/level-057.ts
src/boards/level-058.ts
src/boards/level-059.ts
src/boards/level-060.ts
src/boards/level-061.ts
src/boards/level-062.ts
src/boards/level-063.ts
src/boards/level-064.ts
src/boards/level-065.ts
src/boards/level-066.ts
src/boards/level-067.ts
src/boards/level-068.ts
src/boards/level-069.ts
src/boards/level-070.ts
src/boards/level-071.ts
src/boards/level-072.ts
src/boards/level-073.ts
src/boards/level-074.ts
src/boards/level-075.ts
src/boards/level-076.ts
src/boards/level-077.ts
src/boards/level-078.ts
src/boards/level-079.ts
src/boards/level-080.ts
src/boards/level-081.ts
src/boards/level-082.ts
src/boards/level-083.ts
src/boards/level-084.ts
src/boards/level-085.ts
src/boards/level-086.ts
src/boards/level-087.ts
src/boards/level-088.ts
src/boards/level-089.ts
src/boards/level-090.ts
src/boards/level-091.ts
src/boards/level-092.ts
src/boards/level-093.ts
src/boards/level-094.ts
src/boards/level-095.ts
src/boards/level-096.ts
src/boards/level-097.ts
src/boards/level-098.ts
src/boards/level-099.ts
src/boards/level-100.ts
src/boards/levels.ts
src/main.ts
src/no-tracking.test.ts
src/rules/board.test.ts
src/rules/board.ts
src/rules/boards.fixtures.ts
src/rules/game.test.ts
src/rules/game.ts
src/rules/purity.test.ts
src/rules/solver.test.ts
src/rules/solver.ts
src/screen/folder.ts
src/screen/gestures.test.ts
src/screen/gestures.ts
src/screen/install.test.ts
src/screen/install.ts
src/screen/language.test.ts
src/screen/language.ts
src/screen/progress.test.ts
src/screen/progress.ts
src/screen/sound.test.ts
src/screen/sound.ts
src/screen/view.ts
src/service-worker.ts
src/texts/de.ts
src/texts/en.ts
src/texts/texts.test.ts
tools/check_repo.py
tools/githooks/pre-commit
tools/githooks/pre_commit.py
tools/githooks/turn_on.py
tools/merge_check.py
tools/metrics.py
tools/review_bundle.py
tsconfig.build.json
tsconfig.json
web-holding/index.html
web/icons/icon-180.png
web/icons/icon-192.png
web/icons/icon-512.png
web/icons/icon-test-180.png
web/icons/icon-test-192.png
web/icons/icon-test-512.png
web/icons/icon-test.svg
web/icons/icon.svg
web/index.html
web/manifest-test.webmanifest
web/manifest.webmanifest
web/style.css
```

===== FILE: glitzdoku/docs/ProjectVision.md =====

# Glitzdoku vision

One page, plain words. Juan approved it on 1 Jan 2027. Change it only with his approval, and date each change.

Changed 2 Jan 2027 (Juan): [#19](https://github.com/jpgquant/jpgGlitzdoku/issues/19), [#30](https://github.com/jpgquant/jpgGlitzdoku/issues/30) levels; [#21](https://github.com/jpgquant/jpgGlitzdoku/issues/21) harder start, no way back; [#23](https://github.com/jpgquant/jpgGlitzdoku/issues/23) crossing off; [#33](https://github.com/jpgquant/jpgGlitzdoku/issues/33) sound.

## Problem

Juan wants his own version of a kind of logic puzzle he enjoys: on his own website, free, with no ads and no account. He also wants another small product to practise the factory on. It does not fill a gap in the market, and he chose it knowing that.

## Audience

Juan, on his iPhone and his Mac, for a few minutes at a time. Anyone with the link can play. It is not advertised.

## The game

The board is a square grid split into coloured vaults. The player places exactly one gem in each vault. No two gems may share a row or a column, or touch, even diagonally. A wrong gem costs one of three hearts.

- **Marking:** tap a square to mark it as empty, or drag across a row or column to mark many at once. Double-tap places a gem. A right gem crosses off its row, column and neighbours only.
- **Wrong gem:** any gem that is not part of the one solution counts as wrong, even if it breaks no visible rule yet. The square flashes, a heart goes, and the square stays marked.
- **Always visible:** the three rules, the hearts, and a row showing which vaults already have their gem.
- **Feedback:** a short animation when a gem is right. Sounds, with an off button.
- **Languages:** English and German. The game starts in the device's language, or English if that is neither, and a button switches between the two.
- **Look:** dark background, gems in bordered vaults (chosen by Juan, 1 Jan 2027).

The rules belong to a long-known family of puzzles. The name, artwork, boards, wording and code are all our own.

## Success

Version 1 is done when every box is ticked. Each one can be checked on release day.

- [ ] The game opens at its web address on Juan's iPhone and Mac, with no sign-in, no ads and no tracking.
- [ ] It installs on the iPhone Home Screen and opens full screen from its own icon.
- [ ] After the first visit, it opens and can be solved with the iPhone in aeroplane mode.
- [ ] It has 100 levels, 5x5 to 10x10, same for all. Tests prove each has one solution, needs no guessing and measures harder than the last.
- [ ] The game remembers the level reached, only on the device.
- [ ] Each board is stored as data, separate from the game. A test loads a second board of a different size without any change to the game's code.
- [ ] Tests cover every rule: row, column, vault and touching, including diagonally.
- [ ] The player can mark one square with a tap or several with one drag, and can tell vaults apart without relying on colour.
- [ ] A wrong gem costs one heart and leaves the square marked. Losing the third ends the game and offers a restart.
- [ ] Placing the last gem shows a win message and offers a replay.
- [ ] All text exists in English and German, the button switches between them, and the choice is kept after a reload. A test fails if any text is missing in either language.
- [ ] Juan solves levels 1 to 5 on his iPhone and one level on his Mac, one device in English and one in German, and accepts the wording of both.

### The factory test (D-026)

1. A GitHub release exists, and Juan closes its `Release acceptance` issue himself.
2. 7 calendar days or fewer (Auckland dates) from the S1 issue opening to that release. Days away count.
3. Juan steps in at most twice, and never to fix something the factory got wrong. Each step-in gets a `Step-in:` issue (D-035).
4. Time and extra spend are recorded. The target for extra spend is $0.

## Out of scope for version 1

- More than 100 levels, daily puzzles, a board maker, scores, hints, helper buttons, timers and music.
- Leaderboards, accounts, a saved half-finished board, or any data about players.
- App Store or Google Play versions, and testing on Android.
- Ads, payments and promotion.
- Changes to other pages of Juan's website.
- Languages other than English and German.

## Accepted limits

- A fixed level is solved once. Version 1 tests the factory and the phone install; S3 decides whether more boards follow.
- Claude writes the German and Juan approves the wording.

===== FILE: glitzdoku/docs/Roadmap.md =====

# Glitzdoku roadmap

The whole plan on one page. Approved by Juan on 1 Jan 2027. Updated 2 Jan 2027; update it whenever a stage moves.

## The goal in two lines

One playable gem puzzle that installs on a phone ([vision](ProjectVision.md)). The rules come first, then the screen, then offline play, then the release, within 7 days of the S1 issue opening.

## Naming (D-008)

Steps `S1.1`, one level only; numbers fixed once started. Status: ✅ done · 🔵 now · ⏭️ next · ⏳ later · ⛔ blocked; a done step is **verified** (PR, test report or Juan's result) or **unverified**. Titles start with the label; one issue per step, `Closes #n` (D-016).

## At a glance

```mermaid
flowchart LR
    S0("<b>Setup</b><br/>✅ done · before day 1") --> S1("<b>S1 One playable board</b><br/>✅ done · day 1") --> S2("<b>S2 Release</b><br/>🔵 now · by day 7<br/>ChatGPT review") --> S3("<b>S3 Grow or finish</b><br/>⏳ later · 14 days after release")
    class S0,S1,S2 core
    class S3 planned
    classDef core fill:#E8EDFC,stroke:#2F5BD8,stroke-width:2px,color:#1F2328
    classDef planned fill:#FBF3EC,stroke:#D9822B,stroke-width:2px,stroke-dasharray:6 4,color:#1F2328
```

*Drawn from the roadmap Juan approved on 1 Jan 2027.*

| Stage | Name | Status | Days | Tier | Issue |
|---|---|---|---|---|---|
| S1 | One playable board | ✅ done | 1 to 4 | green; start and going online red | [#8](https://github.com/jpgquant/jpgGlitzdoku/issues/8), opened 2 Jan 2027 |
| S2 | Release | 🔵 now | 5 to 7 | red (release) | [#26](https://github.com/jpgquant/jpgGlitzdoku/issues/26), opened 2 Jan 2027 |
| S3 | Grow or finish | ⏳ later | 14 days after release | Juan's decision | none yet |

**Clock:** the 7 days start when the S1 issue opens, after setup is finished and only when Juan says go. Days away count.

**Gate reviews (D-010):** one ChatGPT review, in S2, covers both stages. The S1 review is waived (Juan, 1 Jan 2027).

## Stage by stage

### S1 One playable board ✅

Done when: Juan has tried a test version on his iPhone and Mac and accepts it on a card.

| Step | What | Status | Who |
|---|---|---|---|
| S1.1 | The rules, the board and the proof that it has one solution, all tested without a screen | ✅ verified ([#10](https://github.com/jpgquant/jpgGlitzdoku/pull/10)) | Claude |
| S1.2 | The screen: coloured vaults, marking, placing gems, hearts, win and lose, all in both languages | ✅ verified ([#12](https://github.com/jpgquant/jpgGlitzdoku/pull/12)) | Claude |
| S1.3 | Home Screen install and offline play | ✅ verified ([#14](https://github.com/jpgquant/jpgGlitzdoku/pull/14)) | Claude |
| S1.4 | Put a test version online at `/test` | ✅ verified ([#16](https://github.com/jpgquant/jpgGlitzdoku/pull/16)) | Claude, covered by Juan's go |
| S1.6 | Ten levels, easy to hard, and the level reached is remembered ([#19](https://github.com/jpgquant/jpgGlitzdoku/issues/19)). Runs before S1.5 | ✅ verified ([#20](https://github.com/jpgquant/jpgGlitzdoku/pull/20)) | Claude |
| S1.7 | Harder start and no level arrows, after Juan's first try ([#21](https://github.com/jpgquant/jpgGlitzdoku/issues/21)). Runs before S1.5 ends | ✅ verified (Juan's try) | Claude |
| S1.8 | A right gem crosses off its row, column and touching squares, as Juan asked ([#23](https://github.com/jpgquant/jpgGlitzdoku/issues/23)). Runs before S1.5 ends | ✅ verified (Juan's try) | Claude |
| S1.5 | Try it on both devices and accept S1 | ✅ verified (Juan's card, 2 Jan) | Juan, about 10 minutes |

### S2 Release 🔵

Done when: every success line in the [vision](ProjectVision.md) is true and Juan has closed the acceptance issue.

| Step | What | Status | Who |
|---|---|---|---|
| S2.1 | Fixes from Juan's test, and automatic checks in Safari's and Chrome's engines ([#27](https://github.com/jpgquant/jpgGlitzdoku/issues/27)) | ✅ verified (tests in its PR) | Claude |
| S2.5 | 100 levels, 5 x 5 to 10 x 10, each a bit harder, made at random once and the same for every player, as Juan asked. Runs before S2.2 ([#30](https://github.com/jpgquant/jpgGlitzdoku/issues/30)) | ✅ verified (tests in [#31](https://github.com/jpgquant/jpgGlitzdoku/pull/31)) | Claude |
| S2.6 | Sound, as Juan asked. Runs before S2.2 ([#33](https://github.com/jpgquant/jpgGlitzdoku/issues/33)) | ✅ verified (tests in [#34](https://github.com/jpgquant/jpgGlitzdoku/pull/34)) | Claude |
| S2.2 | Independent ChatGPT review, and fixes for what it finds (`skills/stage-review.md`) | ⏳ | Juan pastes one prompt, Claude fixes |
| S2.3 | GitHub release and version 1 online | ⏳ | Claude, red: Juan approves |
| S2.4 | Solve levels 1 to 5 on the iPhone and one level on the Mac, and close the acceptance issue | ⏳ | Juan, about 20 minutes |

### S3 Grow or finish ⏳

Juan answers one question: would he play a new board this week? If yes, the next stage is planned, most likely a new board every day. If no, the game stays online as it is and the project closes.

## Later, not in version 1

Daily puzzles, hints and leaderboards. Leaderboards are the biggest step, because they need a server and store player names and times.

===== FILE: glitzdoku/AGENTS.md =====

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

===== FILE: glitzdoku/STATUS.md =====

# STATUS

Updated 2027-01-03 by the builder. Every stage in order: [docs/Roadmap.md](docs/Roadmap.md).

## Overall status

On track: Juan accepted S1 on 2 Jan and started S2, the release. The small fixes from the test are done ([#27](https://github.com/jpgquant/jpgGlitzdoku/issues/27)); the 100 levels are made; sound is made; the outside review is next.

## Phase

S2 Release ([#26](https://github.com/jpgquant/jpgGlitzdoku/issues/26)). S1 is done and accepted ([#8](https://github.com/jpgquant/jpgGlitzdoku/issues/8)). S2.1, the fixes from Juan's test, is done. S2.5, 100 levels, is done. S2.6, sound, is done ([#33](https://github.com/jpgquant/jpgGlitzdoku/issues/33)).

## Priorities

- S2.2, the ChatGPT review and fixes for what it finds.

## Milestones

- 1 Jan: vision, roadmap, name and setup plan approved (Juan).
- 1 Jan: repository public, settings locked, holding page published.
- 1 Jan: HTTPS on; [the address](https://glitzdoku.jpgaifactory.com) opens the holding page.
- 2 Jan: first project with a reviewer that approves for Juan (factory decision D-065).
- 2 Jan: S1 issue opened; the 7 days started.
- 2 Jan: rules, first board and one-solution proof (S1.1).
- 2 Jan: the screen, in English and German (S1.2).
- 2 Jan: Home Screen install and offline play (S1.3).
- 2 Jan: test version online at `/test` (S1.4); the main address keeps the holding page.
- 2 Jan: a picture for each of the three rules, asked for by Juan on first look.
- 2 Jan: ten levels, easy to hard, and the level reached is remembered (S1.6).
- 2 Jan: harder levels, no level arrows, no double-tap zoom on the board (S1.7).
- 2 Jan: a right gem crosses off its row, column and touching squares (S1.8).
- 2 Jan: Juan accepted S1 after trying it on iPhone and Mac, and started S2.
- 2 Jan: a label says how many vaults hold a gem (S2.1).
- 2 Jan: Juan added 100 levels and sound to S2, before the ChatGPT review.
- 2 Jan: 100 levels from 5 x 5 to 10 x 10, each harder than the last by a computer measure (S2.5).
- 2 Jan: short sounds, with a button to turn them off (S2.6).
- 3 Jan: a tick for each new X, by tap or drag, as Juan asked (S2.6).
- S2 release: 8 Jan (day 7) at the latest.

## Blockers

None.

## Risks

- The cloud is not an iPhone: sound, Home Screen install, offline play and the block on double-tap zoom are proven only on Juan's devices. He tried the test version in S1 and named no faults.
- An installed app shows a new version only on the second start after it is published.
- Tests prove each level can be solved without guessing and measures harder than the one before; how hard they feel is known when Juan plays them.
- A 10 x 10 board leaves about 36 points per square on an iPhone. Juan reported no mistaps in S1, so version 1 keeps them.
- 100 levels and sound leave less spare time before 8 Jan. Many neighbouring levels have the same score and differ only by a fine measure, so they may feel the same.
- Coder and reviewer are both Claude and can miss the same mistake. Codex checks every pull request, and ChatGPT reviews the game before the release.

## Decisions needing Juan

- Later: paste one prompt into ChatGPT for the review (S2.2), then yes to the release.

## Next action

Start S2.2, the ChatGPT review, in a new thread.

===== FILE: glitzdoku/src/rules/board.test.ts =====

import assert from "node:assert/strict";
import { test } from "node:test";
import { parseBoard } from "./board.ts";

test("a board is read row by row, and equal letters share a vault", () => {
  assert.deepEqual(parseBoard({ vaults: ["XY", "XY"] }), { size: 2, vaultOf: [0, 1, 0, 1] });
});

test("a board that is not square is refused", () => {
  assert.throws(() => parseBoard({ vaults: ["AB", "A"] }), /square/);
  assert.throws(() => parseBoard({ vaults: ["ABC", "ABC"] }), /square/);
  assert.throws(() => parseBoard({ vaults: [] }), /square/);
});

test("a board needs as many vaults as it has rows", () => {
  assert.throws(() => parseBoard({ vaults: ["AA", "AA"] }), /vaults/);
  assert.throws(() => parseBoard({ vaults: ["AB", "CA"] }), /vaults/);
});

test("a vault in two separate pieces is refused, and a corner does not join them", () => {
  assert.throws(() => parseBoard({ vaults: ["AB", "BA"] }), /one piece/);
});

===== FILE: glitzdoku/src/rules/board.ts =====

// One text row per board row, one letter per square: squares with the same letter form one vault.
export type BoardData = { vaults: readonly string[] };

// Squares are numbered row by row from 0. Vaults are numbered in the order their letters first appear.
export type Board = { size: number; vaultOf: readonly number[] };

export function parseBoard(data: BoardData): Board {
  const size = data.vaults.length;
  if (size === 0 || data.vaults.some((row) => row.length !== size)) throw new Error("the board is not square");
  const letters = data.vaults.join("");
  const names = [...new Set(letters)];
  if (names.length !== size) throw new Error(`a board of size ${size} needs ${size} vaults, not ${names.length}`);
  const vaultOf = [...letters].map((letter) => names.indexOf(letter));
  names.forEach((name, vault) => {
    if (!isOnePiece(size, vaultOf, vault)) throw new Error(`vault ${name} is not in one piece`);
  });
  return { size, vaultOf };
}

function isOnePiece(size: number, vaultOf: readonly number[], vault: number): boolean {
  const reached = new Set([vaultOf.indexOf(vault)]);
  for (const square of reached) {
    const column = square % size;
    const sides = [square - size, square + size, column > 0 ? square - 1 : -1, column < size - 1 ? square + 1 : -1];
    for (const side of sides) if (vaultOf[side] === vault) reached.add(side);
  }
  return reached.size === vaultOf.filter((other) => other === vault).length;
}

===== FILE: glitzdoku/src/rules/boards.fixtures.ts =====

import type { BoardData } from "./board.ts";

// Small boards with a known number of solutions.
export const ONE_SOLUTION: BoardData = { vaults: ["AAAB", "ACBB", "CCDB", "CDDD"] };
export const TWO_SOLUTIONS: BoardData = { vaults: ["AAAA", "BBBB", "CCCC", "DDDD"] };
export const NO_SOLUTION: BoardData = { vaults: ["AAA", "BBB", "CCC"] };

// The first board made, which a person found far too hard to start on. Level ratings are measured against it.
export const FIRST_BOARD: BoardData = {
  vaults: [
    "AAAAAAAACC",
    "ABAAAAAACC",
    "ABAAAAACCC",
    "BBDDAACCCC",
    "EDDDDACCCC",
    "EEHDFAFCCC",
    "IEHHFFFFCG",
    "IEHHHFFFJG",
    "IIIHHHFFJG",
    "IIHHHHHFJG",
  ],
};

===== FILE: glitzdoku/src/rules/game.test.ts =====

import assert from "node:assert/strict";
import { test } from "node:test";
import { parseBoard } from "./board.ts";
import { FIRST_BOARD, NO_SOLUTION, ONE_SOLUTION, TWO_SOLUTIONS } from "./boards.fixtures.ts";
import { newGame, play, vaultsWithGem, type Game, type Move } from "./game.ts";

const board = parseBoard(ONE_SOLUTION);
const RIGHT = [1, 7, 8, 14] as const;
const place = (square: number): Move => ({ type: "place", square });
const tap = (square: number): Move => ({ type: "tap", square });
const after = (...moves: Move[]): Game => moves.reduce(play, newGame(board));

test("a new game is empty, with three hearts", () => {
  const game = newGame(board);
  assert.deepEqual(game.squares, Array(16).fill("empty"));
  assert.equal(game.hearts, 3);
  assert.equal(game.status, "playing");
});

test("a board without exactly one solution cannot be played", () => {
  assert.throws(() => newGame(parseBoard(TWO_SOLUTIONS)), /exactly one solution/);
  assert.throws(() => newGame(parseBoard(NO_SOLUTION)), /exactly one solution/);
});

test("a tap marks a square and a second tap clears it", () => {
  assert.equal(after(tap(0)).squares[0], "marked");
  assert.equal(after(tap(0), tap(0)).squares[0], "empty");
});

test("a drag marks every square it crosses and never clears one", () => {
  const game = after(tap(0), place(1), { type: "drag", squares: [0, 1, 2, 3] });
  assert.deepEqual(game.squares.slice(0, 4), ["marked", "gem", "marked", "marked"]);
  // The bottom row touches no gem, so here only the drag can have marked it; dragging again clears nothing.
  const row: Move = { type: "drag", squares: [12, 13, 14, 15] };
  assert.deepEqual(after(tap(12), row, row).squares.slice(12), Array(4).fill("marked"));
});

test("a right gem crosses off its row, its column and every square touching it, but not the rest of its vault", () => {
  // The gem on square 5 (row 1, column 6) has vault squares such as 10, 12 and 13 that the player must cross off.
  const game = play(newGame(parseBoard(FIRST_BOARD)), place(5));
  const letters = FIRST_BOARD.vaults.join("");
  const row = [0, 1, 2, 3, 4, 6, 7, 8, 9];
  const column = [15, 25, 35, 45, 55, 65, 75, 85, 95];
  const touching = [4, 6, 14, 15, 16];
  const vault = [...[...letters].keys()].filter((square) => square !== 5 && letters[square] === letters[5]);
  const expected = [...new Set([...row, ...column, ...touching])].sort((a, b) => a - b);
  assert.deepEqual([...game.squares.keys()].filter((square) => game.squares[square] === "marked"), expected);
  assert.ok([10, 12, 13].every((square) => vault.includes(square) && game.squares[square] === "empty"));
});

test("crossing off leaves the player's marks, wrong squares and gems as they are", () => {
  const game = after(place(3), tap(6), place(7));
  assert.deepEqual([game.squares[3], game.squares[6], game.squares[7]], ["wrong", "marked", "gem"]);
  assert.equal(after(place(1), place(7)).squares[1], "gem");
});

test("a wrong gem crosses off no other square", () => {
  assert.equal(after(place(0)).squares.filter((square) => square !== "empty").length, 1);
});

test("a crossed-off square can be cleared by a tap, like any mark", () => {
  assert.equal(after(place(7), tap(3)).squares[3], "empty");
});

test("a right gem is placed and costs nothing", () => {
  const game = after(place(1));
  assert.equal(game.squares[1], "gem");
  assert.equal(game.hearts, 3);
});

test("a right gem can go on a square the player had marked", () => {
  assert.equal(after(tap(1), place(1)).squares[1], "gem");
});

test("a gem outside the solution costs a heart, even if it breaks no visible rule yet", () => {
  const game = after(place(0));
  assert.equal(game.hearts, 2);
  assert.equal(game.squares[0], "wrong");
});

test("a wrong square stays marked, and trying it again costs nothing", () => {
  const game = after(place(0), tap(0), { type: "drag", squares: [0] }, place(0));
  assert.equal(game.squares[0], "wrong");
  assert.equal(game.hearts, 2);
});

test("a tap or a gem on a square that already has a gem changes nothing", () => {
  const game = after(place(1));
  assert.deepEqual(play(game, tap(1)), game);
  assert.deepEqual(play(game, place(1)), game);
});

test("the third wrong gem loses the game", () => {
  assert.equal(after(place(0), place(2)).status, "playing");
  const game = after(place(0), place(2), place(3));
  assert.equal(game.hearts, 0);
  assert.equal(game.status, "lost");
});

test("the last gem wins, also with one heart left", () => {
  assert.equal(after(...RIGHT.slice(0, 3).map(place)).status, "playing");
  const game = after(place(0), place(2), ...RIGHT.map(place));
  assert.equal(game.hearts, 1);
  assert.equal(game.status, "won");
});

test("nothing changes after the game has ended", () => {
  for (const game of [after(place(0), place(2), place(3)), after(...RIGHT.map(place))]) {
    for (const move of [tap(4), place(1), place(5), { type: "drag", squares: [4] } as const]) {
      assert.deepEqual(play(game, move), game);
    }
  }
});

test("a move never changes the game it was made from", () => {
  const game = newGame(board);
  play(game, place(0));
  play(game, tap(5));
  assert.deepEqual(game, newGame(board));
});

test("a square that is not on the board is refused", () => {
  for (const square of [-1, 16, 1.5]) {
    assert.throws(() => play(newGame(board), tap(square)), /no square/);
    assert.throws(() => play(newGame(board), { type: "drag", squares: [0, square] }), /no square/);
    assert.throws(() => play(newGame(board), place(square)), /no square/);
  }
});

test("the game knows which vaults have their gem", () => {
  assert.deepEqual(vaultsWithGem(after(place(0), place(7))), [false, true, false, false]);
});

===== FILE: glitzdoku/src/rules/game.ts =====

import type { Board } from "./board.ts";
import { findSolutions, inLineOrTouching } from "./solver.ts";

// A "wrong" square is a mark the game made itself after a wrong gem; the player cannot clear it.
export type Square = "empty" | "marked" | "gem" | "wrong";
export type Status = "playing" | "won" | "lost";
export type Game = {
  board: Board;
  solution: readonly number[];
  squares: readonly Square[];
  hearts: number;
  status: Status;
};
export type Move =
  | { type: "tap"; square: number }
  | { type: "drag"; squares: readonly number[] }
  | { type: "place"; square: number };

const HEARTS = 3;

export function newGame(board: Board): Game {
  const [solution, another] = findSolutions(board);
  if (!solution || another) throw new Error("the board does not have exactly one solution");
  const squares = Array<Square>(board.size * board.size).fill("empty");
  return { board, solution, squares, hearts: HEARTS, status: "playing" };
}

export function play(game: Game, move: Move): Game {
  const targets = move.type === "drag" ? move.squares : [move.square];
  for (const square of targets) {
    if (game.squares[square] === undefined) throw new Error(`there is no square ${square}`);
  }
  if (game.status !== "playing") return game;
  if (move.type === "place") return placeGem(game, move.square);
  const squares = [...game.squares];
  for (const square of targets) {
    if (squares[square] === "empty") squares[square] = "marked";
    else if (squares[square] === "marked" && move.type === "tap") squares[square] = "empty";
  }
  return { ...game, squares };
}

function placeGem(game: Game, square: number): Game {
  if (game.squares[square] === "gem" || game.squares[square] === "wrong") return game;
  const squares = [...game.squares];
  if (game.solution.includes(square)) {
    squares[square] = "gem";
    // The gem's vault is left for the player to cross off. Marks and wrong squares already there stay as they are.
    squares.forEach((state, other) => {
      if (state === "empty" && other !== square && inLineOrTouching(game.board.size, square, other)) squares[other] = "marked";
    });
    const won = game.solution.every((gem) => squares[gem] === "gem");
    return { ...game, squares, status: won ? "won" : "playing" };
  }
  squares[square] = "wrong";
  const hearts = game.hearts - 1;
  return { ...game, squares, hearts, status: hearts === 0 ? "lost" : "playing" };
}

export function vaultsWithGem(game: Game): boolean[] {
  const filled = Array<boolean>(game.board.size).fill(false);
  game.squares.forEach((square, index) => {
    if (square === "gem") filled[game.board.vaultOf[index]!] = true;
  });
  return filled;
}

===== FILE: glitzdoku/src/rules/purity.test.ts =====

// Product rule: rule files never read the screen, a clock or chance (AGENTS.md).
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

const OUTSIDE_WORLD = /\b(?:document|window|Date|performance|setTimeout|setInterval|requestAnimationFrame|localStorage)\b|Math\.random/;

test("rule files read no screen, clock, storage or chance", () => {
  const files = readdirSync(import.meta.dirname).filter((name) => name.endsWith(".ts") && !name.endsWith(".test.ts"));
  assert.ok(files.includes("game.ts"));
  for (const name of files) {
    assert.doesNotMatch(readFileSync(join(import.meta.dirname, name), "utf8"), OUTSIDE_WORLD, name);
  }
});

test("the check itself catches them", () => {
  for (const line of ["document.title", "window.innerWidth", "Date.now()", "Math.random()"]) {
    assert.match(line, OUTSIDE_WORLD);
  }
});

===== FILE: glitzdoku/src/rules/solver.test.ts =====

import assert from "node:assert/strict";
import { test } from "node:test";
import { parseBoard } from "./board.ts";
import { NO_SOLUTION, ONE_SOLUTION, TWO_SOLUTIONS } from "./boards.fixtures.ts";
import { conflicts, findSolutions } from "./solver.ts";

// A 6 x 6 board whose vaults are columns, except that the first one also takes the bottom row.
const board = parseBoard({ vaults: ["ABCDEF", "ABCDEF", "ABCDEF", "ABCDEF", "ABCDEF", "AAAAAA"] });
const at = (row: number, column: number) => row * 6 + column;

test("two gems in one row break a rule", () => {
  assert.equal(conflicts(board, at(0, 0), at(0, 3)), true);
});

test("two gems in one column break a rule", () => {
  assert.equal(conflicts(board, at(0, 1), at(5, 1)), true);
});

test("two gems in one vault break a rule", () => {
  assert.equal(conflicts(board, at(2, 0), at(5, 5)), true);
});

test("two gems that touch break a rule, also at a corner", () => {
  assert.equal(conflicts(board, at(1, 1), at(2, 2)), true);
  assert.equal(conflicts(board, at(1, 2), at(2, 1)), true);
});

test("gems in different rows, columns and vaults that do not touch are fine", () => {
  assert.equal(conflicts(board, at(0, 0), at(1, 2)), false);
  assert.equal(conflicts(board, at(0, 0), at(2, 2)), false);
});

test("the last square of a row and the first of the next do not touch", () => {
  assert.equal(conflicts(board, at(0, 5), at(1, 0)), false);
});

test("a board with one solution gives exactly that one", () => {
  assert.deepEqual(findSolutions(parseBoard(ONE_SOLUTION)), [[1, 7, 8, 14]]);
});

test("a board with two solutions gives both", () => {
  assert.deepEqual(findSolutions(parseBoard(TWO_SOLUTIONS)), [[1, 7, 8, 14], [2, 4, 11, 13]]);
});

test("a board without a solution gives none", () => {
  assert.deepEqual(findSolutions(parseBoard(NO_SOLUTION)), []);
});

test("the search stops at the limit", () => {
  assert.equal(findSolutions(parseBoard(TWO_SOLUTIONS), 1).length, 1);
});

===== FILE: glitzdoku/src/rules/solver.ts =====

import type { Board } from "./board.ts";

// The placing rules for two gems: never in one row, column or vault, and never touching, not even at a corner.
export function conflicts(board: Board, a: number, b: number): boolean {
  return board.vaultOf[a] === board.vaultOf[b] || inLineOrTouching(board.size, a, b);
}

export function inLineOrTouching(size: number, a: number, b: number): boolean {
  const rows = Math.abs(Math.floor(a / size) - Math.floor(b / size));
  const columns = Math.abs((a % size) - (b % size));
  return rows === 0 || columns === 0 || (rows === 1 && columns === 1);
}

// A board has as many vaults as rows, so every solution has one gem in each row and the search can go row by row.
export function findSolutions(board: Board, limit = 2): number[][] {
  const found: number[][] = [];
  const gems: number[] = [];
  const search = (row: number) => {
    if (row === board.size) {
      found.push([...gems]);
      return;
    }
    for (let square = row * board.size; square < (row + 1) * board.size && found.length < limit; square++) {
      if (gems.some((gem) => conflicts(board, gem, square))) continue;
      gems.push(square);
      search(row + 1);
      gems.pop();
    }
  };
  search(0);
  return found;
}

===== FILE: glitzdoku/scripts/rate.ts =====

// How hard a board is: solved the way a person would, always with the easiest step that works, never by trial.
import type { Board } from "../src/rules/board.ts";
import { conflicts } from "../src/rules/solver.ts";

const POINTS = { single: 1, line: 3, blocked: 6 };
type Kind = keyof typeof POINTS;
// tightness, from 0 to 1, is higher when fewer of the harder steps were open at the same time. It only breaks ties.
export type Rating = { steps: Record<Kind, number>; points: number; tightness: number; hardest: 1 | 2 | 3; smallestVault: number };

// null when these steps cannot finish the board; such a board is not used.
export function rate(board: Board): Rating | null {
  const { size } = board;
  const all = [...Array(size * size).keys()];
  const groups = (of: (square: number) => number) => [...Array(size).keys()].map((n) => all.filter((s) => of(s) === n));
  const vaults = groups((s) => board.vaultOf[s]!);
  const rows = groups((s) => Math.floor(s / size));
  const columns = groups((s) => s % size);
  const units = [...vaults, ...rows, ...columns];
  const open = new Set(all);
  const gems = new Set<number>();

  const unsolved = (unit: number[]) => !unit.some((s) => gems.has(s));
  const left = (unit: number[]) => unit.filter((s) => open.has(s));
  const crossOff = (squares: number[]) => squares.filter((s) => open.delete(s)).length > 0;

  // A vault, row or column with one square left: a gem goes there.
  function single(): boolean {
    const unit = units.find((u) => unsolved(u) && left(u).length === 1);
    if (!unit) return false;
    const gem = left(unit)[0]!;
    gems.add(gem);
    open.delete(gem);
    crossOff(all.filter((s) => conflicts(board, gem, s)));
    return true;
  }

  // A vault that fits in one row or column, or the other way round: the rest of that line can be crossed off.
  function lines(): number[][] {
    const found = new Map<string, number[]>();
    for (const [from, to] of [[vaults, rows], [vaults, columns], [rows, vaults], [columns, vaults]] as const) {
      for (const unit of from) {
        const squares = left(unit);
        if (!unsolved(unit) || squares.length === 0) continue;
        const holder = to.find((other) => squares.every((s) => other.includes(s)));
        const rest = holder ? left(holder).filter((s) => !unit.includes(s)) : [];
        if (rest.length > 0) found.set(String(rest), rest);
      }
    }
    return [...found.values()];
  }

  // A gem on one of these would leave a vault, row or column without a square.
  function blockers(): number[][] {
    return [...open]
      .filter((s) => units.some((u) => unsolved(u) && !u.includes(s) && left(u).length > 0 && left(u).every((o) => conflicts(board, s, o))))
      .map((s) => [s]);
  }

  let choices = 0;
  function crossFirst(found: number[][]): boolean {
    if (found.length === 0) return false;
    choices += 1 / found.length;
    return crossOff(found[0]!);
  }

  const solvers = { single, line: () => crossFirst(lines()), blocked: () => crossFirst(blockers()) };
  const steps = { single: 0, line: 0, blocked: 0 };
  while (gems.size < size) {
    const kind = (Object.keys(solvers) as Kind[]).find((k) => solvers[k]());
    if (!kind) return null;
    steps[kind]++;
  }
  const harder = steps.line + steps.blocked;
  return {
    steps,
    tightness: harder ? choices / harder : 0,
    points: steps.single * POINTS.single + steps.line * POINTS.line + steps.blocked * POINTS.blocked,
    hardest: steps.blocked ? 3 : steps.line ? 2 : 1,
    smallestVault: Math.min(...vaults.map((v) => v.length)),
  };
}

===== FILE: glitzdoku/scripts/make-levels.ts =====

// Writes src/boards/level-NNN.ts and levels.ts. The same seed gives the same boards.
// Usage: node scripts/make-levels.ts [size ...]   (all sizes when none is given)
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseBoard, type BoardData } from "../src/rules/board.ts";
import { findSolutions } from "../src/rules/solver.ts";
import { rate, type Rating } from "./rate.ts";

// Per size: how many levels, the points of the first and the last of them, and the hardest kind of step.
// Points move in steps of 3 within a size, so several levels share a score and tightness puts them in order.
const SIZES = [
  { size: 5, count: 10, from: 14, to: 20, hardest: 2 },
  { size: 6, count: 14, from: 24, to: 42, hardest: 3 },
  { size: 7, count: 18, from: 43, to: 55, hardest: 3 },
  { size: 8, count: 19, from: 56, to: 68, hardest: 3 },
  { size: 9, count: 19, from: 69, to: 81, hardest: 3 },
  { size: 10, count: 20, from: 82, to: 100, hardest: 3 },
];
const LETTERS = "ABCDEFGHIJ";
// A vault that swallows the board looks like a background, so none may hold much more than a quarter of a big one.
const largestAllowed = (size: number) => Math.round(size * 2.6);

let seed = 0;
const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
const below = (n: number) => Math.floor(random() * n);

function sides(size: number, square: number): number[] {
  const column = square % size;
  const near = [square - size, square + size, column > 0 ? square - 1 : -1, column < size - 1 ? square + 1 : -1];
  return near.filter((s) => s >= 0 && s < size * size);
}

// One column per row, no two gems touching.
function gemColumns(size: number): number[] {
  for (;;) {
    const columns = [...Array(size).keys()];
    for (let i = size - 1; i > 0; i--) {
      const j = below(i + 1);
      [columns[i], columns[j]] = [columns[j]!, columns[i]!];
    }
    if (columns.every((c, i) => i === 0 || Math.abs(c - columns[i - 1]!) > 1)) return columns;
  }
}

// Grows a vault of two squares or more around each gem, so no gem is given away, then moves squares between vaults until only that one solution is left.
function board(size: number): BoardData | null {
  const gems = gemColumns(size).map((column, row) => row * size + column);
  const vaultOf = Array<number>(size * size).fill(-1);
  gems.forEach((gem, vault) => (vaultOf[gem] = vault));
  // Uneven growth leaves some vaults very small, which gives a board its first moves.
  const weight = gems.map(() => random() ** 3 + 0.001);
  for (const [vault, gem] of gems.entries()) {
    const free = sides(size, gem).filter((s) => vaultOf[s]! < 0);
    if (free.length === 0) return null;
    vaultOf[free[below(free.length)]!] = vault;
  }
  for (let free = size * size - 2 * size; free > 0; free--) {
    const near = vaultOf.flatMap((vault, square) =>
      vault >= 0 ? [] : sides(size, square).filter((s) => vaultOf[s]! >= 0).map((s) => [square, vaultOf[s]!] as const));
    const roomy = near.filter(([, vault]) => vaultOf.filter((v) => v === vault).length < largestAllowed(size));
    const edges = roomy.length > 0 ? roomy : near;
    let pick = random() * edges.reduce((sum, [, vault]) => sum + weight[vault]!, 0);
    const [square, vault] = edges.find(([, v]) => (pick -= weight[v]!) <= 0) ?? edges[0]!;
    vaultOf[square] = vault;
  }

  const data = () => ({
    vaults: Array.from({ length: size }, (_, row) =>
      vaultOf.slice(row * size, (row + 1) * size).map((vault) => LETTERS[vault]).join("")),
  });
  const onePiece = () => {
    try {
      parseBoard(data());
      return true;
    } catch {
      return false;
    }
  };

  for (let repair = 0; repair < 80; repair++) {
    if (!onePiece()) return null;
    const solutions = findSolutions(parseBoard(data()));
    if (solutions.length === 1) return data();
    const other = solutions.find((solution) => solution.some((s) => !gems.includes(s)))!;
    const moves = other.filter((s) => !gems.includes(s)).flatMap((square) =>
      sides(size, square).filter((s) => vaultOf[s] !== vaultOf[square]).map((s) => [square, vaultOf[s]!] as const));
    let moved = false;
    for (let attempt = 0; attempt < 20 && !moved && moves.length > 0; attempt++) {
      const [square, vault] = moves[below(moves.length)]!;
      const old = vaultOf[square]!;
      vaultOf[square] = vault;
      moved = vaultOf.filter((v) => v === old).length > 1 && onePiece();
      if (!moved) vaultOf[square] = old;
    }
    if (!moved) return null;
  }
  return null;
}

const name = (data: BoardData, square: number) => data.vaults.join("")[square]!;

function judge(data: BoardData) {
  try {
    const parsed = parseBoard(data);
    if (findSolutions(parsed).length !== 1) return null;
    const letters = data.vaults.join("");
    const tooBig = [...letters].some((l) => letters.split(l).length - 1 > largestAllowed(parsed.size));
    return tooBig ? null : rate(parsed);
  } catch {
    return null;
  }
}

// High points are too rare to meet by chance: move one square at a time and keep what does not make it easier.
function climb(start: BoardData, target: number, hardest: number): BoardData | null {
  const size = start.vaults.length;
  let data = start;
  let points = judge(data)!.points;
  for (let move = 0; move < 1500 && points < target; move++) {
    const square = below(size * size);
    const near = sides(size, square)[below(sides(size, square).length)]!;
    const letters = [...data.vaults.join("")];
    if (letters[square] === name(data, near)) continue;
    letters[square] = name(data, near);
    const next = { vaults: data.vaults.map((_, row) => letters.slice(row * size, (row + 1) * size).join("")) };
    const rating = judge(next);
    if (!rating || rating.points < points || rating.points > target || rating.hardest > hardest || rating.smallestVault < 2) continue;
    data = next;
    points = rating.points;
  }
  return points === target ? data : null;
}

// A board of this size, score and kind of step whose gems lie where no earlier level has them.
function find({ size, hardest }: { size: number; hardest: number }, points: number, taken: Set<string>) {
  for (let attempt = 1; attempt <= 200_000; attempt++) {
    let data = board(size);
    let rating = data && judge(data);
    if (!data || !rating || rating.points > points || rating.hardest > hardest) continue;
    if (rating.points < points) {
      data = climb(data, points, hardest);
      rating = data && judge(data);
    }
    if (!data || !rating || rating.points !== points || rating.hardest !== hardest) continue;
    const gems = String(findSolutions(parseBoard(data))[0]);
    if (taken.has(gems)) continue;
    taken.add(gems);
    return { data, rating, attempt };
  }
  throw new Error(`no board of size ${size} with ${points} points`);
}

const fileName = (level: number) => `level-${String(level).padStart(3, "0")}.ts`;
const boardsFolder = join(import.meta.dirname, "..", "src", "boards");
const wanted = process.argv.slice(2).map(Number);

let level = 0;
for (const band of SIZES) {
  const { size, count, from, to } = band;
  const first = level + 1;
  level += count;
  if (wanted.length > 0 && !wanted.includes(size)) continue;
  seed = 20270102 + size * 7919;
  const taken = new Set<string>();
  const made: { data: BoardData; rating: Rating }[] = [];
  const tight = new Set<string>();
  for (let i = 0; i < count; i++) {
    const points = from + 3 * Math.floor((i * ((to - from) / 3 + 1)) / count);
    let found = find(band, points, taken);
    // Two boards with the same score and tightness have no order, so one of them is made again.
    while (tight.has(`${points} ${found.rating.tightness.toFixed(4)}`)) found = find(band, points, taken);
    tight.add(`${points} ${found.rating.tightness.toFixed(4)}`);
    made.push(found);
  }
  made.sort((a, b) => a.rating.points - b.rating.points || a.rating.tightness - b.rating.tightness);
  made.forEach(({ data, rating }, i) => {
    const rows = data.vaults.map((row) => `    "${row}",\n`).join("");
    writeFileSync(join(boardsFolder, fileName(first + i)),
      `import type { BoardData } from "../rules/board.ts";\n\nexport const board: BoardData = {\n  vaults: [\n${rows}  ],\n};\n`);
    console.log(`level ${first + i}: ${size} x ${size}, kind ${rating.hardest}, ${rating.points} points, tightness ${rating.tightness.toFixed(4)}`);
  });
}

const numbers = Array.from({ length: level }, (_, i) => String(i + 1).padStart(3, "0"));
writeFileSync(join(boardsFolder, "levels.ts"), [
  "// The order in which the boards are played. Written by scripts/make-levels.ts.",
  'import type { BoardData } from "../rules/board.ts";',
  ...numbers.map((n) => `import { board as level${n} } from "./level-${n}.ts";`),
  "",
  "export const levels: readonly BoardData[] = [",
  ...Array.from({ length: 10 }, (_, row) => `  ${numbers.slice(row * 10, row * 10 + 10).map((n) => `level${n}`).join(", ")},`),
  "];",
  "",
].join("\n"));

===== FILE: glitzdoku/src/boards/boards.test.ts =====

// Every level file in this folder is a board, so a new one is proven without touching this test.
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { test } from "node:test";
import { rate } from "../../scripts/rate.ts";
import { parseBoard, type BoardData } from "../rules/board.ts";
import { FIRST_BOARD } from "../rules/boards.fixtures.ts";
import { findSolutions } from "../rules/solver.ts";
import { levels } from "./levels.ts";

const files = readdirSync(import.meta.dirname).filter((name) => /^level-\d+\.ts$/.test(name)).sort();
const inFolder = await Promise.all(files.map(async (name) => (await import(`./${name}`) as { board: BoardData }).board));
const boards = levels.map((data, index) => ({ level: index + 1, data, board: parseBoard(data) }));
const ratings = boards.map(({ board }) => rate(board)!);
const firstBoard = rate(parseBoard(FIRST_BOARD))!;

test("version 1 has 100 levels", () => {
  assert.equal(levels.length, 100);
});

test("the level list names every board file exactly once, in the order of their numbers", () => {
  assert.equal(files.length, levels.length);
  levels.forEach((data, index) => assert.equal(data, inFolder[index], `level ${index + 1}`));
});

for (const { level, board } of boards) {
  test(`level ${level} has exactly one solution and needs no guessing`, () => {
    assert.equal(findSolutions(board).length, 1);
    assert.notEqual(rate(board), null);
  });
}

test("the sizes run from 5 x 5 to 10 x 10, each for its block of levels", () => {
  const sizes = [[5, 10], [6, 14], [7, 18], [8, 19], [9, 19], [10, 20]].flatMap(([size, count]) => Array(count).fill(size));
  assert.deepEqual(boards.map(({ board }) => board.size), sizes);
});

test("each level is harder than the one before: points rise, or at equal points the harder steps are narrower", () => {
  for (let i = 1; i < boards.length; i++) {
    const [before, after] = [ratings[i - 1]!, ratings[i]!];
    const level = `level ${i + 1}: ${before.points}/${before.tightness} then ${after.points}/${after.tightness}`;
    assert.ok(after.hardest >= before.hardest, level);
    assert.ok(after.points > before.points || (after.points === before.points && after.tightness > before.tightness), level);
  }
});

test("levels 1 to 10 never need the hardest kind of step, which first appears at level 11", () => {
  assert.equal(ratings.findIndex((rating) => rating.hardest === 3) + 1, 11);
});

test("level 1 scores at least what Juan's request for a harder start set", () => {
  assert.ok(ratings[0]!.points >= 10);
});

test("levels 1 to 6 are easier than the first board, which a person found too hard to start on", () => {
  assert.deepEqual([firstBoard.points, firstBoard.hardest], [25, 2]);
  for (const rating of ratings.slice(0, 6)) assert.ok(rating.points < firstBoard.points, String(rating.points));
});

test("no level gives a gem away with a vault of one square", () => {
  ratings.forEach((rating, index) => assert.ok(rating.smallestVault > 1, `level ${index + 1}`));
});

test("no two levels have their gems on the same squares", () => {
  const places = boards.map(({ board }) => `${board.size}: ${findSolutions(board)[0]}`);
  assert.equal(new Set(places).size, levels.length);
});

// The eight ways to turn and mirror a board; vaults are renamed in reading order, so colours do not count.
function shape({ vaults }: BoardData): string {
  const size = vaults.length;
  const turns = [0, 1, 2, 3, 4, 5, 6, 7].map((way) => {
    const letters = Array.from({ length: size * size }, (_, square) => {
      let [row, column] = [Math.floor(square / size), square % size];
      if (way & 1) row = size - 1 - row;
      if (way & 2) column = size - 1 - column;
      if (way & 4) [row, column] = [column, row];
      return vaults[row]![column]!;
    });
    const names = [...new Set(letters)];
    return letters.map((letter) => names.indexOf(letter)).join("");
  });
  return turns.sort()[0]!;
}

test("no two levels are the same board, also turned or mirrored", () => {
  assert.equal(new Set(levels.map(shape)).size, levels.length);
});

test("the comparison of shapes sees through a turn and new vault letters", () => {
  assert.equal(shape({ vaults: ["AAB", "CAB", "CCB"] }), shape({ vaults: ["ZZX", "ZXX", "YYY"] }));
  assert.notEqual(shape({ vaults: ["AAB", "CAB", "CCB"] }), shape({ vaults: ["AAA", "BBB", "CCC"] }));
});

===== FILE: glitzdoku/src/service-worker.ts =====

// Keeps a copy of this version's own files, so the game starts without a connection.

// scripts/build.mjs writes both lines, so a changed build is a changed service worker, which browsers then install.
const VERSION = "unbuilt";
const FILES: string[] = [];

interface Lifecycle extends Event { waitUntil(done: Promise<unknown>): void }
interface Fetching extends Event { request: Request; respondWith(response: Promise<Response>): void }
const worker = globalThis as unknown as {
  registration: { scope: string };
  skipWaiting(): Promise<void>;
  addEventListener(type: "install" | "activate", listener: (event: Lifecycle) => void): void;
  addEventListener(type: "fetch", listener: (event: Fetching) => void): void;
};

const scope = new URL(worker.registration.scope);
// The test version and the released game share one address, so each names its cache after its folder.
const PREFIX = `glitzdoku:${scope.pathname}:`;
const CACHE = PREFIX + VERSION;
const urls = FILES.map((file) => new URL(file, scope).href);

worker.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // "reload" skips the browser's own short-lived copy, which may still hold the version before.
    await cache.addAll(urls.map((url) => new Request(url, { cache: "reload" })));
    await worker.skipWaiting();
  })());
});

worker.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const old = (await caches.keys()).filter((name) => name.startsWith(PREFIX) && name !== CACHE);
    await Promise.all(old.map((name) => caches.delete(name)));
  })());
});

// Only this version's own files are answered. The released game's folder holds /test/, which must pass through.
worker.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  url.search = "";
  url.hash = "";
  if (event.request.method !== "GET" || !urls.includes(url.href)) return;
  event.respondWith((async () => {
    const kept = await (await caches.open(CACHE)).match(url.href);
    return kept ?? fetch(event.request);
  })());
});

===== FILE: glitzdoku/scripts/build.mjs =====

// Builds the web page into dist/: the files in web/ as they are, plus src/ compiled to JavaScript.
import { execFileSync } from "node:child_process";
import { cpSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { stamp } from "./stamp.ts";

process.chdir(fileURLToPath(new URL("..", import.meta.url)));
rmSync("dist", { recursive: true, force: true });
cpSync("web", "dist", { recursive: true });
execFileSync("npx", ["--no-install", "tsc", "-p", "tsconfig.build.json"], { stdio: "inherit" });
stamp("dist");

===== FILE: glitzdoku/scripts/stamp.ts =====

// Writes the list of built files, and a fingerprint of them, into the built service worker.
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const WORKER = "service-worker.js";

export function stamp(folder: string): void {
  const files = readdirSync(folder, { recursive: true, encoding: "utf8" })
    .filter((file) => file !== WORKER && statSync(join(folder, file)).isFile())
    .map((file) => file.replaceAll("\\", "/"))
    .sort();
  const hash = createHash("sha256");
  let code = readFileSync(join(folder, WORKER), "utf8");
  // The worker's own code counts too, without the two lines this function rewrites.
  const blank = code.replace(/^const (VERSION|FILES)\b.*$/gm, "");
  hash.update(blank);
  for (const file of files) hash.update(`\0${file}\0`).update(readFileSync(join(folder, file)));
  const lines = { VERSION: JSON.stringify(hash.digest("hex").slice(0, 16)), FILES: JSON.stringify(["./", ...files]) };
  for (const [name, value] of Object.entries(lines)) {
    const line = new RegExp(`^const ${name} = .*;$`, "m");
    if (!line.test(code)) throw new Error(`${WORKER} has no line for ${name}`);
    code = code.replace(line, () => `const ${name} = ${value};`);
  }
  writeFileSync(join(folder, WORKER), code);
}

===== FILE: glitzdoku/scripts/publish-site.sh =====

#!/usr/bin/env bash
# Assembles the whole website in _site/ from commits that are already on main. It puts nothing online itself.
# Usage: ./scripts/publish-site.sh "<test commit or blank>" "<release tag or blank>"
set -euo pipefail
cd "$(dirname "$0")/.."
test_commit="${1-}" release_tag="${2-}"
main=origin/main

die() { echo "publish-site: $*" >&2; exit 1; }

build() { # commit, target folder
  local work
  work="$(mktemp -d)"
  git worktree add --quiet --detach "$work" "$1"
  (cd "$work" && npm ci --ignore-scripts --no-audit --no-fund && npm run build)
  mkdir -p "$2"
  cp -R "$work/dist/." "$2/"
  echo "$1" > "$2/commit.txt"
  git worktree remove --force "$work"
}

on_main() { git merge-base --is-ancestor "$1" "$main" || die "$1 is not on main"; }

# Everything is checked before anything is built.
if [ -n "$test_commit" ]; then
  [[ "$test_commit" =~ ^[0-9a-f]{40}$ ]] || die "the test commit must be a full 40-character commit"
  git cat-file -e "$test_commit^{commit}" 2>/dev/null || die "no such commit: $test_commit"
  on_main "$test_commit"
fi
if [ -n "$release_tag" ]; then
  [[ "$release_tag" =~ ^v[0-9]+\.[0-9]+\.[0-9]+$ ]] || die "the release tag must look like v1.0.0"
  release_commit="$(git rev-parse --verify --quiet "refs/tags/$release_tag^{commit}")" || die "no such tag: $release_tag"
  on_main "$release_commit"
fi

rm -rf _site
if [ -n "$release_tag" ]; then build "$release_commit" _site; else mkdir _site; cp -R web-holding/. _site/; fi
if [ -n "$test_commit" ]; then build "$test_commit" _site/test; fi

echo "Root:  ${release_tag:-holding page}"
echo "/test: ${test_commit:-none}"

===== FILE: glitzdoku/.github/workflows/publish.yml =====

# Puts the website online at glitzdoku.jpgaifactory.com. Red: Juan says yes before every run (AGENTS.md).
# Runs only by hand and only from main. One run sets the whole site, so both inputs say exactly what will be online:
# a blank test commit removes /test, and a blank release tag shows the holding page at the root.
name: publish
on:
  workflow_dispatch:
    inputs:
      test_commit:
        description: Full commit on main to show at /test (blank = no test version)
        required: false
        default: ""
      release_tag:
        description: Release tag to show at the root, for example v1.0.0 (blank = holding page)
        required: false
        default: ""
concurrency:
  group: publish
  cancel-in-progress: false
permissions: {}
jobs:
  build:
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    timeout-minutes: 10
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          fetch-depth: 0
          persist-credentials: false
      - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
        with:
          node-version: 24
      - name: Assemble the site
        env:
          TEST_COMMIT: ${{ inputs.test_commit }}
          RELEASE_TAG: ${{ inputs.release_tag }}
        run: ./scripts/publish-site.sh "$TEST_COMMIT" "$RELEASE_TAG"
      - uses: actions/upload-pages-artifact@184611a949513b20f61dfa428290541c8711cfdf # v5.0.1
        with:
          path: _site
          retention-days: 3
  deploy:
    needs: build
    runs-on: ubuntu-slim
    timeout-minutes: 10
    permissions:
      pages: write
      id-token: write
    environment:
      name: github-pages
      url: ${{ steps.deploy.outputs.page_url }}
    steps:
      - id: deploy
        uses: actions/deploy-pages@368f82528645a54fb793d4d04e342629a3f51346 # v5.0.1

===== FILE: glitzdoku/src/main.ts =====

import { levels } from "./boards/levels.ts";
import { parseBoard } from "./rules/board.ts";
import { keepOffline, offerInstall } from "./screen/install.ts";
import { show } from "./screen/view.ts";

offerInstall(location.pathname);
show(levels.map(parseBoard), document.querySelector<HTMLElement>("#game")!);
keepOffline();

===== FILE: glitzdoku/src/screen/folder.ts =====

// The test version and the released game share one address, so the folder tells them apart.
export function folderOf(path: string): string {
  return path.slice(0, path.lastIndexOf("/") + 1);
}

===== FILE: glitzdoku/src/screen/gestures.test.ts =====

import assert from "node:assert/strict";
import { test } from "node:test";
import { DOUBLE_TAP_MS, gestures } from "./gestures.ts";

// A 4 x 4 board, squares numbered row by row.
const SIZE = 4;

function tap(input: ReturnType<typeof gestures>, square: number, at: number) {
  input.down(square % SIZE, Math.floor(square / SIZE), at);
  return input.up(at + 50);
}

test("one tap is a tap", () => {
  assert.deepEqual(tap(gestures(SIZE), 5, 0), { type: "tap", square: 5 });
});

test("a second tap on the same square in time places a gem", () => {
  const input = gestures(SIZE);
  tap(input, 5, 0);
  assert.deepEqual(tap(input, 5, 200), { type: "place", square: 5 });
});

test("a slow second tap is just another tap", () => {
  const input = gestures(SIZE);
  tap(input, 5, 0);
  assert.deepEqual(tap(input, 5, 50 + DOUBLE_TAP_MS + 1), { type: "tap", square: 5 });
});

test("two quick taps on different squares are two taps", () => {
  const input = gestures(SIZE);
  tap(input, 5, 0);
  assert.deepEqual(tap(input, 6, 100), { type: "tap", square: 6 });
});

test("a third quick tap starts again instead of placing twice", () => {
  const input = gestures(SIZE);
  tap(input, 5, 0);
  tap(input, 5, 100);
  assert.deepEqual(tap(input, 5, 200), { type: "tap", square: 5 });
});

test("a drag along a row covers every square from the start", () => {
  const input = gestures(SIZE);
  input.down(0, 1, 0);
  assert.deepEqual(input.move(3, 1), { type: "drag", squares: [4, 5, 6, 7] });
  assert.equal(input.up(100), null);
});

test("a drag keeps to the line it started on, even when the finger drifts", () => {
  const input = gestures(SIZE);
  input.down(2, 0, 0);
  input.move(2, 1);
  assert.deepEqual(input.move(3, 1), { type: "drag", squares: [2, 6] });
  assert.deepEqual(input.move(3, 3), { type: "drag", squares: [2, 6, 10, 14] });
});

test("a drag that leaves the board stops at the edge", () => {
  const input = gestures(SIZE);
  input.down(1, 0, 0);
  assert.deepEqual(input.move(9, -2), { type: "drag", squares: [1, 2, 3] });
});

test("moving inside one square is still a tap", () => {
  const input = gestures(SIZE);
  input.down(1, 0, 0);
  assert.equal(input.move(1, 0), null);
  assert.deepEqual(input.up(50), { type: "tap", square: 1 });
});

test("a drag is not the first half of a double tap", () => {
  const input = gestures(SIZE);
  input.down(0, 0, 0);
  input.move(1, 0);
  input.up(50);
  assert.deepEqual(tap(input, 0, 100), { type: "tap", square: 0 });
});

test("a cancelled touch does nothing, and reset forgets the last tap", () => {
  const input = gestures(SIZE);
  input.down(0, 0, 0);
  input.cancel();
  assert.equal(input.up(50), null);
  tap(input, 0, 100);
  input.reset();
  assert.deepEqual(tap(input, 0, 200), { type: "tap", square: 0 });
});

===== FILE: glitzdoku/src/screen/gestures.ts =====

import type { Move } from "../rules/game.ts";

export const DOUBLE_TAP_MS = 350;

type Press = { column: number; row: number; axis: "row" | "column" | null };

// Turns presses on the board into game moves. Positions are in squares and may lie outside the board.
export function gestures(size: number) {
  let press: (Press & { at: number }) | null = null;
  let lastTap: { square: number; at: number } | null = null;
  const inside = (value: number) => Math.min(size - 1, Math.max(0, value));

  return {
    down(column: number, row: number, at: number): void {
      press = { column: inside(column), row: inside(row), axis: null, at };
    },
    move(column: number, row: number): Move | null {
      if (!press) return null;
      const across = inside(column) - press.column;
      const along = inside(row) - press.row;
      if (!press.axis) {
        if (across === 0 && along === 0) return null;
        press.axis = Math.abs(across) >= Math.abs(along) ? "row" : "column";
      }
      const distance = press.axis === "row" ? across : along;
      const step = (press.axis === "row" ? 1 : size) * Math.sign(distance);
      const start = press.row * size + press.column;
      return { type: "drag", squares: Array.from({ length: Math.abs(distance) + 1 }, (_, i) => start + i * step) };
    },
    up(at: number): Move | null {
      const done = press;
      press = null;
      if (!done) return null;
      if (done.axis) {
        lastTap = null;
        return null;
      }
      const square = done.row * size + done.column;
      if (lastTap?.square === square && done.at - lastTap.at <= DOUBLE_TAP_MS) {
        lastTap = null;
        return { type: "place", square };
      }
      lastTap = { square, at };
      return { type: "tap", square };
    },
    cancel(): void {
      press = null;
    },
    reset(): void {
      press = null;
      lastTap = null;
    },
  };
}

===== FILE: glitzdoku/src/screen/install.test.ts =====

import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { installFiles } from "./install.ts";

const web = join(import.meta.dirname, "..", "..", "web");
const size = (file: string) => {
  const png = readFileSync(join(web, file));
  return [png.readUInt32BE(16), png.readUInt32BE(20)];
};

test("the test version has its own name, manifest and icons", () => {
  const released = installFiles("/");
  const tested = installFiles("/test/index.html");
  for (const key of ["name", "manifest", "touchIcon", "icon"] as const) assert.notEqual(released[key], tested[key], key);
  assert.deepEqual(installFiles("/test/"), tested);
});

for (const path of ["/", "/test/"]) {
  test(`${path}: the manifest is complete and its icons have the sizes it names`, () => {
    const files = installFiles(path);
    const manifest = JSON.parse(readFileSync(join(web, files.manifest), "utf8"));
    assert.equal(manifest.name, files.name);
    assert.equal(manifest.short_name, files.name);
    assert.equal(manifest.display, "standalone");
    // Relative, so the same file works in any folder.
    assert.equal(manifest.start_url, "./");
    assert.equal(manifest.scope, "./");
    assert.deepEqual(manifest.icons.map((icon: { sizes: string }) => icon.sizes), ["192x192", "512x512"]);
    for (const icon of manifest.icons) assert.deepEqual(size(icon.src), icon.sizes.split("x").map(Number), icon.src);
    assert.deepEqual(size(files.touchIcon), [180, 180]);
    assert.ok(existsSync(join(web, files.icon)));
  });
}

===== FILE: glitzdoku/src/screen/install.ts =====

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

===== FILE: glitzdoku/src/screen/language.test.ts =====

import assert from "node:assert/strict";
import { test } from "node:test";
import { loadLanguage, saveLanguage, storageKey } from "./language.ts";

function memory(): Pick<Storage, "getItem" | "setItem"> {
  const values = new Map<string, string>();
  return { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => void values.set(key, value) };
}
const blocked = (): never => {
  throw new Error("storage is blocked");
};

test("the game starts in the device's language, or in English", () => {
  for (const [device, language] of [["de-AT", "de"], ["DE", "de"], ["en-NZ", "en"], ["fr-FR", "en"], ["", "en"]] as const) {
    assert.equal(loadLanguage(memory, "k", device), language, device);
  }
});

test("a kept choice wins over the device's language", () => {
  const store = memory();
  saveLanguage(() => store, "k", "en");
  assert.equal(loadLanguage(() => store, "k", "de-DE"), "en");
});

test("a kept value that is no language is ignored", () => {
  const store = memory();
  store.setItem("k", "xx");
  assert.equal(loadLanguage(() => store, "k", "de-DE"), "de");
});

test("blocked storage does not stop the game", () => {
  assert.equal(loadLanguage(blocked, "k", "de-DE"), "de");
  assert.doesNotThrow(() => saveLanguage(blocked, "k", "en"));
});

test("the test version and the released game keep separate choices", () => {
  assert.notEqual(storageKey("/test/"), storageKey("/"));
  assert.equal(storageKey("/test/index.html"), storageKey("/test/"));
});

===== FILE: glitzdoku/src/screen/language.ts =====

import { folderOf } from "./folder.ts";

export type Language = "en" | "de";
export type Store = () => Pick<Storage, "getItem" | "setItem">;

export function storageKey(path: string): string {
  return `glitzdoku:${folderOf(path)}:language`;
}

// A browser can refuse storage, in private browsing for example; reaching for it may already throw.
export function loadLanguage(store: Store, key: string, device: string): Language {
  try {
    const kept = store().getItem(key);
    if (kept === "en" || kept === "de") return kept;
  } catch {}
  return device.toLowerCase().startsWith("de") ? "de" : "en";
}

export function saveLanguage(store: Store, key: string, language: Language): void {
  try {
    store().setItem(key, language);
  } catch {}
}

===== FILE: glitzdoku/src/screen/progress.test.ts =====

import assert from "node:assert/strict";
import { test } from "node:test";
import { askedLevel, levelKey, loadLevel, saveLevel } from "./progress.ts";

function memory(start: Record<string, string> = {}) {
  const kept = new Map(Object.entries(start));
  return () => ({ getItem: (key: string) => kept.get(key) ?? null, setItem: (key: string, value: string) => void kept.set(key, value) });
}
const blocked = () => {
  throw new Error("blocked");
};

test("the level reached is kept", () => {
  const store = memory();
  saveLevel(store, "k", 7);
  assert.equal(loadLevel(store, "k", 10), 7);
});

test("nothing stored, or something that is not a level, starts at level 1", () => {
  assert.equal(loadLevel(memory(), "k", 10), 1);
  for (const bad of ["", "abc", "0", "-3", "2.5", "11", "99"]) assert.equal(loadLevel(memory({ k: bad }), "k", 10), 1, bad);
});

test("blocked storage starts at level 1 and does not throw", () => {
  assert.equal(loadLevel(blocked, "k", 10), 1);
  saveLevel(blocked, "k", 2);
});

test("progress through an earlier set of boards does not skip anyone ahead in the new one", () => {
  const store = memory({ "glitzdoku:/test/:level": "7", "glitzdoku:/test/:level:2": "9" });
  assert.equal(loadLevel(store, levelKey("/test/"), 100), 1);
});

test("the test version and the released game keep their own level", () => {
  assert.notEqual(levelKey("/test/"), levelKey("/"));
});

test("the test version opens the level asked for in its address", () => {
  assert.equal(askedLevel("/test/", "?level=85", 100), 85);
  assert.equal(askedLevel("/test/index.html", "?level=100", 100), 100);
});

test("the main address ignores a level in its address", () => {
  assert.equal(askedLevel("/", "?level=85", 100), null);
  assert.equal(askedLevel("/index.html", "?level=85", 100), null);
});

test("a level that does not exist is ignored", () => {
  for (const bad of ["", "?level=", "?level=0", "?level=101", "?level=abc", "?level=2.5", "?level=-1", "?level=1e1"]) {
    assert.equal(askedLevel("/test/", bad, 100), null, bad);
  }
});

===== FILE: glitzdoku/src/screen/progress.ts =====

import { folderOf } from "./folder.ts";
import type { Store } from "./language.ts";

export function levelKey(path: string): string {
  // A new set of boards gets a new number, so progress through the old set does not skip anyone ahead.
  return `glitzdoku:${folderOf(path)}:level:3`;
}

// ?level=85 opens that level on the test version only, so the late ones can be tried. The main address ignores it.
export function askedLevel(path: string, search: string, count: number): number | null {
  if (!folderOf(path).endsWith("/test/")) return null;
  const asked = new URLSearchParams(search).get("level") ?? "";
  const level = /^[1-9]\d*$/.test(asked) ? Number(asked) : 0;
  return level >= 1 && level <= count ? level : null;
}

// The highest level reached, from 1. Anything else that is stored, or no storage at all, means level 1.
export function loadLevel(store: Store, key: string, count: number): number {
  try {
    const kept = Number(store().getItem(key));
    if (Number.isInteger(kept) && kept >= 1 && kept <= count) return kept;
  } catch {}
  return 1;
}

export function saveLevel(store: Store, key: string, level: number): void {
  try {
    store().setItem(key, String(level));
  } catch {}
}

===== FILE: glitzdoku/src/screen/sound.test.ts =====

import assert from "node:assert/strict";
import { test } from "node:test";
import { levels } from "../boards/levels.ts";
import { parseBoard } from "../rules/board.ts";
import { newGame, play, type Game } from "../rules/game.ts";
import { loadSound, newMarks, openAudio, saveSound, soundFor, soundKey, SOUNDS, speaker, type Audio } from "./sound.ts";

const start = newGame(parseBoard(levels[0]!));
const gems = start.solution;
const wrong = [...start.squares.keys()].filter((square) => !gems.includes(square));
const place = (game: Game, square: number) => play(game, { type: "place", square });
const heard = (game: Game, square: number) => soundFor(game, place(game, square));

test("a right gem, a wrong gem, the last gem and the last heart each have their sound", () => {
  assert.equal(heard(start, gems[0]!), "gem");
  assert.equal(heard(start, wrong[0]!), "wrong");
  assert.equal(heard(gems.slice(0, -1).reduce(place, start), gems.at(-1)!), "won");
  assert.equal(heard(wrong.slice(0, 2).reduce(place, start), wrong[2]!), "lost");
});

test("each new X sounds, by tap or by drag", () => {
  const marked = play(start, { type: "tap", square: 0 });
  assert.equal(soundFor(start, marked), "mark");
  const dragged = play(marked, { type: "drag", squares: [0, 1] });
  assert.equal(soundFor(marked, dragged), "mark");
  assert.equal(soundFor(dragged, play(dragged, { type: "drag", squares: [0, 1, 2] })), "mark");
});

test("one movement counts every new X it makes, and none for squares that had one", () => {
  const jump = play(start, { type: "drag", squares: [0, 1, 2, 3] });
  assert.equal(newMarks(start, jump), 4);
  const some = play(start, { type: "drag", squares: [1, 2] });
  assert.equal(newMarks(some, play(some, { type: "drag", squares: [0, 1, 2, 3] })), 2);
});

test("several X's at once tick one after another", () => {
  const sound = fake();
  const out = speaker(sound.open, true, sound.now);
  out.unlock();
  sound.opened[0]!.wake();
  out.play("mark", 4);
  assert.deepEqual(sound.notes, hz("mark", "mark", "mark", "mark"));
  const times = sound.starts;
  assert.equal(new Set(times).size, 4);
  assert.ok(times.every((time, i) => i === 0 || time - times[i - 1]! >= SOUNDS.mark[0]!.length));
});

test("taking an X away, dragging over X's and a double tap on a gem or a wrong square are silent", () => {
  const marked = play(start, { type: "drag", squares: [0, 1] });
  assert.equal(soundFor(marked, play(marked, { type: "tap", square: 0 })), null);
  assert.equal(soundFor(marked, play(marked, { type: "drag", squares: [0, 1] })), null);
  for (const square of [gems[0]!, wrong[0]!]) {
    const placed = place(start, square);
    assert.equal(soundFor(placed, play(placed, { type: "tap", square })), null);
    assert.equal(heard(placed, square), null);
  }
  const won = gems.reduce(place, start);
  assert.equal(heard(won, wrong[0]!), null);
});

const memory = () => {
  const kept = new Map<string, string>();
  return () => ({ getItem: (key: string) => kept.get(key) ?? null, setItem: (key: string, value: string) => void kept.set(key, value) });
};
const blocked = () => {
  throw new Error("blocked");
};

test("sound is on unless the player turned it off, and that is kept", () => {
  const store = memory();
  assert.equal(loadSound(store, "k"), true);
  saveSound(store, "k", false);
  assert.equal(loadSound(store, "k"), false);
  saveSound(store, "k", true);
  assert.equal(loadSound(store, "k"), true);
  store().setItem("k", "abc");
  assert.equal(loadSound(store, "k"), true);
  assert.equal(loadSound(blocked, "k"), true);
  saveSound(blocked, "k", false);
  assert.notEqual(soundKey("/test/"), soundKey("/"));
});

type Refuses = "nothing" | "resume" | "resume at once" | "notes";

// A stand-in for the browser's sound system: it records the notes and wakes only when told to.
function fake(refuses: Refuses = "nothing") {
  const opened: { state: string; wake: () => void }[] = [];
  const notes: number[] = [];
  const starts: number[] = [];
  let time = 0;
  const open = (): Audio => {
    const waiting: (() => void)[] = [];
    const audio = {
      state: "suspended",
      currentTime: 0,
      destination: {} as AudioDestinationNode,
      resume() {
        if (refuses === "resume") return Promise.reject(new Error("refused"));
        if (refuses === "resume at once") throw new Error("refused");
        return new Promise<void>((done) => waiting.push(done));
      },
      close() {
        audio.state = "closed";
        return Promise.resolve();
      },
      createOscillator() {
        if (refuses === "notes") throw new Error("refused");
        const tone = { type: "", frequency: { value: 0 }, connect() {}, stop() {}, start: (when: number) => { notes.push(tone.frequency.value); starts.push(when); } };
        return tone as unknown as OscillatorNode;
      },
      createGain() {
        const gain = { setValueAtTime() {}, linearRampToValueAtTime() {} };
        return { gain, connect() {} } as unknown as GainNode;
      },
    };
    opened.push({
      get state() { return audio.state; },
      set state(to) { audio.state = to; },
      wake: () => {
        audio.state = "running";
        waiting.splice(0).forEach((done) => done());
      },
    });
    return audio;
  };
  return { open, opened, notes, starts, now: () => time, later: (ms: number) => void (time += ms) };
}
const settled = () => new Promise((done) => setImmediate(done));
const hz = (...sounds: (keyof typeof SOUNDS)[]) => sounds.flatMap((sound) => SOUNDS[sound].map((note) => note.hz));

test("a running sound system gets the notes of the sound asked for", () => {
  const sound = fake();
  const out = speaker(sound.open, true, sound.now);
  out.unlock();
  sound.opened[0]!.wake();
  for (const name of ["mark", "gem", "wrong", "won", "lost"] as const) out.play(name);
  assert.deepEqual(sound.notes, hz("mark", "gem", "wrong", "won", "lost"));
  out.unlock();
  assert.equal(sound.opened.length, 1);
});

test("off is silent and opens no sound system, and turning off closes the one in use", () => {
  const sound = fake();
  const out = speaker(sound.open, false, sound.now);
  out.unlock();
  out.play("gem");
  assert.equal(sound.opened.length, 0);
  out.turn(true);
  out.unlock();
  sound.opened[0]!.wake();
  out.turn(false);
  assert.equal(sound.opened[0]!.state, "closed");
  out.unlock();
  out.play("gem");
  assert.equal(sound.opened.length, 1);
  assert.deepEqual(sound.notes, []);
});

test("a sound plays if the system wakes in a moment, and is dropped if it wakes later", async () => {
  for (const [wait, expected] of [[100, hz("gem")], [1000, []]] as const) {
    const sound = fake();
    const out = speaker(sound.open, true, sound.now);
    out.unlock();
    out.play("gem");
    sound.later(wait);
    sound.opened[0]!.wake();
    await settled();
    assert.deepEqual(sound.notes, expected, `after ${wait} ms`);
  }
});

test("an interrupted or closed sound system is replaced at the next touch, never two open at once", () => {
  for (const state of ["interrupted", "closed"]) {
    const sound = fake();
    const out = speaker(sound.open, true, sound.now);
    out.unlock();
    sound.opened[0]!.wake();
    sound.opened[0]!.state = state;
    out.unlock();
    assert.deepEqual(sound.opened.map((audio) => audio.state), ["closed", "suspended"]);
  }
});

test("after the game is put away the next touch opens a new sound system", () => {
  const sound = fake();
  const out = speaker(sound.open, true, sound.now);
  out.unlock();
  out.close();
  out.play("gem");
  out.unlock();
  sound.opened[1]!.wake();
  out.play("won");
  assert.deepEqual(sound.notes, hz("won"));
});

test("a refused or missing sound system throws nothing", async () => {
  for (const refuses of ["resume", "resume at once", "notes"] as const) {
    const sound = fake(refuses);
    const out = speaker(sound.open, true, sound.now);
    out.unlock();
    out.play("gem");
    sound.opened[0]!.wake();
    out.play("gem");
    await settled();
  }
  const none = speaker(() => openAudio({}), true, () => 0);
  none.unlock();
  none.play("won");
});

test("Safari is asked to leave the player's music on", () => {
  const session = { type: "auto" };
  openAudio({ AudioContext: class {} as unknown as new () => Audio, navigator: { audioSession: session } });
  assert.equal(session.type, "ambient");
});

===== FILE: glitzdoku/src/screen/sound.ts =====

import type { Game } from "../rules/game.ts";
import { folderOf } from "./folder.ts";
import type { Store } from "./language.ts";

export type Sound = "mark" | "gem" | "wrong" | "won" | "lost";
export type Note = { hz: number; at: number; length: number; loudness: number; wave: OscillatorType };

// Made for this game. Times are in seconds.
const note = (hz: number, at: number, length: number, wave: OscillatorType = "triangle", loudness = 0.12): Note =>
  ({ hz, at, length, loudness, wave });

export const SOUNDS: Record<Sound, readonly Note[]> = {
  // Short and quiet: a drag plays it once for every square it crosses off.
  mark: [note(1500, 0, 0.04, "triangle", 0.06)],
  gem: [note(660, 0, 0.09), note(990, 0.08, 0.14)],
  wrong: [note(140, 0, 0.25, "sawtooth", 0.08)],
  won: [note(523, 0, 0.14), note(659, 0.1, 0.14), note(784, 0.2, 0.14), note(1047, 0.3, 0.35)],
  lost: [note(392, 0, 0.18), note(311, 0.16, 0.18), note(233, 0.32, 0.35)],
};

// A sound that cannot start within this time of its move is dropped, never played late.
const LATE_MS = 200;
const FADE_IN = 0.015;
// Between the ticks of one finger movement that made several X's.
const NEXT_TICK = 0.045;

export function soundFor(before: Game, after: Game): Sound | null {
  if (before.status === "playing" && after.status !== "playing") return after.status;
  if (after.hearts < before.hearts) return "wrong";
  if (more(before, after, "gem") > 0) return "gem";
  return newMarks(before, after) > 0 ? "mark" : null;
}

export function newMarks(before: Game, after: Game): number {
  return more(before, after, "marked");
}

function more(before: Game, after: Game, state: Game["squares"][number]): number {
  const count = (game: Game) => game.squares.filter((square) => square === state).length;
  return count(after) - count(before);
}

export function soundKey(path: string): string {
  return `glitzdoku:${folderOf(path)}:sound`;
}

// On unless "off" is stored: nothing stored, something else or blocked storage all mean on.
export function loadSound(store: Store, key: string): boolean {
  try {
    return store().getItem(key) !== "off";
  } catch {
    return true;
  }
}

export function saveSound(store: Store, key: string, on: boolean): void {
  try {
    store().setItem(key, on ? "on" : "off");
  } catch {}
}

export type Audio = Pick<AudioContext, "currentTime" | "destination" | "createOscillator" | "createGain" | "resume" | "close"> & {
  // Safari adds "interrupted", after a lock or a call.
  state: string;
};
type AudioScope = { AudioContext?: new () => Audio; navigator?: object };

export function openAudio(scope: AudioScope): Audio {
  // "ambient" lets the player's own music carry on. Only Safari has this setting.
  const session = (scope.navigator as { audioSession?: { type: string } } | undefined)?.audioSession;
  if (session) session.type = "ambient";
  if (!scope.AudioContext) throw new Error("this browser has no Web Audio");
  return new scope.AudioContext();
}

// Every failure is swallowed: the game plays the same without sound.
export function speaker(open: () => Audio, on: boolean, now: () => number) {
  let audio: Audio | null = null;

  function close(): void {
    const old = audio;
    audio = null;
    try {
      old?.close().catch(() => {});
    } catch {}
  }

  function start(ready: Audio, sound: Sound, times: number): void {
    const notes = Array.from({ length: times }, (_, i) => SOUNDS[sound].map((one) => ({ ...one, at: one.at + i * NEXT_TICK }))).flat();
    try {
      for (const { hz, at, length, loudness, wave } of notes) {
        const tone = ready.createOscillator();
        const volume = ready.createGain();
        const from = ready.currentTime + at;
        tone.type = wave;
        tone.frequency.value = hz;
        // Faded in and out, so that no note clicks.
        volume.gain.setValueAtTime(0, from);
        volume.gain.linearRampToValueAtTime(loudness, from + FADE_IN);
        volume.gain.linearRampToValueAtTime(0, from + length);
        tone.connect(volume);
        volume.connect(ready.destination);
        tone.start(from);
        tone.stop(from + length);
      }
    } catch {}
  }

  function resume(asleep: Audio): Promise<void> {
    try {
      return asleep.resume();
    } catch (refused) {
      return Promise.reject(refused);
    }
  }

  return {
    // Called on every touch or click: browsers only let sound start from one.
    unlock(): void {
      if (!on) return;
      // An interrupted one may never resume, so it is replaced.
      if (audio?.state === "interrupted" || audio?.state === "closed") close();
      try {
        audio ??= open();
      } catch {
        return;
      }
      if (audio.state !== "running") resume(audio).catch(() => {});
    },
    play(sound: Sound, times = 1): void {
      const asked = audio;
      if (!on || !asked) return;
      if (asked.state === "running") return start(asked, sound, times);
      const at = now();
      resume(asked).then(() => {
        if (audio === asked && asked.state === "running" && now() - at <= LATE_MS) start(asked, sound, times);
      }, () => {});
    },
    // Closing also cuts off a sound that is playing. The next touch opens a new one.
    close,
    turn(to: boolean): void {
      on = to;
      if (!on) close();
    },
  };
}

===== FILE: glitzdoku/src/screen/view.ts =====

import type { Board } from "../rules/board.ts";
import { newGame, play, vaultsWithGem, type Game, type Move } from "../rules/game.ts";
import { de } from "../texts/de.ts";
import { en, type Texts } from "../texts/en.ts";
import { gestures } from "./gestures.ts";
import { loadLanguage, saveLanguage, storageKey, type Language } from "./language.ts";
import { askedLevel, levelKey, loadLevel, saveLevel } from "./progress.ts";
import { loadSound, openAudio, saveSound, newMarks, soundFor, soundKey, speaker } from "./sound.ts";

const TEXTS: Record<Language, Texts> = { en, de };
const SVG = "http://www.w3.org/2000/svg";
const VAULT_COLOURS = 10;

const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (_, name: string) => String(values[name]));

function element<Tag extends keyof HTMLElementTagNameMap>(tag: Tag, className: string, parent: Element) {
  const made = document.createElement(tag);
  made.className = className;
  parent.append(made);
  return made;
}

// A speaker with waves when sound is on, crossed out when off, so the two differ without colour.
const SPEAKER = "M3 9h4l5-4v14l-5-4H3z";
const SOUND_MARKS = { on: "M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11", off: "M15.5 9.5l5 5M20.5 9.5l-5 5" };

function speakerIcon(parent: Element) {
  const drawing = document.createElementNS(SVG, "svg");
  drawing.setAttribute("viewBox", "0 0 24 24");
  drawing.setAttribute("class", "sound-picture");
  drawing.setAttribute("aria-hidden", "true");
  const [body, mark] = ["speaker", "sound-mark"].map((name) => {
    const part = document.createElementNS(SVG, "path");
    part.setAttribute("class", name);
    drawing.append(part);
    return part;
  });
  body!.setAttribute("d", SPEAKER);
  parent.append(drawing);
  return mark!;
}

// A drawing per rule: two vaults with a gem each, a gem lighting its row and column, a gem with a ring no other may enter.
const PICTURES = {
  ruleVaults: [
    ["path", { d: "M2 2H20V13H13V28H2Z", class: "shape vault-2" }],
    ["path", { d: "M20 2H28V28H13V13H20Z", class: "shape vault-0" }],
    ["path", gemAt(8.5, 8)],
    ["path", gemAt(20.5, 21)],
  ],
  ruleLines: [
    ["rect", { x: "0", y: "11.5", width: "30", height: "7", rx: "3.5", class: "beam row" }],
    ["rect", { x: "11.5", y: "0", width: "7", height: "30", rx: "3.5", class: "beam column" }],
    ["path", gemAt(15, 15)],
  ],
  ruleTouch: [
    ["circle", { cx: "15", cy: "15", r: "13.5", class: "halo" }],
    ["path", gemAt(15, 15)],
  ],
} as const;

function gemAt(x: number, y: number) {
  return { d: `M${x - 2.5} ${y - 4.75}h5l2.5 3-5 6.5-5-6.5z`, class: "rule-gem" };
}

function picture(name: keyof typeof PICTURES, parent: Element): void {
  const drawing = document.createElementNS(SVG, "svg");
  drawing.setAttribute("viewBox", "0 0 30 30");
  drawing.setAttribute("class", "rule-picture");
  drawing.setAttribute("aria-hidden", "true");
  for (const [tag, attributes] of PICTURES[name]) {
    const part = document.createElementNS(SVG, tag);
    for (const [attribute, value] of Object.entries(attributes)) part.setAttribute(attribute, value);
    drawing.append(part);
  }
  parent.append(drawing);
}

export function show(levels: readonly Board[], root: HTMLElement): void {
  const key = storageKey(location.pathname);
  const progressKey = levelKey(location.pathname);
  const store = () => localStorage;
  let language = loadLanguage(store, key, navigator.language);
  let reached = loadLevel(store, progressKey, levels.length);
  const asked = askedLevel(location.pathname, location.search, levels.length);
  let level = asked ?? reached;
  const soundStore = soundKey(location.pathname);
  let soundOn = loadSound(store, soundStore);
  const audio = speaker(() => openAudio(window), soundOn, () => performance.now());
  let board: Board;
  let game: Game;
  let input: ReturnType<typeof gestures>;
  let squares: HTMLElement[];
  let maps: SVGSVGElement[];
  let pointer: number | null = null;

  root.replaceChildren();
  const bar = element("div", "bar", root);
  const hearts = element("div", "hearts", bar);
  hearts.setAttribute("role", "img");
  const label = element("div", "level", bar);
  const levelName = element("strong", "level-name", label);
  const levelTotal = element("span", "level-total", label);
  const controls = element("div", "controls", bar);
  const soundButton = element("button", "sound", controls);
  soundButton.type = "button";
  const soundMark = speakerIcon(soundButton);
  const switcher = element("button", "language", controls);
  switcher.type = "button";

  const area = element("div", "board-area", root);
  const grid = element("div", "board", area);
  grid.setAttribute("role", "group");

  const result = element("div", "result", area);
  result.setAttribute("role", "alertdialog");
  const resultTitle = element("h2", "result-title", result);
  const resultText = element("p", "result-text", result);
  const again = element("button", "again", result);
  again.type = "button";

  const row = element("div", "vaults", root);
  row.setAttribute("role", "img");
  // The row's own label already says this to a screen reader.
  const vaultCount = element("p", "vault-count", root);
  vaultCount.setAttribute("aria-hidden", "true");

  function drawBoard(): void {
    const { size } = board;
    grid.style.setProperty("--size", String(size));
    grid.replaceChildren();
    squares = board.vaultOf.map((vault, index) => {
      const square = element("div", `square vault-${vault % VAULT_COLOURS}`, grid);
      const column = index % size;
      square.setAttribute("role", "img");
      square.dataset.square = String(index);
      // A thick line wherever the neighbour belongs to another vault, so vaults show without colour.
      if (index < size || board.vaultOf[index - size] !== vault) square.classList.add("edge-top");
      if (index >= size * (size - 1) || board.vaultOf[index + size] !== vault) square.classList.add("edge-bottom");
      if (column === 0 || board.vaultOf[index - 1] !== vault) square.classList.add("edge-left");
      if (column === size - 1 || board.vaultOf[index + 1] !== vault) square.classList.add("edge-right");
      return square;
    });

    // One small map of the board per vault, so the row can be read without colour.
    row.replaceChildren();
    maps = Array.from({ length: size }, (_, vault) => {
      const map = document.createElementNS(SVG, "svg");
      map.setAttribute("viewBox", `0 0 ${size} ${size}`);
      map.setAttribute("class", `vault-map vault-${vault % VAULT_COLOURS}`);
      board.vaultOf.forEach((other, index) => {
        if (other !== vault) return;
        const part = document.createElementNS(SVG, "rect");
        part.setAttribute("x", String(index % size));
        part.setAttribute("y", String(Math.floor(index / size)));
        part.setAttribute("width", "1.05");
        part.setAttribute("height", "1.05");
        map.append(part);
      });
      row.append(map);
      return map;
    });
  }

  function start(to: number): void {
    level = to;
    board = levels[level - 1]!;
    game = newGame(board);
    input = gestures(board.size);
    pointer = null;
    drawBoard();
  }

  const rules = element("ul", "rules", root);
  const ruleItems = (["ruleVaults", "ruleLines", "ruleTouch"] as const).map((name) => {
    const item = element("li", "rule", rules);
    picture(name, item);
    return { name, text: element("span", "rule-text", item) };
  });
  const howTo = element("p", "how-to", root);

  function render(): void {
    const { size } = board;
    const texts = TEXTS[language];
    document.documentElement.lang = language;
    switcher.textContent = texts.switchTo;
    switcher.lang = language === "en" ? "de" : "en";
    switcher.setAttribute("aria-label", texts.switchLabel);
    soundButton.setAttribute("aria-label", texts.sound);
    soundButton.setAttribute("aria-pressed", String(soundOn));
    soundMark.setAttribute("d", SOUND_MARKS[soundOn ? "on" : "off"]);
    hearts.replaceChildren(
      ...[0, 1, 2].map((i) => {
        const heart = document.createElement("span");
        heart.className = i < game.hearts ? "heart" : "heart lost";
        heart.textContent = i < game.hearts ? "♥︎" : "♡︎";
        return heart;
      }),
    );
    hearts.setAttribute("aria-label", fill(texts.hearts, { count: game.hearts }));
    levelName.textContent = fill(texts.level, { level });
    levelTotal.textContent = fill(texts.levelOf, { total: levels.length });
    grid.setAttribute("aria-label", texts.board);
    squares.forEach((square, index) => {
      const state = game.squares[index]!;
      square.dataset.state = state;
      square.setAttribute(
        "aria-label",
        fill(texts.square, {
          row: Math.floor(index / size) + 1,
          column: (index % size) + 1,
          vault: board.vaultOf[index]! + 1,
          state: texts[state],
        }),
      );
    });
    const filled = vaultsWithGem(game);
    maps.forEach((map, vault) => map.classList.toggle("filled", filled[vault]));
    const count = filled.filter(Boolean).length;
    row.setAttribute("aria-label", fill(texts.vaults, { count, total: size }));
    vaultCount.textContent = fill(texts.vaultCount, { count, total: size });
    for (const { name, text } of ruleItems) text.textContent = texts[name];
    howTo.textContent = texts.howTo;
    result.hidden = game.status === "playing";
    resultTitle.textContent = game.status === "won" ? texts.wonTitle : texts.lostTitle;
    const last = level === levels.length;
    resultText.textContent =
      game.status === "lost" ? texts.lostText : last ? fill(texts.doneText, { total: levels.length }) : texts.wonText;
    again.textContent = game.status === "lost" ? texts.restart : last ? texts.fromStart : texts.next;
  }

  function make(move: Move | null): void {
    if (!move) return;
    const before = game;
    game = play(game, move);
    const sound = soundFor(before, game);
    if (sound) audio.play(sound, sound === "mark" ? newMarks(before, game) : 1);
    // Saved at the win, so closing the game on the result box loses nothing.
    if (game.status === "won" && asked === null && level === reached && level < levels.length) {
      reached = level + 1;
      saveLevel(store, progressKey, reached);
    }
    render();
  }

  function position(event: PointerEvent): [number, number] {
    const { size } = board;
    const box = grid.getBoundingClientRect();
    const inner = box.width - 2 * grid.clientLeft;
    return [
      Math.floor(((event.clientX - box.left - grid.clientLeft) / inner) * size),
      Math.floor(((event.clientY - box.top - grid.clientTop) / inner) * size),
    ];
  }

  grid.addEventListener("pointerdown", (event) => {
    // A second finger is ignored until the first one lifts.
    if (pointer !== null || event.button !== 0) return;
    pointer = event.pointerId;
    grid.setPointerCapture(pointer);
    input.down(...position(event), event.timeStamp);
  });
  grid.addEventListener("pointermove", (event) => {
    if (event.pointerId === pointer) make(input.move(...position(event)));
  });
  grid.addEventListener("pointerup", (event) => {
    if (event.pointerId !== pointer) return;
    pointer = null;
    make(input.up(event.timeStamp));
  });
  for (const type of ["pointercancel", "lostpointercapture"] as const) {
    grid.addEventListener(type, (event) => {
      if (event.pointerId !== pointer) return;
      pointer = null;
      input.cancel();
    });
  }
  // Safari zooms on a double tap in spite of touch-action; only cancelling the touch stops it. Pointer events still come.
  for (const type of ["touchstart", "touchend"] as const) {
    grid.addEventListener(type, (event) => event.preventDefault(), { passive: false });
  }
  grid.addEventListener("contextmenu", (event) => event.preventDefault());
  switcher.addEventListener("click", () => {
    language = language === "en" ? "de" : "en";
    saveLanguage(store, key, language);
    render();
  });
  soundButton.addEventListener("click", () => {
    soundOn = !soundOn;
    saveSound(store, soundStore, soundOn);
    audio.turn(soundOn);
    audio.unlock();
    render();
  });
  // Capture, so sound is unlocked before the board acts on the same touch. The board's taps never become clicks.
  for (const type of ["pointerup", "touchend", "click"] as const) {
    document.addEventListener(type, () => audio.unlock(), { capture: true });
  }
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") audio.close();
  });
  window.addEventListener("pagehide", () => audio.close());
  function go(to: number): void {
    start(to);
    render();
  }
  again.addEventListener("click", () => {
    if (game.status !== "won") return go(level);
    // After the last level the run starts over, and only then does the stored level go back.
    if (level === levels.length && asked === null) saveLevel(store, progressKey, (reached = 1));
    go(level === levels.length ? 1 : level + 1);
  });
  go(level);
}

===== FILE: glitzdoku/src/texts/de.ts =====

import type { Texts } from "./en.ts";

export const de: Texts = {
  ruleVaults: "In jedem Tresor liegt genau ein Edelstein.",
  ruleLines: "In jeder Zeile und Spalte liegt nur ein Edelstein.",
  ruleTouch: "Edelsteine berühren sich nie, auch nicht an den Ecken.",
  howTo: "Tippen: markieren. Ziehen: mehrere markieren. Doppelt tippen: Edelstein setzen.",
  hearts: "Übrige Herzen: {count}",
  vaults: "Tresore mit Edelstein: {count} von {total}",
  vaultCount: "{count} von {total} Tresoren",
  board: "Spielfeld",
  square: "Zeile {row}, Spalte {column}, Tresor {vault}: {state}",
  empty: "leer",
  marked: "markiert",
  gem: "Edelstein",
  wrong: "falscher Edelstein",
  wonTitle: "Gelöst!",
  wonText: "Jeder Edelstein liegt richtig.",
  fromStart: "Wieder ab Level 1",
  next: "Nächstes Level",
  doneText: "Du hast alle {total} Level gelöst.",
  level: "Level {level}",
  levelOf: "von {total}",
  lostTitle: "Keine Herzen mehr",
  lostText: "Die Tresore bleiben diesmal zu.",
  restart: "Neu starten",
  sound: "Ton",
  switchTo: "English",
  switchLabel: "Switch to English",
};

===== FILE: glitzdoku/src/texts/en.ts =====

export const en = {
  ruleVaults: "Every vault holds exactly one gem.",
  ruleLines: "Each row and column holds only one gem.",
  ruleTouch: "Gems never touch, not even at a corner.",
  howTo: "Tap to mark. Drag to mark several. Double-tap to place a gem.",
  hearts: "Hearts left: {count}",
  vaults: "Vaults with a gem: {count} of {total}",
  vaultCount: "{count} of {total} vaults",
  board: "Board",
  square: "Row {row}, column {column}, vault {vault}: {state}",
  empty: "empty",
  marked: "marked",
  gem: "gem",
  wrong: "wrong gem",
  wonTitle: "Solved!",
  wonText: "Every gem is in its place.",
  fromStart: "Start again from level 1",
  next: "Next level",
  doneText: "You solved all {total} levels.",
  level: "Level {level}",
  levelOf: "of {total}",
  lostTitle: "No hearts left",
  lostText: "The vaults stay shut this time.",
  restart: "Restart",
  sound: "Sound",
  switchTo: "Deutsch",
  switchLabel: "Auf Deutsch wechseln",
};

export type Texts = typeof en;

===== FILE: glitzdoku/src/texts/texts.test.ts =====

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { de } from "./de.ts";
import { en } from "./en.ts";

test("every text exists in English and German", () => {
  assert.deepEqual(Object.keys(de).sort(), Object.keys(en).sort());
  for (const [language, texts] of Object.entries({ en, de })) {
    for (const [key, text] of Object.entries(texts)) assert.ok(text.trim(), `${language}.${key} is empty`);
  }
});

test("both languages fill in the same placeholders", () => {
  const holes = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();
  for (const key of Object.keys(en) as (keyof typeof en)[]) assert.deepEqual(holes(de[key]), holes(en[key]), key);
});

test("the page says in both languages that it needs JavaScript", () => {
  const html = readFileSync(join(import.meta.dirname, "..", "..", "web", "index.html"), "utf8");
  const notice = html.match(/<noscript>(.*?)<\/noscript>/s)?.[1] ?? "";
  assert.match(notice, /<p lang="en">[^<]+<\/p>/);
  assert.match(notice, /<p lang="de">[^<]+<\/p>/);
});

===== FILE: glitzdoku/src/no-tracking.test.ts =====

// Product rule: the game never tracks players and never sends or loads anything elsewhere (AGENTS.md).
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

const root = join(import.meta.dirname, "..");
const shipped = ["src", "web", "web-holding"]
  .flatMap((folder) => readdirSync(join(root, folder), { recursive: true, encoding: "utf8" })
    .map((name) => join(folder, name)))
  .filter((path) => /\.(ts|js|html|css|svg|json|webmanifest)$/.test(path) && !path.endsWith(".test.ts"));

// The SVG namespace is a name, not an address that gets loaded.
const OUTSIDE = /(?:https?:)?\/\/(?!www\.w3\.org\/2000\/svg)[a-z0-9-]+\.[a-z]{2,}/i;
const SENDS = /\b(?:fetch|XMLHttpRequest|sendBeacon|WebSocket|EventSource|RTCPeerConnection)\b/;
// Offline play needs `fetch` in this one file, to answer for the site's own files. Everything else stays banned there.
const OFFLINE = join("src", "service-worker.ts");
const SENDS_OFFLINE = new RegExp(SENDS.source.replace("fetch|", ""));

test("shipped files name no outside address and use nothing that sends data", () => {
  assert.ok(shipped.includes(join("src", "main.ts")) && shipped.includes(join("web", "index.html")));
  for (const path of shipped) {
    const text = readFileSync(join(root, path), "utf8");
    assert.doesNotMatch(text, OUTSIDE, path);
    assert.doesNotMatch(text, path === OFFLINE ? SENDS_OFFLINE : SENDS, path);
  }
});

test("the page tells the browser to block every outside connection", () => {
  const html = readFileSync(join(root, "web", "index.html"), "utf8");
  const policy = html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)?.[1] ?? "";
  const rules = policy.split(";").map((rule) => rule.trim());
  assert.ok(rules.includes("default-src 'none'"));
  assert.ok(rules.includes("connect-src 'none'"));
  for (const rule of rules) assert.match(rule, /^[a-z-]+ '(?:none|self)'$/);
});

test("the check itself catches an outside address and a sending call", () => {
  assert.match('<script src="https://stats.example.com/a.js">', OUTSIDE);
  assert.match('<img src="//cdn.example.com/a.png">', OUTSIDE);
  assert.match("navigator.sendBeacon(url)", SENDS);
  assert.match("fetch(url)", SENDS);
  assert.match("navigator.sendBeacon(url)", SENDS_OFFLINE);
  assert.doesNotMatch("fetch(event.request)", SENDS_OFFLINE);
});

===== FILE: glitzdoku/web/index.html =====

<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <!-- The browser itself refuses anything this page tries to load from, or send to, another place. -->
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; manifest-src 'self'; worker-src 'self'; connect-src 'none'; form-action 'none'; base-uri 'none'">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="robots" content="noindex">
  <meta name="theme-color" content="#1b1626">
  <title>Glitzdoku</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <main>
    <h1>Glitzdoku</h1>
    <div id="game"></div>
    <noscript><p lang="en">This game needs JavaScript.</p><p lang="de">Dieses Spiel braucht JavaScript.</p></noscript>
  </main>
  <script type="module" src="main.js"></script>
</body>
</html>

===== FILE: glitzdoku/web/style.css =====

:root {
  color-scheme: dark;
  --background: #1b1626;
  --text: #f2f4f7;
  --line: #f2f4f7;
}
* { box-sizing: border-box; }
/* Safari on iPhone may zoom on a double tap of any element that does not say otherwise, so every element does. */
* { touch-action: manipulation; }
.board, .board * { touch-action: none; }
body {
  margin: 0;
  min-height: 100dvh;
  display: grid;
  place-items: center;
  background: var(--background);
  color: var(--text);
  font-family: system-ui, sans-serif;
  text-align: center;
}
main {
  width: min(100%, 30rem, max(20rem, 100dvh - 18rem));
  padding: max(0.5rem, env(safe-area-inset-top)) max(0.5rem, env(safe-area-inset-right)) max(0.5rem, env(safe-area-inset-bottom)) max(0.5rem, env(safe-area-inset-left));
}
h1 { margin: 0 0 0.25rem; font-size: 1.4rem; letter-spacing: 0.05em; }
button {
  min-height: 2.75rem;
  padding: 0 1rem;
  border: 1px solid #8a7fa8;
  border-radius: 0.6rem;
  background: #2c2540;
  color: var(--text);
  font: inherit;
  cursor: pointer;
}
.bar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.4rem; }
.level { display: flex; flex-direction: column; min-width: 3.5rem; line-height: 1.2; font-size: 0.95rem; }
.level-total { font-size: 0.75rem; color: #bcb4d0; }
.controls { display: flex; gap: 0.25rem; }
.sound { display: grid; place-items: center; width: 2.75rem; padding: 0; }
.sound-picture { width: 1.5rem; height: 1.5rem; }
.sound-picture .speaker { fill: currentColor; }
.sound-picture .sound-mark { fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; }
.language { padding: 0 0.5rem; }
.hearts { display: flex; gap: 0.1rem; font-size: 1.6rem; color: #ff5d7a; }
.heart.lost { color: #8a7fa8; }

.board-area { position: relative; }
.board {
  display: grid;
  grid-template-columns: repeat(var(--size), minmax(0, 1fr));
  aspect-ratio: 1;
  border: 2px solid var(--line);
  border-radius: 4px;
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
  -webkit-tap-highlight-color: transparent;
  cursor: pointer;
}
.square {
  position: relative;
  min-width: 0;
  min-height: 0;
  background: var(--vault);
  border: 1px solid rgb(0 0 0 / 30%);
}
/* Whole pixels: Chromium rounds 1.5px down to 1px, the same as a grid line. */
.edge-top { border-top: 2px solid var(--line); }
.edge-bottom { border-bottom: 2px solid var(--line); }
.edge-left { border-left: 2px solid var(--line); }
.edge-right { border-right: 2px solid var(--line); }

.vault-0 { --vault: #5b3a8e; }
.vault-1 { --vault: #1f5f8b; }
.vault-2 { --vault: #1d6f63; }
.vault-3 { --vault: #55752f; }
.vault-4 { --vault: #8a6d1f; }
.vault-5 { --vault: #9a5327; }
.vault-6 { --vault: #8e3346; }
.vault-7 { --vault: #7d3a78; }
.vault-8 { --vault: #3f4aa0; }
.vault-9 { --vault: #5a6474; }

.square::after { content: ""; position: absolute; }
.square[data-state="marked"]::after,
.square[data-state="wrong"]::after {
  inset: 30%;
  background:
    linear-gradient(45deg, transparent 42%, currentColor 42% 58%, transparent 58%),
    linear-gradient(-45deg, transparent 42%, currentColor 42% 58%, transparent 58%);
}
.square[data-state="marked"] { color: rgb(255 255 255 / 75%); }
.square[data-state="wrong"] { color: #ff8095; animation: flash 0.7s ease-out; }
.square[data-state="wrong"]::after { inset: 18%; }
.square[data-state="gem"]::after {
  inset: 14%;
  background: linear-gradient(160deg, #ffffff, #9be7ff 45%, #4aa8e8);
  clip-path: polygon(25% 8%, 75% 8%, 100% 38%, 50% 96%, 0 38%);
  animation: pop 0.45s ease-out;
}
@keyframes pop {
  0% { transform: scale(0.2); }
  70% { transform: scale(1.25); filter: brightness(1.4); }
  100% { transform: scale(1); }
}
@keyframes flash {
  0%, 50% { background: #ff2d55; }
  25%, 75% { background: var(--vault); }
}

.result {
  position: absolute;
  inset: 50% 8% auto;
  transform: translateY(-50%);
  padding: 0.75rem 1rem 1rem;
  border: 2px solid var(--line);
  border-radius: 1rem;
  background: rgb(27 22 38 / 94%);
  /* Late enough for the last gem or heart to be seen. */
  animation: appear 0.3s 0.6s both;
}
@keyframes appear { from { opacity: 0; visibility: hidden; } }
.result[hidden] { display: none; }
.result h2 { margin: 0.25rem 0; }
.result p { margin: 0 0 0.75rem; }

.vaults { display: flex; justify-content: center; gap: 0.25rem; margin: 0.25rem 0 0; }
.vault-map {
  flex: 1;
  min-width: 0;
  /* A board with few vaults must not grow maps so tall that the rules leave a small screen. */
  max-width: 2rem;
  aspect-ratio: 1;
  padding: 2px;
  border: 1px solid #4a4163;
  border-radius: 4px;
  fill: #8a7fa8;
}
.vault-map.filled { fill: #ffffff; background: var(--vault); border: 2px solid var(--line); padding: 1px; }
.vault-count { margin: 0 0 0.25rem; font-size: 0.75rem; line-height: 1.2; color: #bcb4d0; }
.rules { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0.35rem; margin: 0; padding: 0; list-style: none; font-size: 0.75rem; line-height: 1.25; }
.rule { display: flex; flex-direction: column; align-items: center; gap: 0.2rem; hyphens: auto; }
.rule-picture { width: 2.25rem; height: 2.25rem; }
.rule-picture .shape { fill: var(--vault); stroke: var(--line); stroke-width: 1.5; stroke-linejoin: round; }
.rule-picture .beam { fill: #9be7ff; opacity: 0.45; }
.rule-picture .halo { fill: rgb(155 231 255 / 18%); stroke: #9be7ff; stroke-width: 1; }
.rule-picture .rule-gem { fill: #9be7ff; }
.how-to { margin: 0.4rem 0 0; font-size: 0.8rem; color: #bcb4d0; }

@media (prefers-reduced-motion: reduce) {
  .square { animation: none !important; }
  .square::after { animation: none !important; }
  .result { animation: none; }
}

===== FILE: glitzdoku/web/manifest-test.webmanifest =====

{
  "name": "Glitzdoku Test",
  "short_name": "Glitzdoku Test",
  "start_url": "./",
  "scope": "./",
  "display": "standalone",
  "background_color": "#1b1626",
  "theme_color": "#1b1626",
  "icons": [
    {
      "src": "icons/icon-test-192.png",
      "sizes": "192x192",
      "type": "image/png"
    },
    {
      "src": "icons/icon-test-512.png",
      "sizes": "512x512",
      "type": "image/png"
    }
  ]
}

===== FILE: glitzdoku/web/manifest.webmanifest =====

{
  "name": "Glitzdoku",
  "short_name": "Glitzdoku",
  "start_url": "./",
  "scope": "./",
  "display": "standalone",
  "background_color": "#1b1626",
  "theme_color": "#1b1626",
  "icons": [
    {
      "src": "icons/icon-192.png",
      "sizes": "192x192",
      "type": "image/png"
    },
    {
      "src": "icons/icon-512.png",
      "sizes": "512x512",
      "type": "image/png"
    }
  ]
}

===== FILE: glitzdoku/web-holding/index.html =====

<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; form-action 'none'; base-uri 'none'">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex">
  <title>Glitzdoku</title>
  <style>
    :root { color-scheme: dark; }
    body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #1b1626; color: #f2f4f7; font-family: system-ui, sans-serif; text-align: center; }
  </style>
</head>
<body>
  <main>
    <h1>Glitzdoku</h1>
    <p>Nothing to play here yet.</p>
  </main>
</body>
</html>

===== FILE: glitzdoku/browser-checks/offline.check.ts =====

// Home Screen files and offline play in Chromium and in WebKit: no server, a changed build, and both versions at once.
import assert from "node:assert/strict";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { chromium, devices, webkit, type Browser, type Page } from "playwright";
import { stamp } from "../scripts/stamp.ts";
import { levels } from "../src/boards/levels.ts";
import { parseBoard } from "../src/rules/board.ts";
import { findSolutions } from "../src/rules/solver.ts";
import { en } from "../src/texts/en.ts";
import { serve } from "./serve.ts";

const DIST = join(import.meta.dirname, "..", "dist");
const solution = findSolutions(parseBoard(levels[0]!))[0]!;

const cacheNames = (page: Page) => page.evaluate(async () => (await caches.keys()).sort());
const heading = (page: Page) => page.locator("h1").textContent();

async function visit(page: Page, url: string): Promise<void> {
  await page.goto(url, { waitUntil: "networkidle" });
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => {}));
}

// Waits until the new copy is the only one: the old one is deleted when the new worker takes over.
async function replaced(page: Page, old: string): Promise<void> {
  const deadline = Date.now() + 10_000;
  let names = await cacheNames(page);
  while (names.length !== 1 || names[0] === old) {
    assert.ok(Date.now() < deadline, `the old copy is still there: ${names}`);
    await page.waitForTimeout(100);
    names = await cacheNames(page);
  }
}

async function solve(page: Page): Promise<void> {
  for (const gem of solution) {
    const square = page.locator(`[data-square="${gem}"]`);
    await square.tap();
    await square.tap();
  }
  assert.equal(await page.locator(".result-title").textContent(), en.wonTitle);
}

async function inFolder(run: (folder: string) => Promise<void>): Promise<void> {
  const folder = mkdtempSync(join(tmpdir(), "glitzdoku-"));
  try {
    cpSync(DIST, folder, { recursive: true });
    await run(folder);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}

function change(folder: string, heading: string): void {
  const file = join(folder, "index.html");
  writeFileSync(file, readFileSync(file, "utf8").replace(/<h1>.*<\/h1>/, `<h1>${heading}</h1>`));
  stamp(folder);
}

for (const [name, engine] of Object.entries({ chromium, webkit })) {
  async function withPage(check: (page: Page, browser: Browser) => Promise<void>): Promise<void> {
    const browser = await engine.launch();
    try {
      const page = await (await browser.newContext({ ...devices["iPhone 15"], locale: "en-NZ" })).newPage();
      const errors: string[] = [];
      // The game calls two taps a double tap by the time between them, which a slow machine stretches. Stop that clock.
      await page.addInitScript(() => Object.defineProperty(Event.prototype, "timeStamp", { get: () => 0 }));
      page.on("pageerror", (error) => errors.push(String(error)));
      page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
      await check(page, browser);
      assert.deepEqual(errors, []);
    } finally {
      await browser.close();
    }
  }

  test(`${name}: after one visit the game loads and is solved with no server`, () =>
    withPage(async (page) => {
      const site = await serve();
      await visit(page, site.url);
      site.close();
      await assert.rejects(fetch(site.url), "the server is still answering");
      await page.goto(`${site.url}?level=85`, { waitUntil: "load" });
      assert.equal(await page.locator(".level-name").textContent(), "Level 85", "the level link does not open offline");
      await page.goto(site.url, { waitUntil: "load" });
      await solve(page);
      await page.reload({ waitUntil: "load" });
      assert.equal(await page.locator(".level-name").textContent(), "Level 2", "the level reached is not kept");
      const head = await page.evaluate(() => Promise.all(
        [...document.querySelectorAll<HTMLLinkElement>("link[rel=manifest], link[rel=apple-touch-icon]")]
          .map(async (link) => (await caches.match(link.href)) !== undefined)));
      assert.deepEqual(head, [true, true], "the manifest and the Home Screen icon are not kept");
    }));

  test(`${name}: a changed build replaces the stored copy`, () =>
    withPage((page) => inFolder(async (folder) => {
      const site = await serve("/test/", folder);
      try {
        await visit(page, site.url);
        const before = await cacheNames(page);
        assert.equal(before.length, 1);
        await solve(page);
        change(folder, "Changed");
        // The first start still shows the stored copy, and fetches the new one behind it.
        await page.reload({ waitUntil: "load" });
        await replaced(page, before[0]!);
        await page.reload({ waitUntil: "load" });
        assert.equal(await heading(page), "Changed");
        assert.equal(await page.locator(".level-name").textContent(), "Level 2", "an update lost the level reached");
        site.close();
        await page.reload({ waitUntil: "load" });
        assert.equal(await heading(page), "Changed");
      } finally {
        site.close();
      }
    })));

  test(`${name}: the test version and the released game keep their own files, language and name`, () =>
    withPage((page) => inFolder(async (folder) => {
      cpSync(DIST, join(folder, "test"), { recursive: true });
      change(join(folder, "test"), "Test build");
      const site = await serve("/", folder);
      try {
        await visit(page, site.url);
        await page.locator(".language").click();
        // The released game's worker is in charge of /test/ until the test version has its own, and must let it through.
        await visit(page, `${site.url}test/`);
        assert.equal(await heading(page), "Test build");
        assert.equal(await page.locator("html").getAttribute("lang"), "en");
        const names = await cacheNames(page);
        assert.deepEqual(names.map((cache) => cache.split(":")[1]), ["/", "/test/"]);
        const installed = () => page.evaluate(() =>
          document.querySelector('meta[name="apple-mobile-web-app-title"]')!.getAttribute("content"));
        assert.equal(await installed(), "Glitzdoku Test");
        site.close();
        await page.goto(site.url, { waitUntil: "load" });
        assert.equal(await heading(page), "Glitzdoku");
        assert.equal(await page.locator("html").getAttribute("lang"), "de");
        assert.equal(await installed(), "Glitzdoku");
        await page.goto(`${site.url}test/`, { waitUntil: "load" });
        assert.equal(await heading(page), "Test build");
        assert.deepEqual(await cacheNames(page), names);
      } finally {
        site.close();
      }
    })));
}

===== FILE: glitzdoku/browser-checks/page.check.ts =====

// Opens the built page in Chromium and in WebKit, the engine inside Safari, at desktop and iPhone size.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { chromium, devices, webkit } from "playwright";
import { levels } from "../src/boards/levels.ts";
import { serve } from "./serve.ts";

let site: Awaited<ReturnType<typeof serve>>;
before(async () => { site = await serve(); });
after(() => site.close());

for (const [name, engine] of Object.entries({ chromium, webkit })) {
  for (const [size, device] of [["desktop", {}], ["iPhone", devices["iPhone 15"]]] as const) {
    test(`${name}, ${size}: the page starts without errors and talks to no other site`, async () => {
      const browser = await engine.launch();
      try {
        const page = await (await browser.newContext(device)).newPage();
        const errors: string[] = [];
        const elsewhere: string[] = [];
        page.on("pageerror", (error) => errors.push(String(error)));
        page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
        page.on("requestfailed", (request) => errors.push(`failed: ${request.url()}`));
        page.on("response", (response) => { if (response.status() >= 400) errors.push(`${response.status()}: ${response.url()}`); });
        page.on("request", (request) => { if (!request.url().startsWith(site.url)) elsewhere.push(request.url()); });
        await page.goto(site.url, { waitUntil: "networkidle" });
        assert.equal(await page.title(), "Glitzdoku");
        assert.equal(await page.locator(".square").count(), levels[0]!.vaults.length ** 2);
        const width = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
        assert.ok(width[0]! <= width[1]!, `the page is wider than the screen: ${width}`);
        assert.deepEqual(errors, []);
        assert.deepEqual(elsewhere.filter((url) => !url.endsWith("/favicon.ico")), []);
      } finally {
        await browser.close();
      }
    });
  }
}

===== FILE: glitzdoku/browser-checks/play.check.ts =====

// Plays the built game in Chromium and in WebKit: taps, drags, gems, hearts, win, loss and both languages.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { chromium, devices, webkit, type Browser, type BrowserContextOptions, type Page } from "playwright";
import { levels } from "../src/boards/levels.ts";
import { parseBoard } from "../src/rules/board.ts";
import { findSolutions, inLineOrTouching } from "../src/rules/solver.ts";
import { de } from "../src/texts/de.ts";
import { en } from "../src/texts/en.ts";
import { serve } from "./serve.ts";

// Most checks play the last level, a 10 x 10 board, as if it had been reached.
const board = parseBoard(levels.at(-1)!);
const solution = findSolutions(board)[0]!;
const solutionOf = (level: number) => findSolutions(parseBoard(levels[level - 1]!))[0]!;
const LEVEL_KEY = "glitzdoku:/test/:level:3";
const wrong = [...board.vaultOf.keys()].filter((square) => !solution.includes(square));
const SHOTS = process.env.SHOTS;
const PHONE = devices["iPhone 15"];

let site: Awaited<ReturnType<typeof serve>>;
before(async () => { site = await serve(); });
after(() => site.close());

async function centre(page: Page, square: number): Promise<{ x: number; y: number }> {
  const box = (await page.locator(`[data-square="${square}"]`).boundingBox())!;
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

async function tap(page: Page, square: number, touch: boolean): Promise<void> {
  const { x, y } = await centre(page, square);
  if (touch) await page.touchscreen.tap(x, y);
  else await page.mouse.click(x, y);
}

async function place(page: Page, square: number, touch: boolean): Promise<void> {
  await tap(page, square, touch);
  await tap(page, square, touch);
}

const state = (page: Page, square: number) => page.locator(`[data-square="${square}"]`).getAttribute("data-state");
const states = (page: Page, squares: number[]) => Promise.all(squares.map((square) => state(page, square)));
const heartsLeft = (page: Page) => page.locator(".heart:not(.lost)").count();
// Longer than the time in which a second tap counts as a double tap.
const pause = (page: Page) => page.waitForTimeout(450);

async function open(
  browser: Browser, options: BrowserContextOptions, errors: string[], stored: string | null = String(levels.length),
): Promise<Page> {
  const page = await (await browser.newContext(options)).newPage();
  // Only when nothing is stored yet, so that a reload keeps what the game itself saved.
  if (stored !== null) await page.addInitScript(([key, value]) => {
    if (localStorage.getItem(key!) === null) localStorage.setItem(key!, value!);
  }, [LEVEL_KEY, stored]);
  page.on("pageerror", (error) => errors.push(String(error)));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  await page.goto(site.url, { waitUntil: "networkidle" });
  return page;
}

for (const [name, engine] of Object.entries({ chromium, webkit })) {
  async function run(
    options: BrowserContextOptions, check: (page: Page, browser: Browser) => Promise<void>, stored?: string | null,
  ) {
    const browser = await engine.launch();
    const errors: string[] = [];
    try {
      await check(await open(browser, options, errors, stored), browser);
      assert.deepEqual(errors, []);
    } finally {
      await browser.close();
    }
  }

  test(`${name}: each rule's picture shows what the rule says`, () =>
    run(PHONE, async (page) => {
      const shown = await page.locator(".rule").evaluateAll(([vaults, lines, touch]) => {
        const all = (rule: Element, part: string) => [...rule.querySelectorAll<SVGGeometryElement>(part)];
        const middle = (part: SVGGeometryElement) => {
          const box = part.getBBox();
          return new DOMPoint(box.x + box.width / 2, box.y + box.height / 2);
        };
        const gem = middle(all(lines!, ".rule-gem")[0]!);
        const ringed = middle(all(touch!, ".rule-gem")[0]!);
        const halo = middle(all(touch!, ".halo")[0]!);
        return {
          gemsPerVault: all(vaults!, ".shape").map((shape) => all(vaults!, ".rule-gem").filter((g) => shape.isPointInFill(middle(g))).length),
          beams: all(lines!, ".beam").map((beam) => {
            const box = beam.getBBox();
            return [beam.isPointInFill(gem), Math.max(box.width, box.height)];
          }),
          ringAroundGem: [halo.x === ringed.x, Math.abs(halo.y - ringed.y) < 1],
          texts: [vaults!, lines!, touch!].map((rule) => rule.querySelector(".rule-text")!.textContent),
        };
      });
      assert.deepEqual(shown, {
        gemsPerVault: [1, 1],
        beams: [[true, 30], [true, 30]],
        ringAroundGem: [true, true],
        texts: [en.ruleVaults, en.ruleLines, en.ruleTouch],
      });
    }));

  for (const [size, device, touch] of [["desktop", {}, false], ["iPhone", PHONE, true]] as const) {
    test(`${name}, ${size}: tap marks and unmarks, double tap places, the board is won and replayed`, () =>
      run(device, async (page) => {
        const first = wrong[0]!;
        await tap(page, first, touch);
        assert.equal(await state(page, first), "marked");
        await pause(page);
        await tap(page, first, touch);
        assert.equal(await state(page, first), "empty");
        for (const gem of solution) await place(page, gem, touch);
        // The box is still fading in, so its button must not take a tap yet.
        assert.equal(await page.locator(".again").isVisible(), false);
        await page.locator(".again").waitFor({ state: "visible" });
        assert.deepEqual(await states(page, solution), solution.map(() => "gem"));
        assert.equal(await page.locator(".vault-map.filled").count(), board.size);
        assert.equal(await page.locator(".vault-count").textContent(), `${board.size} of ${board.size} vaults`);
        assert.equal(await page.locator(".result-title").textContent(), en.wonTitle);
        await page.locator(".again").click();
        assert.equal(await page.locator(".result").isVisible(), false);
        assert.equal(await page.locator('.square:not([data-state="empty"])').count(), 0);
      }));

    test(`${name}, ${size}: three wrong gems cost three hearts and the game restarts`, () =>
      run(device, async (page) => {
        for (const [i, square] of wrong.slice(0, 3).entries()) {
          await place(page, square, touch);
          assert.equal(await state(page, square), "wrong");
          assert.equal(await heartsLeft(page), 2 - i);
        }
        assert.equal(await page.locator(".result-title").textContent(), en.lostTitle);
        await page.locator(".again").click();
        assert.equal(await heartsLeft(page), 3);
        assert.equal(await state(page, wrong[0]!), "empty");
      }));
  }

  test(`${name}: a win leads to the next level, which is kept after a reload, and there is no way back`, () =>
    run(PHONE, async (page) => {
      const squares = () => page.locator(".square").count();
      const title = () => page.locator(".level-name").textContent();
      const sizeOf = (level: number) => levels[level - 1]!.vaults.length;
      assert.equal(await title(), "Level 1");
      assert.equal(await squares(), sizeOf(1) ** 2);
      // While a board is played there are two buttons, sound and language: no way back and no hint.
      assert.deepEqual(await page.locator("button:visible").evaluateAll((all) => all.map((b) => b.className)), ["sound", "language"]);
      for (const gem of solutionOf(1)) await place(page, gem, true);
      await page.locator(".again").waitFor({ state: "visible" });
      assert.equal(await page.locator(".again").textContent(), en.next);
      await page.locator(".again").tap();
      assert.equal(await title(), "Level 2");
      assert.equal(await page.locator(".vault-map").count(), sizeOf(2));
      assert.equal(await page.locator(".vault-count").textContent(), `0 of ${sizeOf(2)} vaults`);
      await page.reload({ waitUntil: "networkidle" });
      assert.equal(await title(), "Level 2");
      // The gestures must follow the board's size: the square below the first one.
      await tap(page, sizeOf(2), true);
      assert.equal(await state(page, sizeOf(2)), "marked");
    }, null));

  // The last level before the board grows, so that the gestures have a new size to follow without a reload.
  const grows = levels.findIndex((data, i) => i > 0 && data.vaults.length > levels[i - 1]!.vaults.length);
  test(`${name}: taps land on the right square when the next level has a bigger board`, () =>
    run(PHONE, async (page) => {
      for (const gem of solutionOf(grows)) await place(page, gem, true);
      await page.locator(".again").waitFor({ state: "visible" });
      await page.locator(".again").tap();
      const size = levels[grows]!.vaults.length;
      assert.ok(size > levels[grows - 1]!.vaults.length);
      assert.equal(await page.locator(".square").count(), size ** 2);
      // The second square of the second row: a column count left over from the smaller board would miss it.
      await tap(page, size + 1, true);
      assert.equal(await state(page, size + 1), "marked");
      const corner = size * size - 1;
      await tap(page, corner, true);
      assert.equal(await state(page, corner), "marked");
      assert.equal(await page.locator('.square[data-state="marked"]').count(), 2);
    }, String(grows)));

  test(`${name}: after the last level the game says that all are solved and offers level 1 again`, () =>
    run(PHONE, async (page) => {
      for (const gem of solution) await place(page, gem, true);
      await page.locator(".again").waitFor({ state: "visible" });
      assert.equal(await page.locator(".result-text").textContent(), en.doneText.replace("{total}", String(levels.length)));
      assert.equal(await page.locator(".again").textContent(), en.fromStart);
      // Closing the game on this box keeps the last level; only the button starts over.
      await page.reload({ waitUntil: "networkidle" });
      assert.equal(await page.locator(".level-name").textContent(), `Level ${levels.length}`);
      for (const gem of solution) await place(page, gem, true);
      await page.locator(".again").waitFor({ state: "visible" });
      await page.locator(".again").tap();
      assert.equal(await page.locator(".level-name").textContent(), "Level 1");
      await page.reload({ waitUntil: "networkidle" });
      assert.equal(await page.locator(".level-name").textContent(), "Level 1");
    }));

  test(`${name}: a stored level that makes no sense, or from an earlier set of boards, starts at level 1`, () =>
    run(PHONE, async (page) => {
      assert.equal(await page.locator(".level-name").textContent(), "Level 1");
      await page.evaluate(() => {
        localStorage.removeItem("glitzdoku:/test/:level:3");
        localStorage.setItem("glitzdoku:/test/:level", "7");
        localStorage.setItem("glitzdoku:/test/:level:2", "9");
      });
      await page.reload({ waitUntil: "networkidle" });
      assert.equal(await page.locator(".level-name").textContent(), "Level 1");
    }, "999"));

  test(`${name}: on the test version ?level opens a late level, and winning it changes no saved level`, () =>
    run(PHONE, async (page) => {
      const title = () => page.locator(".level-name").textContent();
      await page.goto(`${site.url}?level=85`, { waitUntil: "networkidle" });
      assert.equal(await title(), "Level 85");
      for (const gem of solutionOf(85)) await place(page, gem, true);
      await page.locator(".again").waitFor({ state: "visible" });
      await page.locator(".again").tap();
      assert.equal(await title(), "Level 86");
      await page.goto(site.url, { waitUntil: "networkidle" });
      assert.equal(await title(), "Level 3");
      // Also when the asked level is the one reached, and when it is the last one.
      for (const level of [3, levels.length]) {
        await page.goto(`${site.url}?level=${level}`, { waitUntil: "networkidle" });
        for (const gem of solutionOf(level)) await place(page, gem, true);
        await page.locator(".again").waitFor({ state: "visible" });
        await page.locator(".again").tap();
        await page.goto(site.url, { waitUntil: "networkidle" });
        assert.equal(await title(), "Level 3", `after winning level ${level}`);
      }
    }, "3"));

  test(`${name}: the main address ignores ?level`, async () => {
    const released = await serve("/");
    const browser = await engine.launch();
    try {
      const page = await (await browser.newContext(PHONE)).newPage();
      await page.goto(`${released.url}?level=85`, { waitUntil: "networkidle" });
      assert.equal(await page.locator(".level-name").textContent(), "Level 1");
    } finally {
      await browser.close();
      released.close();
    }
  });

  test(`${name}: on a small phone the rules stay on the first screen, at level 1 and the last level, in German`, async () => {
    for (const level of [1, levels.length]) {
      await run({ ...PHONE, viewport: { width: 375, height: 553 }, locale: "de-DE" }, async (page) => {
        const bottom = await page.locator(".rules").evaluate((rules) => rules.getBoundingClientRect().bottom);
        assert.ok(bottom <= 553, `level ${level}: the rules end at ${bottom}`);
      }, String(level));
    }
  });

  // No engine here zooms as an iPhone does, so this checks the two things that stop it, not the zoom itself.
  test(`${name}: a double tap on the board is closed to the browser's zoom`, () =>
    run(PHONE, async (page) => {
      const open = await page.locator(".square").first().evaluate((square) => ({
        actions: [...new Set([...document.querySelectorAll(".board, .board *")].map((e) => getComputedStyle(e).touchAction))],
        left: ["touchstart", "touchend"].filter((type) => square.dispatchEvent(new Event(type, { bubbles: true, cancelable: true }))),
        rest: [...document.querySelectorAll("body *")].filter((e) => getComputedStyle(e).touchAction === "auto").length,
      }));
      assert.deepEqual(open, { actions: ["none"], left: [], rest: 0 });
    }));

  test(`${name}: a right gem crosses off its row, its column and its neighbours`, () =>
    run(PHONE, async (page) => {
      const gem = solution[0]!;
      await place(page, gem, true);
      const out = [...board.vaultOf.keys()].filter((square) => square !== gem && inLineOrTouching(board.size, gem, square));
      assert.equal(await page.locator('.square[data-state="marked"]').count(), out.length);
      assert.deepEqual(await states(page, out), out.map(() => "marked"));
    }));

  test(`${name}: a thick line separates two vaults, and only two vaults`, () =>
    run(PHONE, async (page) => {
      const line = (square: number, side: "right" | "bottom") =>
        page.locator(`[data-square="${square}"]`).evaluate(
          (node, property) => parseFloat(getComputedStyle(node).getPropertyValue(property)), `border-${side}-width`);
      for (const [side, step] of [["right", 1], ["bottom", board.size]] as const) {
        const inside = [...board.vaultOf.keys()].filter((square) =>
          side === "right" ? square % board.size < board.size - 1 : square < board.size * (board.size - 1));
        const apart = inside.find((square) => board.vaultOf[square] !== board.vaultOf[square + step])!;
        const together = inside.find((square) => board.vaultOf[square] === board.vaultOf[square + step])!;
        const [thick, thin] = [await line(apart, side), await line(together, side)];
        assert.ok(thick >= 2 * thin, `${side}: ${thick} between vaults, ${thin} inside one`);
      }
    }));

  test(`${name}: a mouse drag marks one line and never unmarks`, () =>
    run({}, async (page) => {
      await tap(page, 22, false);
      await pause(page);
      const from = await centre(page, 20);
      const to = await centre(page, 35);
      await page.mouse.move(from.x, from.y);
      await page.mouse.down();
      await page.mouse.move(from.x + 40, from.y);
      await page.mouse.move(to.x, to.y, { steps: 3 });
      await page.mouse.up();
      assert.deepEqual(await states(page, [20, 21, 22, 23, 24, 25]), Array(6).fill("marked"));
      assert.deepEqual(await states(page, [26, 30, 35]), Array(3).fill("empty"));
    }));

  test(`${name}: the language follows the device, switches and is kept after a reload`, () =>
    run({ ...PHONE, locale: "de-DE" }, async (page) => {
      assert.equal(await page.locator(".rule").first().textContent(), de.ruleVaults);
      assert.equal(await page.locator("html").getAttribute("lang"), "de");
      assert.equal(await page.locator(".vault-count").textContent(), `0 von ${board.size} Tresoren`);
      await page.locator(".language").click();
      assert.equal(await page.locator(".rule").first().textContent(), en.ruleVaults);
      await page.reload({ waitUntil: "networkidle" });
      assert.equal(await page.locator(".rule").first().textContent(), en.ruleVaults);
    }));

  test(`${name}: blocked storage does not stop the game`, () =>
    run(PHONE, async (page) => {
      await page.addInitScript(() => {
        Object.defineProperty(window, "localStorage", { get: () => { throw new Error("blocked"); } });
      });
      await page.reload({ waitUntil: "networkidle" });
      await page.locator(".language").click();
      assert.equal(await page.locator(".rule").first().textContent(), de.ruleVaults);
      await tap(page, 0, true);
      assert.equal(await state(page, 0), "marked");
    }));

  test(`${name}: at 320 points wide the page fits, in both languages`, () =>
    run({ ...PHONE, viewport: { width: 320, height: 568 } }, async (page) => {
      for (let language = 0; language < 2; language++) {
        const width = await page.evaluate(() => document.documentElement.scrollWidth);
        assert.ok(width <= 320, `the page is ${width} points wide`);
        const grid = (await page.locator(".board").boundingBox())!;
        assert.ok(Math.abs(grid.width - grid.height) < 1, `the board is not square: ${grid.width} x ${grid.height}`);
        await page.locator(".language").click();
      }
    }));

  // No error check here: WebKit's screenshot adds its own style, which the page's security rule rightly refuses.
  if (SHOTS) test(`${name}: screenshots for the pull request`, async () => {
    const browser = await engine.launch();
    try {
      for (const locale of ["en-NZ", "de-DE"]) {
        const page = await open(browser, { ...PHONE, locale }, []);
        const file = (screen: string) => `${SHOTS}/${name}-${locale.slice(0, 2)}-${screen}.png`;
        for (const gem of solution.slice(0, 3)) await place(page, gem, true);
        await place(page, wrong[0]!, true);
        await tap(page, wrong[5]!, true);
        await page.waitForTimeout(1200);
        await page.screenshot({ path: file("playing") });
        for (const gem of solution.slice(3)) await place(page, gem, true);
        await page.waitForTimeout(1200);
        await page.screenshot({ path: file("won") });
        await page.locator(".again").click();
        for (const square of wrong.slice(0, 3)) await place(page, square, true);
        await page.waitForTimeout(1200);
        await page.screenshot({ path: file("lost") });
      }
    } finally {
      await browser.close();
    }
  });
}

// WebKit offers no way to send a finger drag, so the real touch drag is checked in Chromium only.
test("chromium, iPhone: a finger drag marks a column and the page does not scroll", async () => {
  const browser = await chromium.launch();
  try {
    const errors: string[] = [];
    const page = await open(browser, { ...PHONE, viewport: { width: 393, height: 500 } }, errors);
    const touch = await page.context().newCDPSession(page);
    const from = await centre(page, 3);
    const to = await centre(page, 53);
    await touch.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [from] });
    for (let step = 1; step <= 6; step++) {
      const point = { x: from.x, y: from.y + ((to.y - from.y) * step) / 6 };
      await touch.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [point] });
    }
    await touch.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    assert.deepEqual(await states(page, [3, 13, 23, 33, 43, 53]), Array(6).fill("marked"));
    assert.equal(await page.evaluate(() => window.scrollY), 0);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
});

===== FILE: glitzdoku/browser-checks/serve.ts =====

// Serves dist/ under a sub-folder, as /test is on the real site, so an absolute path in the page fails here too.
// The release is at the root instead: serve("/"). Like the real site, it lets the browser keep a file for 10 minutes.
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { extname, join, normalize } from "node:path";

const DIST = join(import.meta.dirname, "..", "dist");
const TYPES: Record<string, string> = {
  ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png",
  ".webmanifest": "application/manifest+json",
};

export async function serve(folder: "/test/" | "/" = "/test/", root = DIST): Promise<{ url: string; close: () => void }> {
  const server = createServer(async (request, response) => {
    const path = new URL(request.url ?? "/", "http://localhost").pathname;
    if (path === "/favicon.ico") return void response.writeHead(204).end();
    let file = normalize(path).slice(folder.length);
    if (path.endsWith("/")) file = join(file, "index.html");
    try {
      if (!path.startsWith(folder)) throw new Error(`outside ${folder}`);
      const body = await readFile(join(root, file));
      const type = TYPES[extname(file)] ?? "application/octet-stream";
      response.writeHead(200, { "content-type": type, "cache-control": "max-age=600" }).end(body);
    } catch {
      response.writeHead(404).end();
    }
  });
  await new Promise<void>((ready) => server.listen(0, "127.0.0.1", ready));
  return { url: `http://127.0.0.1:${(server.address() as AddressInfo).port}${folder}`, close: () => { server.close(); server.closeAllConnections(); } };
}

===== FILE: glitzdoku/browser-checks/sound.check.ts =====

// Records the notes the built game really starts, in the browser's own sound system. No check here can hear them.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { chromium, devices, webkit, type BrowserContextOptions, type Page } from "playwright";
import { levels } from "../src/boards/levels.ts";
import { parseBoard } from "../src/rules/board.ts";
import { findSolutions } from "../src/rules/solver.ts";
import { SOUNDS, type Sound } from "../src/screen/sound.ts";
import { de } from "../src/texts/de.ts";
import { en } from "../src/texts/en.ts";
import { serve } from "./serve.ts";

const board = parseBoard(levels[0]!);
const gems = findSolutions(board)[0]!;
const wrong = [...board.vaultOf.keys()].filter((square) => !gems.includes(square));
const SHOTS = process.env.SHOTS;
const PHONE = devices["iPhone 15"];

let site: Awaited<ReturnType<typeof serve>>;
before(async () => { site = await serve(); });
after(() => site.close());

type Recorded = { notes: number[]; opened: number };

function record(): void {
  const kept: Recorded = { notes: [], opened: 0 };
  Object.assign(window, { recorded: kept });
  const Real = window.AudioContext;
  window.AudioContext = class extends Real {
    constructor() {
      super();
      kept.opened++;
    }
  };
  const start = AudioScheduledSourceNode.prototype.start;
  AudioScheduledSourceNode.prototype.start = function (when) {
    kept.notes.push((this as OscillatorNode).frequency.value);
    start.call(this, when);
  };
}

const recorded = (page: Page) => page.evaluate(() => (window as unknown as { recorded: Recorded }).recorded);
const hz = (...sounds: Sound[]) => sounds.flatMap((sound) => SOUNDS[sound].map((note) => note.hz));
const pause = (page: Page) => page.waitForTimeout(450);

// A placed gem starts with a tap, which is an X of its own; these checks listen for what follows.
const withoutX = (notes: number[]) => notes.filter((note) => note !== SOUNDS.mark[0]!.hz);
// Any touch lets sound start; this one is away from the board.
async function wake(page: Page): Promise<void> {
  await page.locator("h1").click();
  await page.waitForTimeout(250);
}

async function drag(page: Page, from: number, to: number, step: number): Promise<void> {
  const centre = async (square: number) => {
    const box = (await page.locator(`[data-square="${square}"]`).boundingBox())!;
    return [box.x + box.width / 2, box.y + box.height / 2] as const;
  };
  await page.mouse.move(...(await centre(from)));
  await page.mouse.down();
  for (let square = from + step; square <= to; square += step) await page.mouse.move(...(await centre(square)));
  await page.mouse.up();
}

async function tap(page: Page, square: number, touch: boolean): Promise<void> {
  const box = (await page.locator(`[data-square="${square}"]`).boundingBox())!;
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
  if (touch) await page.touchscreen.tap(x, y);
  else await page.mouse.click(x, y);
}

async function place(page: Page, square: number, touch = true): Promise<void> {
  await tap(page, square, touch);
  await tap(page, square, touch);
  await page.waitForTimeout(250);
}

for (const [name, engine] of Object.entries({ chromium, webkit })) {
  async function run(options: BrowserContextOptions, check: (page: Page) => Promise<void>, prepare = record) {
    const browser = await engine.launch();
    try {
      const page = await (await browser.newContext(options)).newPage();
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(String(error)));
      page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
      await page.addInitScript(prepare);
      await page.goto(site.url, { waitUntil: "networkidle" });
      await check(page);
      assert.deepEqual(errors, []);
    } finally {
      await browser.close();
    }
  }

  // Touching only the board, as the first thing done after opening the game.
  for (const [size, device, touch] of [["desktop", {}, false], ["iPhone", PHONE, true]] as const) {
    test(`${name}, ${size}: from the first touch of the board, a right gem, a wrong gem and a win each sound`, () =>
      run(device, async (page) => {
        await place(page, gems[0]!, touch);
        assert.deepEqual(withoutX((await recorded(page)).notes), hz("gem"));
        await place(page, wrong[1]!, touch);
        assert.deepEqual(withoutX((await recorded(page)).notes), hz("gem", "wrong"));
        for (const gem of gems.slice(1)) await place(page, gem, touch);
        const between = gems.slice(1, -1).map(() => "gem" as const);
        const { notes, opened } = await recorded(page);
        assert.deepEqual(withoutX(notes), hz("gem", "wrong", ...between, "won"));
        assert.equal(opened, 1);
      }));

    test(`${name}, ${size}: a new X sounds once, and taking it away is silent`, () =>
      run(device, async (page) => {
        await wake(page);
        await tap(page, 0, touch);
        assert.deepEqual((await recorded(page)).notes, hz("mark"));
        await pause(page);
        await tap(page, 0, touch);
        assert.deepEqual((await recorded(page)).notes, hz("mark"));
      }));
  }

  test(`${name}: a drag sounds once for each square it crosses off, and not again over the same ones`, () =>
    run({}, async (page) => {
      await wake(page);
      const four = hz("mark", "mark", "mark", "mark");
      await drag(page, 0, 3, 1);
      assert.deepEqual((await recorded(page)).notes, four);
      await pause(page);
      await drag(page, 0, 3, 1);
      assert.deepEqual((await recorded(page)).notes, four);
    }));

  test(`${name}: a swipe that jumps over squares still sounds once for each new X`, () =>
    run({}, async (page) => {
      await wake(page);
      await drag(page, 0, 3, 3);
      assert.deepEqual((await recorded(page)).notes, hz("mark", "mark", "mark", "mark"));
    }));

  test(`${name}: the third wrong gem sounds the loss`, () =>
    run(PHONE, async (page) => {
      for (const square of wrong.slice(0, 3)) await place(page, square);
      assert.deepEqual(withoutX((await recorded(page)).notes), hz("wrong", "wrong", "lost"));
    }));

  // Locking the phone or switching apps hides the page; leaving it sends pagehide.
  for (const [how, putAway] of [
    ["left", () => { window.dispatchEvent(new Event("pagehide")); }],
    ["hidden", () => {
      Object.defineProperty(document, "visibilityState", { get: () => "hidden", configurable: true });
      document.dispatchEvent(new Event("visibilitychange"));
    }],
  ] as const) {
    test(`${name}: after the page was ${how}, the next gem sounds again from a new sound system`, () =>
      run(PHONE, async (page) => {
        await place(page, gems[0]!);
        await page.evaluate(putAway);
        await place(page, gems[1]!);
        const { notes, opened } = await recorded(page);
        assert.deepEqual(withoutX(notes), hz("gem", "gem"));
        assert.equal(opened, 2);
      }));
  }

  test(`${name}: the button turns sound off, it stays off after a reload, and on again`, () =>
    run(PHONE, async (page) => {
      const button = page.locator(".sound");
      assert.equal(await button.getAttribute("aria-label"), en.sound);
      assert.equal(await button.getAttribute("aria-pressed"), "true");
      await button.tap();
      assert.equal(await button.getAttribute("aria-pressed"), "false");
      await page.reload({ waitUntil: "networkidle" });
      assert.equal(await button.getAttribute("aria-pressed"), "false");
      await place(page, gems[0]!);
      await place(page, wrong[0]!);
      assert.deepEqual(await recorded(page), { notes: [], opened: 0 });
      await button.tap();
      await place(page, gems[1]!);
      const { notes, opened } = await recorded(page);
      assert.deepEqual(withoutX(notes), hz("gem"));
      assert.equal(opened, 1);
    }));

  for (const [how, prepare] of [
    ["no sound system", () => { Object.assign(window, { AudioContext: undefined }); }],
    ["a sound system that refuses to start", () => {
      window.AudioContext.prototype.resume = () => Promise.reject(new Error("refused"));
      Object.defineProperty(window.AudioContext.prototype, "state", { get: () => "suspended" });
    }],
  ] as const) {
    test(`${name}: with ${how} the board can still be won`, () =>
      run(PHONE, async (page) => {
        for (const gem of gems) await place(page, gem);
        await page.locator(".again").waitFor({ state: "visible" });
      }, prepare));
  }

  test(`${name}: at 320 points the sound button is a full touch target on one line, in both languages`, () =>
    run({ ...PHONE, viewport: { width: 320, height: 568 }, locale: "de-DE" }, async (page) => {
      for (const label of [de.sound, en.sound]) {
        assert.equal(await page.locator(".sound").getAttribute("aria-label"), label);
        const sound = (await page.locator(".sound").boundingBox())!;
        const language = (await page.locator(".language").boundingBox())!;
        assert.ok(sound.width >= 44 && sound.height >= 44, `${sound.width} x ${sound.height}`);
        assert.equal(sound.y, language.y);
        assert.ok(language.x + language.width <= 320);
        await page.locator(".language").click();
      }
    }));

  // No error check: WebKit's screenshot adds its own style, which the page's security rule rightly refuses.
  if (SHOTS) test(`${name}: screenshots for the pull request`, async () => {
    const browser = await engine.launch();
    try {
      const page = await (await browser.newContext({ ...PHONE, viewport: { width: 320, height: 568 }, locale: "de-DE" })).newPage();
      await page.goto(site.url, { waitUntil: "networkidle" });
      await page.screenshot({ path: `${SHOTS}/${name}-sound-on.png` });
      await page.locator(".sound").tap();
      await page.screenshot({ path: `${SHOTS}/${name}-sound-off.png` });
    } finally {
      await browser.close();
    }
  });
}

===== FILE: glitzdoku/package.json =====

{
  "name": "glitzdoku",
  "version": "0.0.0",
  "description": "A gem logic puzzle that runs in the browser and installs on a phone",
  "private": true,
  "license": "UNLICENSED",
  "type": "module",
  "engines": {
    "node": ">=22.18"
  },
  "scripts": {
    "build": "node scripts/build.mjs",
    "test": "tsc -p tsconfig.json && node --test \"src/**/*.test.ts\"",
    "browser-check": "npm run build && node --test \"browser-checks/**/*.check.ts\""
  },
  "devDependencies": {
    "@types/node": "26.6.12",
    "playwright": "1.66.1",
    "typescript": "7.1.2"
  }
}

===== FILE: glitzdoku/tsconfig.json =====

{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "types": ["node"],
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noUnusedLocals": true,
    "erasableSyntaxOnly": true,
    "verbatimModuleSyntax": true,
    "rewriteRelativeImportExtensions": true,
    "noEmit": true
  },
  "include": ["src", "browser-checks", "scripts/*.ts"]
}

===== FILE: glitzdoku/tsconfig.build.json =====

{
  "extends": "./tsconfig.json",
  "compilerOptions": { "noEmit": false, "outDir": "dist", "rootDir": "src", "types": [] },
  "include": ["src"],
  "exclude": ["src/**/*.test.ts", "src/**/*.fixtures.ts"]
}

===== FILE: glitzdoku/.github/workflows/game.yml =====

# Type check, quick tests, build, and the built page in Chromium and WebKit, on every PR that changes code.
# Reads no secrets. The container brings Node and both browsers; its version must match `playwright` in package.json.
name: game
on:
  pull_request:
    paths-ignore: ["**/*.md", "docs/**", "reviews/**"]
  push:
    branches: [main]
    paths-ignore: ["**/*.md", "docs/**", "reviews/**"]
concurrency:
  group: ${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: ${{ github.event_name == 'pull_request' }}
permissions:
  contents: read
jobs:
  build-and-test:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    container: mcr.microsoft.com/playwright:v1.66.1-noble
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - name: Install the pinned tools
        run: npm ci --ignore-scripts
      - name: Type check and quick tests
        run: npm test
      - name: Build, then open the page in Chromium and WebKit
        run: npm run browser-check

===== FILE: glitzdoku/README.md =====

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

None.

## Secrets

`FACTORY_BOARD_TOKEN` (GitHub repository secret, for the Factory board). Nothing else.

## Working on it

Rules: [AGENTS.md](AGENTS.md) and [docs/FactoryRules.md](docs/FactoryRules.md). Claude instructions: [docs/ClaudeInstructions.md](docs/ClaudeInstructions.md). Status: [STATUS.md](STATUS.md). Handover: [docs/Handover.md](docs/Handover.md).

## Licence

No licence is given: you may read the code, but not reuse it. Three skill pages carry their own MIT licence ([skills/THIRD_PARTY.md](skills/THIRD_PARTY.md)).

===== FILE: glitzdoku/docs/Handover.md =====

# Glitzdoku: handover

Current state, next step and decisions waiting for Juan: [STATUS.md](../STATUS.md).

## How the website is published

`publish` (Actions, Run workflow, from `main`) sets the whole site at once: the root shows a release tag or the holding page, and `/test` shows one commit from `main` or nothing. Juan's go for the build covers runs that change only `/test`; the first release at the root needs his own yes. To take a version offline, run it again without it. Opened copies still play.

Settings, Pages holds the address, not a file. It needs one record where the domain is managed: `CNAME`, host `glitzdoku`, answer `jpgquant.github.io`. To retire the game, delete that record before turning Pages off, so nobody claims it.

## GitHub settings that no file shows

Set by Claude on 1 Jan 2027 with Juan's yes, after checking every file, commit, issue, pull request, comment and run log for secrets, personal details and other games' names. Changing one is red.

- **Public repository.** Merged branches are deleted automatically.
- **Actions policy** `board and merge-gate events` (Settings, Actions, Policies). GitHub blocks the `pull_request_target` trigger in public repositories. This policy allows it for `board.yml` and `merge-gate.yml` only, which never run a pull request's code. New triggers there need adding to the policy.
- **Collaborators only** may open issues and pull requests (Settings, General, Features), so strangers cannot start those two workflows.
- **Ruleset** `main is gated`: GitHub refuses a merge to `main` without green `checks` and `merge-gate`. Nobody can bypass it.
- **Pages** publishes from GitHub Actions, at `glitzdoku.jpgaifactory.com`.

## Taking it over

| Item | What to do | Notes for this product |
|---|---|---|
| Repo access | Add them as a collaborator, or they fork the repo | Public repo `jpgquant/jpgGlitzdoku` |
| Data | None | Only the language, level reached and sound choice are kept, on the device |
| Secrets | They create their own; never share Juan's | `FACTORY_BOARD_TOKEN` only |
| Board | Their own GitHub Project and `FACTORY_BOARD_TOKEN`, or remove `board.yml` | Juan's token has only the `project` scope, because this repo is public, and expires after 90 days |
| Codex review | They connect the repo in their own Codex settings | Reads `## Code Review Rules` in `AGENTS.md` |
| Claude | Their own Claude project with the text in `docs/ClaudeInstructions.md` | Memory does not move; the repo does |
| Stage reviews | `reviews/` in this repo (D-018) | `skills/stage-review.md` |
| Machines | Any computer with Node; an iPhone for the final checks | See README, Machines |
| Address | Their own domain, or the free `github.io` address | `glitzdoku.jpgaifactory.com` belongs to Juan |

===== FILE: glitzdoku/docs/profile.yaml =====

# Project profile: Glitzdoku. Onboarded 1 Jan 2027 (skills/onboard-project.md).
name: Glitzdoku
repo: jpgquant/jpgGlitzdoku
purpose: Gem logic puzzle for phone and computer, in English and German, that installs on the Home Screen and works offline
stack:
  language: TypeScript, the board drawn as web page elements, no game engine
  package: npm; TypeScript, Node types and Playwright to build and test only, nothing inside the game
  targets: Safari on iPhone, Safari and Chrome on Mac
  app_install: web app manifest and service worker
  hosting: GitHub Pages at glitzdoku.jpgaifactory.com; test version at /test
  scripts: scripts/build.mjs builds the page; scripts/publish-site.sh assembles the website
instruction_files: [AGENTS.md, CLAUDE.md, docs/FactoryRules.md, docs/ClaudeInstructions.md]
vision: docs/ProjectVision.md
roadmap: docs/Roadmap.md
status: STATUS.md
build: npm run build
test_levels:
  quick: npm test
  browser: npm run browser-check (Chromium and WebKit, in the Playwright container)
test_gate:
  docs_only: CI checks
  code: CI types, quick tests, build and browser checks
  screen: the same plus a screenshot in the PR
ci:
  per_pr: checks (repo checks), game (build-and-test)
  budget: free once the repository is public, before day 1; until then the private allowance
merge_mode: trusted
approver: reviewer   # trial (D-065): a separate reviewer thread approves what is not on Juan's list
risk_level: low      # a mistake is annoying: no accounts, no payments, no player data
# Read by tools/merge_check.py from the base branch; the product repo keeps a copy in docs/profile.yaml.
required_checks: [checks, build-and-test]
docs_only_checks: [checks]   # game.yml skips these paths, so build-and-test may be absent only then
docs_only_paths: ["*.md", "docs/*", "reviews/*"]
role: senior web game developer (TypeScript) and test engineer
models:
  project_chat: Claude Opus, medium effort (Coordinator)
  threads: Claude Sonnet, medium effort (Threads), the coder
  reviewer: Claude Opus, medium effort; high for plans, publishing, security and disagreements
  high_effort: triage of the outside review, hard debugging, red-tier rules (Claude tells Juan first, D-019)
docs_site: no
claude_project: jpgGlitzdoku
skills: factory copies (plan-request, metrics-block, stage-review, ci-on-a-budget, diagrams, test-driven-development, systematic-debugging, verification-before-completion, research-article, project-reviewer); domain browser-game-testing
gate_reviews: one ChatGPT review in S2 (S2.2, D-028) covers both stages; S1 waived (Juan, 1 Jan 2027)
red_tier_paths:   # what can put a version online
  - ".github/workflows/*"
  - "scripts/*publish*"
manual_gate_paths: []
amber_paths:   # outside code comes in here
  - "package.json"
  - "package-lock.json"
saved_result_paths: ["reviews/*answers*.md"]   # the reviewer's own words (D-055)
red_rules: [the start of the build, the first release on the main address, making the repository public, the address record for glitzdoku.jpgaifactory.com]   # no file of their own
manual_gates: [S1.5 Juan tries the test version on his iPhone and Mac, S2.4 he solves the board on each device]
forbidden: [tracking or sending player data, ads, names or art or sounds or levels copied from another game, personal details in this public repository]

===== FILE: glitzdoku/docs/FactoryRules.md =====

# Factory rules

The JPGAIFactory rules this product follows, so the repo works on its own (D-014). The master is JPGAIFactory `AGENTS.md`. Do not change this file here: a rule change comes as an update PR from the factory, which Juan merges. Copied from JPGAIFactory commit `33a570a` on 1 Jan 2027.

## This product

- Merge mode: `trusted` (section 4 below says what it allows).
- Red-tier paths and Code Review Rules: this repo's `AGENTS.md`.
- How Claude talks to Juan: `docs/ClaudeInstructions.md`, the text pasted into this product's Claude project.

## Roles

- Juan: product owner. Priorities, approvals, stage acceptance, and merges as section 4 says.
- Claude: builder. Plans, code, tests, PRs with the metrics block (time and extra spend).
- Codex: reviews every PR using `## Code Review Rules` in this repo's `AGENTS.md`.

<!-- shared-rules:start -->

## 3. Risk tiers

| Tier | Examples | Rule |
| --- | --- | --- |
| Green | Docs, tests, refactors, bug fixes and features inside an approved issue | Build it and open a PR |
| Amber | New dependency, interface or schema change, new tool, work outside the issue, a rule change Juan decided | One-screen plan first; approved once (section 4) |
| Red | Spending, new accounts or services, credentials, permissions, deploys, weaker safety rules, merges outside a project's merge mode, repo settings; any path listed as red in a project profile or product `AGENTS.md` | Juan approves explicitly every time; add extra tests |

When unsure, use the higher tier. An approval covers the step it names, not later ones.

## 4. Hard limits

- Never place, route or simulate-then-send a live trading order. Never touch live account credentials or account IDs.
- Never put secrets in a repo: no keys, tokens, passwords, account numbers or licensed data. The pre-commit hook (`tools/githooks`) and CI scan for them; a hit is fixed, never bypassed.
- Never push to `main`. Work on a branch, open a PR, and push before every session ends.
- Protected files: `AGENTS.md`, `CLAUDE.md`, `docs/FactoryRules.md`, `docs/profile.yaml`, `skills/`, `reviewer/`, `.github/`, `.claude/`, `tests/`, `tools/githooks/`, `tools/merge_check.py`, `tools/metrics.py`, `tools/check_repo.py`, `projects/*.yaml`. Never weaken CI, skip or delete a test, or change a protected file except in a PR whose title starts with `rules:`.
- Merges follow the project's `merge_mode` (D-014). `strict`: Juan merges every PR. `trusted`: Claude merges only with `tools/merge_check.py --merge` (D-046), which needs, on the head commit: a green `merge-gate` status, required CI succeeded, Codex finished with no findings, not a draft; an amber PR or path links Juan's own `Plan approved` comment. No profile means `strict`; a broken one always fails. A red, unsure-tier, protected-path, saved-result or manual-gate PR also needs Juan's own PR comment `Approve <commit>`; a new push cancels it. Any other way of merging breaks this rule; GitHub Free cannot enforce it on private repos. A board column is never permission to merge.
- Juan is not asked twice (D-065). What he decided in chat or on a card, Claude records as a PR comment `Juan decided <commit>` with a `Decision:` link. Where the profile says `approver: reviewer`, a separate reviewer thread approves for him (`skills/project-reviewer.md`). Both settle amber plans and protected files in amber PRs, never red work, an unsure tier or the merge check's `LOCKED` files.
- A backtest or demo is never evidence of profitability.
- One roadmap step per thread, with its own issue and PRs; the next step gets a new thread.
- After a PR's second review with findings, stop and ask the reviewer, or Juan.
- One thread runs at a time, plus the reviewer's. Running several sessions, rereading finished code or repeating a long check needs Juan's OK first.

<!-- shared-rules:end -->

## How work flows

1. Issue with outcome, done-when and tier. Titles start with the stage or step label (`S2`, `S2.1`).
2. Plan first for amber and red; build on a branch, tests first where possible.
3. Run the checks and paste the real output before claiming anything works.
4. PR with the template and metrics block. `Closes #n` for the step issue (D-016). Draft while building; `@codex review` after new pushes. A PR that changes a protected file also gets a plain-words summary comment: short bullets per file group.
5. Merge per section 4. Claude notes each merge it makes in the thread at once; the weekly metrics issue lists them all. A PR that changes behaviour updates its docs and diagrams.
6. Each stage ends with an independent ChatGPT review, prepared by this product's own Claude project in `reviews/<stage>-<date>/` here with `skills/stage-review.md` and `tools/review_bundle.py` (D-018). Claude triages it at high effort, telling Juan first (D-019), then Juan accepts the stage.

===== FILE: glitzdoku/skills/stage-review.md =====

# Stage review (independent ChatGPT review at a stage gate)

Use when a stage's last build step is merged (D-010), without being asked, or when Juan asks: "external review" or "review this phase" means the stage just finished; "review the whole project" means everything. Unclear: ask on a card. Each repo runs its own reviews (D-018).

Tier: green to prepare; findings are tiered one by one.

**A release stays a GitHub draft until its review is triaged**, or Juan's waiver is recorded (D-040). Target the reviewed commit; publishing tags it.

## Where it lives

One folder per review: `reviews/<stage>-<date>/` in a product repo, `reviews/<project>/<stage>-<date>/` in JPGAIFactory.

| File | Who writes it | What |
| --- | --- | --- |
| `review.md` | Claude | The packet and the four prompts. |
| `files.txt` | Claude | `<repo>:<path or glob>` per line. Never answer keys, data or licensed files. |
| `bundle.md` | `tools/review_bundle.py` | `review.md` on top, then every listed file. Never edited. |
| `answers-part1.md` to `-part4.md` | ChatGPT, committed itself | Its four answers (D-028). |
| `triage.md` | Claude | The triage (below). |
| `recheck-<n>.md` | ChatGPT | Its re-check of the fixes, round n. |

## Make the bundle

```
cd ~/Development/<repo>
D=reviews/<stage>-<date>
python3 tools/review_bundle.py --repo <repo>=. --list $D/files.txt --packet $D/review.md --out $D/bundle.md
```

It refuses files that look like secrets. Limit: 400 KB. Open a PR from the review branch with `Part of #<stage gate issue>`, and subscribe to it, so ChatGPT's push wakes Claude.

A review PR changes only `reviews/`; the merge check fails anything else. `STATUS.md` and roadmap changes go in a follow-up PR after the triage (exception to D-036).

## Juan's step

In a fresh ChatGPT chat, GitHub app on, his chosen model, Juan pastes:

```
Using the GitHub app, open <folder>/bundle.md in jpgquant/<repo> on the branch <review branch>. Read it in full and follow the instructions at its top. Write each part into its own file in <folder>/ on that branch: answers-part1.md to answers-part4.md, one commit each, message "review: ChatGPT answers part N". Never touch another file, branch or pull request.
```

If it stops early, Juan types `continue`. If it cannot write, he pastes and Claude commits.

## Check ChatGPT's commits

They show Juan as author. Before triage, revert any change outside the review folder and tell Juan.

## Triage

High effort (D-019): tell Juan first, back to medium after. Check every finding at the snapshot commit. Each gets fix, record, dispute or skip in `triage.md`, with what was checked and the tier. Fixes go in their own PRs. Report serious, preventable ones ("Save the lesson", `systematic-debugging.md`).

## Re-check

If fixes were made, Claude gives one prompt for the same chat: read `triage.md` and the fix PRs, then write `recheck-<n>.md` with the same rules. At most 3 rounds. A skipped or disputed high finding, or a third round, goes to Juan on a card. Juan accepts the stage after triage. Link the folder from the step.

===== FILE: glitzdoku/src/boards/levels.ts =====

// The order in which the boards are played. Written by scripts/make-levels.ts.
import type { BoardData } from "../rules/board.ts";
import { board as level001 } from "./level-001.ts";
import { board as level002 } from "./level-002.ts";
import { board as level003 } from "./level-003.ts";
import { board as level004 } from "./level-004.ts";
import { board as level005 } from "./level-005.ts";
import { board as level006 } from "./level-006.ts";
import { board as level007 } from "./level-007.ts";
import { board as level008 } from "./level-008.ts";
import { board as level009 } from "./level-009.ts";
import { board as level010 } from "./level-010.ts";
import { board as level011 } from "./level-011.ts";
import { board as level012 } from "./level-012.ts";
import { board as level013 } from "./level-013.ts";
import { board as level014 } from "./level-014.ts";
import { board as level015 } from "./level-015.ts";
import { board as level016 } from "./level-016.ts";
import { board as level017 } from "./level-017.ts";
import { board as level018 } from "./level-018.ts";
import { board as level019 } from "./level-019.ts";
import { board as level020 } from "./level-020.ts";
import { board as level021 } from "./level-021.ts";
import { board as level022 } from "./level-022.ts";
import { board as level023 } from "./level-023.ts";
import { board as level024 } from "./level-024.ts";
import { board as level025 } from "./level-025.ts";
import { board as level026 } from "./level-026.ts";
import { board as level027 } from "./level-027.ts";
import { board as level028 } from "./level-028.ts";
import { board as level029 } from "./level-029.ts";
import { board as level030 } from "./level-030.ts";
import { board as level031 } from "./level-031.ts";
import { board as level032 } from "./level-032.ts";
import { board as level033 } from "./level-033.ts";
import { board as level034 } from "./level-034.ts";
import { board as level035 } from "./level-035.ts";
import { board as level036 } from "./level-036.ts";
import { board as level037 } from "./level-037.ts";
import { board as level038 } from "./level-038.ts";
import { board as level039 } from "./level-039.ts";
import { board as level040 } from "./level-040.ts";
import { board as level041 } from "./level-041.ts";
import { board as level042 } from "./level-042.ts";
import { board as level043 } from "./level-043.ts";
import { board as level044 } from "./level-044.ts";
import { board as level045 } from "./level-045.ts";
import { board as level046 } from "./level-046.ts";
import { board as level047 } from "./level-047.ts";
import { board as level048 } from "./level-048.ts";
import { board as level049 } from "./level-049.ts";
import { board as level050 } from "./level-050.ts";
import { board as level051 } from "./level-051.ts";
import { board as level052 } from "./level-052.ts";
import { board as level053 } from "./level-053.ts";
import { board as level054 } from "./level-054.ts";
import { board as level055 } from "./level-055.ts";
import { board as level056 } from "./level-056.ts";
import { board as level057 } from "./level-057.ts";
import { board as level058 } from "./level-058.ts";
import { board as level059 } from "./level-059.ts";
import { board as level060 } from "./level-060.ts";
import { board as level061 } from "./level-061.ts";
import { board as level062 } from "./level-062.ts";
import { board as level063 } from "./level-063.ts";
import { board as level064 } from "./level-064.ts";
import { board as level065 } from "./level-065.ts";
import { board as level066 } from "./level-066.ts";
import { board as level067 } from "./level-067.ts";
import { board as level068 } from "./level-068.ts";
import { board as level069 } from "./level-069.ts";
import { board as level070 } from "./level-070.ts";
import { board as level071 } from "./level-071.ts";
import { board as level072 } from "./level-072.ts";
import { board as level073 } from "./level-073.ts";
import { board as level074 } from "./level-074.ts";
import { board as level075 } from "./level-075.ts";
import { board as level076 } from "./level-076.ts";
import { board as level077 } from "./level-077.ts";
import { board as level078 } from "./level-078.ts";
import { board as level079 } from "./level-079.ts";
import { board as level080 } from "./level-080.ts";
import { board as level081 } from "./level-081.ts";
import { board as level082 } from "./level-082.ts";
import { board as level083 } from "./level-083.ts";
import { board as level084 } from "./level-084.ts";
import { board as level085 } from "./level-085.ts";
import { board as level086 } from "./level-086.ts";
import { board as level087 } from "./level-087.ts";
import { board as level088 } from "./level-088.ts";
import { board as level089 } from "./level-089.ts";
import { board as level090 } from "./level-090.ts";
import { board as level091 } from "./level-091.ts";
import { board as level092 } from "./level-092.ts";
import { board as level093 } from "./level-093.ts";
import { board as level094 } from "./level-094.ts";
import { board as level095 } from "./level-095.ts";
import { board as level096 } from "./level-096.ts";
import { board as level097 } from "./level-097.ts";
import { board as level098 } from "./level-098.ts";
import { board as level099 } from "./level-099.ts";
import { board as level100 } from "./level-100.ts";

export const levels: readonly BoardData[] = [
  level001, level002, level003, level004, level005, level006, level007, level008, level009, level010,
  level011, level012, level013, level014, level015, level016, level017, level018, level019, level020,
  level021, level022, level023, level024, level025, level026, level027, level028, level029, level030,
  level031, level032, level033, level034, level035, level036, level037, level038, level039, level040,
  level041, level042, level043, level044, level045, level046, level047, level048, level049, level050,
  level051, level052, level053, level054, level055, level056, level057, level058, level059, level060,
  level061, level062, level063, level064, level065, level066, level067, level068, level069, level070,
  level071, level072, level073, level074, level075, level076, level077, level078, level079, level080,
  level081, level082, level083, level084, level085, level086, level087, level088, level089, level090,
  level091, level092, level093, level094, level095, level096, level097, level098, level099, level100,
];

===== FILE: glitzdoku/src/boards/level-001.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "ECAAB",
    "ECCBB",
    "ECCDE",
    "EEEDE",
    "EEEEE",
  ],
};

===== FILE: glitzdoku/src/boards/level-002.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "AAAAA",
    "BBAAA",
    "DDCCA",
    "DDEAA",
    "DDEAA",
  ],
};

===== FILE: glitzdoku/src/boards/level-003.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "ABCCC",
    "ABBBC",
    "DDEEC",
    "DDEEE",
    "EEEEE",
  ],
};

===== FILE: glitzdoku/src/boards/level-004.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "BBAAA",
    "BBBBC",
    "BBDCC",
    "EEDEE",
    "EEEEE",
  ],
};

===== FILE: glitzdoku/src/boards/level-005.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "AAAAA",
    "AAABA",
    "CAABD",
    "CAEBD",
    "CAEEE",
  ],
};

===== FILE: glitzdoku/src/boards/level-006.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "BBBAA",
    "BBBAA",
    "BBCCD",
    "BBDDD",
    "BEEDD",
  ],
};

===== FILE: glitzdoku/src/boards/level-007.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "BBAAC",
    "BBBCC",
    "BBBBC",
    "BDDBB",
    "DDDEE",
  ],
};

===== FILE: glitzdoku/src/boards/level-008.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "AAAAC",
    "ABBCC",
    "DCCCC",
    "DCCCC",
    "DEECC",
  ],
};

===== FILE: glitzdoku/src/boards/level-009.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "BBAAB",
    "CBBBB",
    "CCBBB",
    "CCDDB",
    "CEEDB",
  ],
};

===== FILE: glitzdoku/src/boards/level-010.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "BDACD",
    "BDACD",
    "DDCCD",
    "DDDDD",
    "DEEEE",
  ],
};

===== FILE: glitzdoku/src/boards/level-011.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "DDBBAA",
    "DDDBBE",
    "CCDDDE",
    "CDDEEE",
    "CCEEEE",
    "CFFEEE",
  ],
};

===== FILE: glitzdoku/src/boards/level-012.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "AAAADD",
    "BBCCDD",
    "EEECDD",
    "EEFFDD",
    "EEFFFD",
    "EEFFFF",
  ],
};

===== FILE: glitzdoku/src/boards/level-013.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "AABBBB",
    "CABBBB",
    "CABBBB",
    "CADDBB",
    "CAEEEE",
    "FFFEEE",
  ],
};

===== FILE: glitzdoku/src/boards/level-014.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "BAAAAA",
    "BAEEEA",
    "BCCEDA",
    "BCEEDD",
    "FEEEED",
    "FFEEED",
  ],
};

===== FILE: glitzdoku/src/boards/level-015.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "DBAACC",
    "DBBBCC",
    "DDCCCC",
    "DDDDEC",
    "DDDDEC",
    "DFFDDD",
  ],
};

===== FILE: glitzdoku/src/boards/level-016.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "BBBAAA",
    "BBBBAC",
    "BBBBAC",
    "DDBBAA",
    "DBBEAE",
    "DFFEEE",
  ],
};

===== FILE: glitzdoku/src/boards/level-017.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "AAAAAA",
    "FFAABB",
    "FCAAAA",
    "FCEAAD",
    "FFEEFD",
    "FFFFFD",
  ],
};

===== FILE: glitzdoku/src/boards/level-018.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "AABBBB",
    "DABEBB",
    "DCCEBE",
    "DECEEE",
    "EEEEEF",
    "EFFFFF",
  ],
};

===== FILE: glitzdoku/src/boards/level-019.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "AAAAAA",
    "BBCAAA",
    "EBCAAA",
    "EBDDDA",
    "EEEEDF",
    "EEEEFF",
  ],
};

===== FILE: glitzdoku/src/boards/level-020.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "DDDDAA",
    "BBBDCC",
    "EEEDCF",
    "EEDDFF",
    "EDDFFF",
    "EEFFFF",
  ],
};

===== FILE: glitzdoku/src/boards/level-021.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "BBCCAA",
    "BBECCC",
    "EBECCC",
    "EEECCD",
    "EFEECD",
    "FFEEEE",
  ],
};

===== FILE: glitzdoku/src/boards/level-022.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "BBAAAC",
    "BBACCC",
    "EDACCC",
    "EDDCCC",
    "EEDFCC",
    "DDDFCC",
  ],
};

===== FILE: glitzdoku/src/boards/level-023.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "CACCCC",
    "CACBBC",
    "CCCCCD",
    "FFFCCD",
    "FFFEEF",
    "FFFFFF",
  ],
};

===== FILE: glitzdoku/src/boards/level-024.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "AAAAEE",
    "AAABBE",
    "CCCEEE",
    "CDDEEE",
    "FFDFEE",
    "FFFFEE",
  ],
};

===== FILE: glitzdoku/src/boards/level-025.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "GGGCCAA",
    "GGGBCCC",
    "GDGBCEC",
    "GDEEEEE",
    "GFEFEEE",
    "GFFFFEE",
    "GFEEEEE",
  ],
};

===== FILE: glitzdoku/src/boards/level-026.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "CAAAAAA",
    "CABBAAA",
    "CAFFAAA",
    "FFFFFFD",
    "GGEFFFD",
    "GGEGFFF",
    "GGGGFFF",
  ],
};

===== FILE: glitzdoku/src/boards/level-027.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "AAAAAAA",
    "BBAAAAC",
    "BAAAACC",
    "DAAAGEC",
    "DDFGGEG",
    "GFFGGGG",
    "GGGGGGG",
  ],
};

===== FILE: glitzdoku/src/boards/level-028.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "BBBAAAA",
    "BBBBAAC",
    "BDDAAAC",
    "BBDDDAC",
    "FBDDDEC",
    "FBDDDEE",
    "DDDDGGG",
  ],
};

===== FILE: glitzdoku/src/boards/level-029.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "AAAAAAA",
    "BBAAEEE",
    "DDAACCE",
    "DAAAECE",
    "DDAAEEE",
    "DDDDEEF",
    "GGGGFFF",
  ],
};

===== FILE: glitzdoku/src/boards/level-030.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "BBBAAAA",
    "BBBBAAA",
    "BEBBBCC",
    "EEBBDDC",
    "EEBFFFC",
    "EFFFFFF",
    "FFFFFGG",
  ],
};

===== FILE: glitzdoku/src/boards/level-031.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "AACCBBB",
    "CCCCCBB",
    "CCCCCBB",
    "CCCCEDB",
    "CCGEEDB",
    "FGGGGGB",
    "FFGGGGG",
  ],
};

===== FILE: glitzdoku/src/boards/level-032.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "CAADDDD",
    "CABBDDD",
    "CCBDDDD",
    "EEEGDDD",
    "EEEGGGD",
    "GGEGGFF",
    "GGGGGGG",
  ],
};

===== FILE: glitzdoku/src/boards/level-033.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "AAAAAAA",
    "AAAABBB",
    "DDAABCC",
    "DFAEBEE",
    "DFEEEEE",
    "FFEEEEE",
    "FFGGEEE",
  ],
};

===== FILE: glitzdoku/src/boards/level-034.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "AAAAGGG",
    "ABBCGGG",
    "EEBCCGG",
    "DEEEEEG",
    "DEEFFEG",
    "EEFFFFG",
    "EEFFGGG",
  ],
};

===== FILE: glitzdoku/src/boards/level-035.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "CCBBBAA",
    "CBBBBBD",
    "CCBBBBD",
    "CCBDDDD",
    "FEEDGGD",
    "FFFDDGG",
    "DDDDDDG",
  ],
};

===== FILE: glitzdoku/src/boards/level-036.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "AAAAAAA",
    "ADBBCAA",
    "DDDCCAA",
    "DDDDDAE",
    "FFDDDDE",
    "FDDGGGE",
    "GGGGGEE",
  ],
};

===== FILE: glitzdoku/src/boards/level-037.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "DAACCCB",
    "DDCCCBB",
    "DDCCBBE",
    "DDFFEEE",
    "DDFEEEE",
    "DDFDEGE",
    "DDDDEGE",
  ],
};

===== FILE: glitzdoku/src/boards/level-038.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "AAAAAAC",
    "BBAECCC",
    "BBBECCC",
    "BDDEECC",
    "EEEEECC",
    "FGGGEEC",
    "FGGGEEE",
  ],
};

===== FILE: glitzdoku/src/boards/level-039.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "DDBBBBC",
    "DDBBAAC",
    "DDDBBAC",
    "DAAAAAA",
    "DDAEAAA",
    "FDFEAAA",
    "FFFFGGA",
  ],
};

===== FILE: glitzdoku/src/boards/level-040.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "CBBBAAA",
    "CBCBBBB",
    "CCCCBEB",
    "CCDEEEE",
    "CFDDEGE",
    "CFCCGGE",
    "CCCCGEE",
  ],
};

===== FILE: glitzdoku/src/boards/level-041.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "BBBBBAC",
    "GGBCCAC",
    "GGBBCCC",
    "GEFCCDD",
    "GEFFFFF",
    "GEGFFFF",
    "GGGFFFF",
  ],
};

===== FILE: glitzdoku/src/boards/level-042.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "AAAABBB",
    "CABBBBB",
    "CAAEEEB",
    "CEAEEDB",
    "EEEEDDB",
    "GGEBFFB",
    "GGEBBBB",
  ],
};

===== FILE: glitzdoku/src/boards/level-043.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "BBBBAABB",
    "DBBBBBBB",
    "DDDCCCBB",
    "DDDDBBBB",
    "EEFDDDDB",
    "HFFDHHGG",
    "HHHHHHGG",
    "HHHHHHGG",
  ],
};

===== FILE: glitzdoku/src/boards/level-044.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "CAAAAAAA",
    "CGGBBDDD",
    "CCGDDDFD",
    "ECGGDDFF",
    "EGGGDDDF",
    "GGGFFFFF",
    "GGGGFGFF",
    "HHHGGGGG",
  ],
};

===== FILE: glitzdoku/src/boards/level-045.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "CCCCCCCA",
    "CBBDCCAA",
    "CCDDCCCC",
    "CCDDEEEE",
    "FCDDFEEE",
    "FDDFFFFF",
    "FFFFFFGG",
    "FFFHHHGG",
  ],
};

===== FILE: glitzdoku/src/boards/level-046.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "CCCCCAAA",
    "CCCCCBBA",
    "CCCCCDDD",
    "CCCEDDDD",
    "CFFEDGDD",
    "HFEEGGDD",
    "HHGGGGDD",
    "HHGDDDDD",
  ],
};

===== FILE: glitzdoku/src/boards/level-047.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "CCAAABBB",
    "CCCCBBBF",
    "CCCCCCCF",
    "CDDFFCCF",
    "EEDFFFFF",
    "GGGFGFFF",
    "GGGGGFFF",
    "GGGHHHFF",
  ],
};

===== FILE: glitzdoku/src/boards/level-048.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "BAAAAFFF",
    "BBBBFFCF",
    "DBEBFFCF",
    "DBEFFFCF",
    "EEEEFFCF",
    "EEGEHHFF",
    "HHGEHHFH",
    "HHHHHHHH",
  ],
};

===== FILE: glitzdoku/src/boards/level-049.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "DDEEEECA",
    "DDDDBECA",
    "FDDDBECC",
    "FFDDEEEE",
    "FFDDEEEE",
    "FFFFFEEE",
    "HFFGGGEG",
    "HFFGGGGG",
  ],
};

===== FILE: glitzdoku/src/boards/level-050.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "BBBBBAAC",
    "BBFBFCCC",
    "BBFFFCEE",
    "DDFCCCCE",
    "FFFFFHEE",
    "FFFFFHEE",
    "GFFFFHEH",
    "GGGHHHHH",
  ],
};

===== FILE: glitzdoku/src/boards/level-051.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "EEBAABBB",
    "EBBBBBBC",
    "EEEBBCCC",
    "EEEBBDDC",
    "EEEBBBCC",
    "EFFFBBCG",
    "FFFFFFGG",
    "FFFFHHGG",
  ],
};

===== FILE: glitzdoku/src/boards/level-052.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "AAAAAAAG",
    "ACBBBEEG",
    "DCCBBEGG",
    "DDDDDEGG",
    "DEEEDEGG",
    "DFFEEEEG",
    "DHHEEGGG",
    "HHHEEGGG",
  ],
};

===== FILE: glitzdoku/src/boards/level-053.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "BBBBBBAA",
    "BBBBBBAA",
    "BBFBEBEC",
    "BFFDEEEC",
    "BFFDEEEC",
    "BGFEEFEE",
    "GGFFFFEE",
    "GGFHHFEE",
  ],
};

===== FILE: glitzdoku/src/boards/level-054.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "AAAFBBBB",
    "AFFFBCBB",
    "ADFFCCBB",
    "ADFCCEEB",
    "AFFCFEBB",
    "AFFFFEEB",
    "GGFFFEBB",
    "FFFFHHHB",
  ],
};

===== FILE: glitzdoku/src/boards/level-055.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "AAAAAAAC",
    "AEDBFFAC",
    "AEDBFCCC",
    "AEDFFCCC",
    "EEEFCCCC",
    "EEEFFGCC",
    "EEFFFGGC",
    "EHHFFGGC",
  ],
};

===== FILE: glitzdoku/src/boards/level-056.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "AAACCCCC",
    "ACCCCCBB",
    "ACCCCCBF",
    "ADDCCBBF",
    "ADEEGFFF",
    "ADDDGFFF",
    "GGGGGFFF",
    "HHGGFFFF",
  ],
};

===== FILE: glitzdoku/src/boards/level-057.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "AACCCCCB",
    "DDDDCCCB",
    "DDDCCCCC",
    "DDDDDCCC",
    "DDEECCFF",
    "DDDDFFFF",
    "DDDGGGFF",
    "GGGGHHFF",
  ],
};

===== FILE: glitzdoku/src/boards/level-058.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "EEAABBFF",
    "EEACCBFF",
    "EEECFFFF",
    "EEEEEEFD",
    "EHHEGEFD",
    "EHEEGFFF",
    "EHGGGGGF",
    "HHHHHGGF",
  ],
};

===== FILE: glitzdoku/src/boards/level-059.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "CCAABBBE",
    "CCBBBBEE",
    "CCBCCCCE",
    "DCCCEECE",
    "DCCEEEEE",
    "DCCEEFFE",
    "DCGGEGEE",
    "HHGGGGEE",
  ],
};

===== FILE: glitzdoku/src/boards/level-060.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "ABBBBBBB",
    "AAABBBBH",
    "CCBBBBBH",
    "GGGDDEEH",
    "GGGGGEEH",
    "GGGGFFEH",
    "GHGHHHHH",
    "HHHHHHHH",
  ],
};

===== FILE: glitzdoku/src/boards/level-061.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "BBBBAAAA",
    "BBBBBAAA",
    "BDBAAACC",
    "EDEAAAEC",
    "EDEEAAEE",
    "EEEEEEEF",
    "EEEHEGFF",
    "EHHHEGGF",
  ],
};

===== FILE: glitzdoku/src/boards/level-062.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "BCCCCCACC",
    "BCBCCAACC",
    "BBBECCCCC",
    "DDEEEECCC",
    "GGEEEEECC",
    "GEEEEEFFF",
    "GEEEEEEEF",
    "GGGGGEHHF",
    "GGGGGIIII",
  ],
};

===== FILE: glitzdoku/src/boards/level-063.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "DAAAACCCC",
    "DDAABBCCC",
    "DDCCCCCCC",
    "DDCCCCCCF",
    "DDDDCCFEF",
    "DDDFFFFEF",
    "HHDGGFFFF",
    "HDDFFFFFF",
    "HHDDFFFII",
  ],
};

===== FILE: glitzdoku/src/boards/level-064.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "AAAAAAACC",
    "BBBFCCCCC",
    "FFFFDCCCC",
    "FDDDDDCCE",
    "FFFFFCCCE",
    "FFFFFCEEE",
    "FGFHCCCEE",
    "IGFHEEEEE",
    "IIIHEEEEE",
  ],
};

===== FILE: glitzdoku/src/boards/level-065.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "AAAAAACCC",
    "BAAAAACCC",
    "BAAAACCDD",
    "AAAEACCDD",
    "FAEEACEEE",
    "FFFEEEEEE",
    "HFFFGGEEE",
    "HHFFFFEEI",
    "FFFFFFFII",
  ],
};

===== FILE: glitzdoku/src/boards/level-066.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "DDDDDBAAA",
    "DDDBBBBBB",
    "CCDDBBBBB",
    "DDDDDBBHB",
    "EEFDDDBHG",
    "IEFDHBBHG",
    "IIIHHHHHG",
    "IIHHHHHHH",
    "IIIIHHHHH",
  ],
};

===== FILE: glitzdoku/src/boards/level-067.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "DDBBBCCAA",
    "DBBBECCCC",
    "DDDBEEECG",
    "DDDEEGGGG",
    "DDDDEIIGG",
    "FFDDIIIGG",
    "IIDIIIGGG",
    "HIIIGGGGG",
    "HIIIIIIII",
  ],
};

===== FILE: glitzdoku/src/boards/level-068.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "CCAAABBBB",
    "CCCBBBBBB",
    "CCCBBBDBB",
    "CCCCBBDDB",
    "CCCEBDDDD",
    "CCEEFFDDD",
    "CGGIIFHDD",
    "CGIIHHHDD",
    "CGGIIHDDD",
  ],
};

===== FILE: glitzdoku/src/boards/level-069.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "AAAAAAABB",
    "AAAAABBBC",
    "FFFAAAABC",
    "FFDDACCCC",
    "FFFGAGGEE",
    "FFGGGGGGE",
    "FFFFFGGGE",
    "HHFFFGGGE",
    "HIIFFGGGE",
  ],
};

===== FILE: glitzdoku/src/boards/level-070.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "ICAAAAAAA",
    "ICAAABAAA",
    "ICCABBDDH",
    "IECAAADDH",
    "IECAAADFH",
    "IIIIGGDFH",
    "IIIIGGDFH",
    "IIIGGGGHH",
    "IIIIIGGGG",
  ],
};

===== FILE: glitzdoku/src/boards/level-071.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "AADDDBBCE",
    "FFDDDBBCE",
    "FFFDDDBCE",
    "FFFDIDDCE",
    "FFFDIIIIE",
    "GFFGGGIII",
    "GGGGGGIII",
    "HGGIIGGII",
    "HIIIIIIII",
  ],
};

===== FILE: glitzdoku/src/boards/level-072.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "FFFFFAAEE",
    "FBBBAAEEC",
    "FBDBEEEEC",
    "FFDHEEEEG",
    "FFHHEEGGG",
    "FFIHGGGGG",
    "FIIHGGGGG",
    "IIHHHGGGG",
    "IHHHGGGGG",
  ],
};

===== FILE: glitzdoku/src/boards/level-073.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "BBAAAAAAC",
    "BBBBAAACC",
    "BDBBAACCC",
    "BDBBAACCC",
    "BDDFFECCC",
    "BFFFGECCC",
    "FFFGGEHCC",
    "FFFFGEHCC",
    "FFFIIEEEE",
  ],
};

===== FILE: glitzdoku/src/boards/level-074.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "AAAAABBBB",
    "AAAAABBBB",
    "ACCAAABBB",
    "DDCDABBBE",
    "DDDDAABEE",
    "DDDFAAAEG",
    "DDDFAAAEG",
    "DDHHHHGGG",
    "DDDHIIIGG",
  ],
};

===== FILE: glitzdoku/src/boards/level-075.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "FAAABBBBB",
    "FCABBBDDB",
    "FCABBBBDB",
    "FCACBBBDD",
    "FCCCBBEDD",
    "FFFFFEEDD",
    "FFFFFEGGD",
    "FFFFHHHHH",
    "FFFIIIHHH",
  ],
};

===== FILE: glitzdoku/src/boards/level-076.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "EAAABBBBB",
    "EEEABBBBB",
    "EECAABBBB",
    "EECEAADDD",
    "EEEEEEEDD",
    "GEEFFFFDD",
    "GGEEDDDDD",
    "GIEEDDDDH",
    "GIIDDDDDH",
  ],
};

===== FILE: glitzdoku/src/boards/level-077.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "AAAAAAAAA",
    "ABAAADACA",
    "ABAADDCCC",
    "ABGGDDDDC",
    "AEEGDDDDC",
    "AGGGFFDDD",
    "GGGGGFDFD",
    "HHHGIFFFF",
    "HHGGIIFFF",
  ],
};

===== FILE: glitzdoku/src/boards/level-078.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "BBAAEEEEC",
    "BDEEEEEEC",
    "BDEEEIEEC",
    "GDGGEIIEE",
    "GGGGEIFEE",
    "GGGIIIFFH",
    "GGGIIIHHH",
    "GGGIIIHHH",
    "GGGIIIIIH",
  ],
};

===== FILE: glitzdoku/src/boards/level-079.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "EEAAABBBB",
    "EEEEABBBB",
    "EEECCDBBB",
    "EEDDCDBBB",
    "FEEDDDBBB",
    "FEDDDDGBB",
    "EEEEDDGBB",
    "EHEDDDGGG",
    "HHEDDDIIG",
  ],
};

===== FILE: glitzdoku/src/boards/level-080.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "EEEBAACCC",
    "EEBBADCCC",
    "EEDBDDCCC",
    "EDDDDDCCC",
    "EEEEDDDDD",
    "EGEDDDDFH",
    "EGEEDDDFH",
    "GGGGGGDHH",
    "GGGGGIIII",
  ],
};

===== FILE: glitzdoku/src/boards/level-081.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "HHHAACCCCC",
    "HBAAACCGGC",
    "HBBDDDGGGC",
    "HHDDDDEGJJ",
    "HHHHIIEGJJ",
    "HIIFIGGGJJ",
    "HIIFIGGGJJ",
    "HHIIIIJJJJ",
    "IIIIIIJJJJ",
    "IIIIIJJJJJ",
  ],
};

===== FILE: glitzdoku/src/boards/level-082.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "ACDDDDDDDD",
    "ACDDBBDDGG",
    "CCDDDBHHHG",
    "DDDDHHHHHG",
    "DDDDHEEEEG",
    "FFFDHHHHGG",
    "FFHHHHGGGG",
    "FFFFHHHGJG",
    "FFFIIIHGJG",
    "FFFFHHHGJG",
  ],
};

===== FILE: glitzdoku/src/boards/level-083.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "BBBBBDACCC",
    "BBBBBDACCC",
    "BBBBDDCCCC",
    "BBBDDCCCCC",
    "BDDDDDDCEC",
    "FFGDDDDDEC",
    "FFGGGDDDCC",
    "FFFHHHHHCH",
    "IFFHHHHHHH",
    "IFFHHHHHJJ",
  ],
};

===== FILE: glitzdoku/src/boards/level-084.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "AAAGBBBBBB",
    "GGGGGBFFFB",
    "GGGGCCFFFB",
    "GGGCCDDFBB",
    "GGEECFFFBF",
    "GGGEFFFFFF",
    "GGHHFHHFFF",
    "GGHHHHHHFF",
    "IGHHHHHHHH",
    "IIIJJJHHHH",
  ],
};

===== FILE: glitzdoku/src/boards/level-085.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "AAAAAAAAAA",
    "AACAAAABAA",
    "ACCCCAABBA",
    "DCCCCCCCBF",
    "DCEECCCCFF",
    "DDCCCCCCCF",
    "DGHHFFFFFF",
    "DGGHFFFFHH",
    "DDGHHIIFHH",
    "JJJHHHHHHH",
  ],
};

===== FILE: glitzdoku/src/boards/level-086.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "DDDDDBBBAA",
    "DDDDDBBBBB",
    "FDDDDCCBBB",
    "FDDDDEEEEE",
    "FDFEEEEEEE",
    "FFFEFFEEEE",
    "FFFFFFEEGG",
    "FFIHHFFGGG",
    "IIIIIFGGGG",
    "JJIIIFGGGG",
  ],
};

===== FILE: glitzdoku/src/boards/level-087.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "EAADDDDDDB",
    "EAAADDDBBB",
    "EEEDDCCCBB",
    "EEEDDDCCCB",
    "EEEFDDCFFB",
    "EEEFFFFFFB",
    "EEGGGFFFFF",
    "EEGGFFHHFF",
    "EEEGFFFJFI",
    "EEEEEFFJJI",
  ],
};

===== FILE: glitzdoku/src/boards/level-088.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "DAABBBBBCC",
    "DDDDBBBBCE",
    "DDDDBBBCCE",
    "DDDDDDBCEE",
    "DDDDBBBBEE",
    "DDFDBBFBEG",
    "FFFDBBFFEG",
    "HHFFFFFFJG",
    "HFFFIIFJJG",
    "HHFFFJJJGG",
  ],
};

===== FILE: glitzdoku/src/boards/level-089.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "CACBBBBBBB",
    "CACBBBBBBB",
    "CCCBBBBBBB",
    "CCCCBBEEDD",
    "CCCBBEEEFF",
    "CCCCBEEEEF",
    "HGGGGJJEEF",
    "HHIGIJEEEF",
    "IIIIIJEEEF",
    "IIIJJJEEFF",
  ],
};

===== FILE: glitzdoku/src/boards/level-090.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "AAAEEBBBBB",
    "EEEEEBBBBB",
    "EEEECCDBBB",
    "EEEDDDDBBB",
    "EEEEEDBBDB",
    "FEEEEDDDDB",
    "FFEEGGDDDD",
    "FFHGGGGDDD",
    "FFHHJJJJII",
    "FJJJJJJJJJ",
  ],
};

===== FILE: glitzdoku/src/boards/level-091.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "EEEEBBBAAA",
    "FFEEBBBBBA",
    "FFFEDEBBCC",
    "FFEEDEBGGC",
    "FFEEEEGGGG",
    "FFFEEEEGGG",
    "FEEEEEGGGG",
    "FFHHEGGJJG",
    "FIIIIGGJJG",
    "FFFFIIGGJG",
  ],
};

===== FILE: glitzdoku/src/boards/level-092.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "AAAAAAEEEE",
    "AAAABBEECC",
    "AAAAADEECE",
    "HHHADDDEEE",
    "HHHHDEEEEJ",
    "FFHHHHEEJJ",
    "GGGHHHHEJJ",
    "IGHHHHHEJJ",
    "IIIHHJJJJJ",
    "HHHHJJJJJJ",
  ],
};

===== FILE: glitzdoku/src/boards/level-093.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "AAAAAAAAAA",
    "AAIIBBBEEE",
    "AAIICCEEEE",
    "AAIIIEEEDD",
    "AAAIIEEEEE",
    "AAIIIFFEEE",
    "IIIIIFFFGE",
    "IIHHFFFFGG",
    "IIJJFFFFFG",
    "IIIJFFFFFF",
  ],
};

===== FILE: glitzdoku/src/boards/level-094.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "FAAAACCCCC",
    "FBBAACCCCG",
    "FEEAADCCCG",
    "FEFAADCGGG",
    "FEFFFGGGGG",
    "FFFFGGGGGG",
    "HFHJGGJJGG",
    "HHHJJJJJGI",
    "HHJJJJJJGI",
    "JJJJJJJJJJ",
  ],
};

===== FILE: glitzdoku/src/boards/level-095.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "CCCBBDAAAA",
    "ECEBBDDDAA",
    "ECEEBBBDDG",
    "EEEEBHHDGG",
    "EJJEHHHDGG",
    "EJEEFHHHGG",
    "JJEEFHHHGG",
    "JJJJJHHHGI",
    "JJJJJJHHGI",
    "JJJJJJHHHH",
  ],
};

===== FILE: glitzdoku/src/boards/level-096.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "FAAAADDDBB",
    "FFFFFDDDDB",
    "FFFECDDDDB",
    "FFFECDDDDD",
    "FFFEDDDDDD",
    "FFFGDGDDDG",
    "FGGGGGGGGG",
    "GGJJJGGHHG",
    "IJJJJGGHHH",
    "IJJJJJGGGG",
  ],
};

===== FILE: glitzdoku/src/boards/level-097.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "AAAABBBBBB",
    "AAABBBBBBB",
    "FAAAFBBBCB",
    "FAFAFFDECB",
    "FAFAFDDEEE",
    "FFFAFGDEGE",
    "FFFFFGGGGG",
    "JIIHHGGGGG",
    "JJIIGGGGGG",
    "JJJGGGGGGG",
  ],
};

===== FILE: glitzdoku/src/boards/level-098.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "AAAAAACBBB",
    "AAAAACCBBB",
    "AAAEACCBBB",
    "ADDEAACBBB",
    "AFHEEAEBBB",
    "HFHEEEEBBB",
    "HFHHEEEEGJ",
    "HHHEEEEEGJ",
    "HHIIEEEEGJ",
    "HHHHEEEEJJ",
  ],
};

===== FILE: glitzdoku/src/boards/level-099.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "EBBAAADDDD",
    "EEBBDDDDCC",
    "EEDBDDDDDC",
    "EEDDDDDDDD",
    "EEEGGGFFDD",
    "EEGGGGFDDJ",
    "EGGGIIJJJJ",
    "EEGGEIJJHH",
    "EEGEEIIJHH",
    "EEEEEIJJJJ",
  ],
};

===== FILE: glitzdoku/src/boards/level-100.ts =====

import type { BoardData } from "../rules/board.ts";

export const board: BoardData = {
  vaults: [
    "DAAEEEEEEB",
    "DDACEEEEEB",
    "DDACEEEEEB",
    "DDDDDEGGGG",
    "DFDIDEGGGG",
    "DFIIGGGHHH",
    "IIIIIIGGGH",
    "IIIIIIGHHH",
    "IIIIIIIHJH",
    "IJJJJJJJJH",
  ],
};
