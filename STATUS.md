# STATUS

Updated 2027-01-02 by the builder. Every stage in order: [docs/Roadmap.md](docs/Roadmap.md).

## Overall status

On track: Juan started the build on 2 Jan. After a first look, version 1 gets 10 levels, easy to hard ([#19](https://github.com/jpgquant/jpgGlitzdoku/issues/19)); they go to the test version, and his try on iPhone and Mac is next.

## Phase

S1 One playable board ([#8](https://github.com/jpgquant/jpgGlitzdoku/issues/8)). S1.1 is done ([#10](https://github.com/jpgquant/jpgGlitzdoku/pull/10)), S1.2, the screen ([#12](https://github.com/jpgquant/jpgGlitzdoku/pull/12)), and S1.3, install and offline play ([#14](https://github.com/jpgquant/jpgGlitzdoku/pull/14)), and S1.4, the test version ([#16](https://github.com/jpgquant/jpgGlitzdoku/pull/16)). S1.6, ten levels, is done ([#20](https://github.com/jpgquant/jpgGlitzdoku/pull/20)). S1.7, a harder start and no level arrows after Juan's first try ([#21](https://github.com/jpgquant/jpgGlitzdoku/issues/21)), is done. S1.8, a right gem crosses off its row, column and touching squares ([#23](https://github.com/jpgquant/jpgGlitzdoku/issues/23)), is done; S1.5 is under way.

## Priorities

- S1.5, Juan tries the test version and accepts S1.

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
- S2 release: 8 Jan (day 7) at the latest.

## Blockers

None.

## Risks

- The cloud is not an iPhone: Home Screen install, offline play and the block on double-tap zoom are proven only when Juan tries the test version.
- An installed app shows a new version only on the second start after it is published.
- Tests prove each level can be solved without guessing and scores harder than the one before; how hard they feel is known when Juan plays them.
- A 10 x 10 board leaves about 36 points per square on an iPhone. If Juan mistaps, the squares or the board size change in S2.1.
- Coder and reviewer are both Claude and can miss the same mistake. Codex checks every pull request, and ChatGPT reviews the game before the release.

## Decisions needing Juan

- Now: try the [test version](https://glitzdoku.jpgaifactory.com/test/) on iPhone and Mac, about 10 minutes, and accept S1 or say what to fix.
- Later: yes to the release.

## Next action

Juan tries the test version (S1.5).
