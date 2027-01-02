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
