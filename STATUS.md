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
