# STATUS

Updated 2027-01-03 by the builder. Every stage in order: [docs/Roadmap.md](docs/Roadmap.md).

## Overall status

On track: Juan accepted S1 on 2 Jan and started S2, the release. The small fixes from the test are done ([#27](https://github.com/jpgquant/jpgGlitzdoku/issues/27)); the 100 levels and sound are made. The outside review said "not ready yet"; its fixes are in. Two re-checks found faults in how updates arrive; those are fixed too. Next is the release step.

## Phase

S2 Release ([#26](https://github.com/jpgquant/jpgGlitzdoku/issues/26)). S1 is done and accepted ([#8](https://github.com/jpgquant/jpgGlitzdoku/issues/8)). S2.1, the fixes from Juan's test, is done. S2.5, 100 levels, is done. S2.6, sound, is done ([#33](https://github.com/jpgquant/jpgGlitzdoku/issues/33)). S2.2, the review and its fixes, is done ([#37](https://github.com/jpgquant/jpgGlitzdoku/issues/37)). S2.3, the release, is next ([#39](https://github.com/jpgquant/jpgGlitzdoku/issues/39)); it starts when Juan says so.

## Priorities

- S2.3: release checks, then version 1 on the main address with Juan's yes.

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
- 3 Jan: ChatGPT review done and sorted ([triage](reviews/s2-2027-01-03/triage.md)); fixes for the offline copy, a second tab, the rule texts and three smaller points (S2.2).
- 3 Jan: the 100 levels sorted again within each size by an average over many solving orders; Juan chose to keep them (S2.2).
- 3 Jan: after ChatGPT's re-checks, a game still loading when an update arrives keeps to one version, and a tab that is behind writes nothing (S2.2).
- 3 Jan: the review step is finished; Juan accepted one very small update gap (S2.2).
- 3 Jan: Juan accepted that a Safari tab may forget the level, kept "next level" instead of replay, and accepted no keyboard or screen reader play.
- S2 release: 8 Jan (day 7) at the latest.

## Blockers

None.

## Risks

- The cloud is not an iPhone: sound, Home Screen install, offline play and the block on double-tap zoom are proven only on Juan's devices. He tried the test version in S1 and named no faults.
- A new version is fetched on one start and shown on a later one. With the game open twice, it waits until both are closed. A copy installed before 3 Jan must be closed fully once. Updates are not yet tried on a real iPhone, and a second window opening at the exact moment of an update is not covered.
- Tests prove each level can be solved without guessing; how hard they feel is known when Juan plays them.
- A 10 x 10 board leaves about 36 points per square on an iPhone. Juan reported no mistaps in S1, so version 1 keeps them.
- 100 levels and sound leave less spare time before 8 Jan. Many neighbouring levels have the same score and differ only by a fine measure, so they may feel the same.
- Coder and reviewer are both Claude and can miss the same mistake. Codex checks every pull request, and ChatGPT reviewed the game.
- The first level of a new board size measures easier than the last of the size before (Juan accepted this, 3 Jan). The measure is a computer's, not how hard a level feels.

## Decisions needing Juan

- Later: say when S2.3 starts, try the final test version, then yes to the release.

## Next action

S2.3, the release, when Juan says so ([#39](https://github.com/jpgquant/jpgGlitzdoku/issues/39)).
