# STATUS

Updated 2027-01-02 by the builder. Every stage in order: [docs/Roadmap.md](docs/Roadmap.md).

## Overall status

On track: Juan started the build on 2 Jan. After a first look, version 1 gets 10 levels, easy to hard ([#19](https://github.com/jpgquant/jpgGlitzdoku/issues/19)); his try on iPhone and Mac follows.

## Phase

S1 One playable board ([#8](https://github.com/jpgquant/jpgGlitzdoku/issues/8)). S1.1 is done ([#10](https://github.com/jpgquant/jpgGlitzdoku/pull/10)), S1.2, the screen ([#12](https://github.com/jpgquant/jpgGlitzdoku/pull/12)), and S1.3, install and offline play ([#14](https://github.com/jpgquant/jpgGlitzdoku/pull/14)), and S1.4, the test version ([#16](https://github.com/jpgquant/jpgGlitzdoku/pull/16)). S1.6, ten levels, is being built; S1.5 follows.

## Priorities

- S1.6, ten levels, easy to hard.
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
- S2 release: 8 Jan (day 7) at the latest.

## Blockers

None.

## Risks

- The cloud is not an iPhone: Home Screen install and offline play are proven only when Juan tries the test version.
- An installed app shows a new version only on the second start after it is published.
- Only a one-off script showed that the board can be solved without guessing; how hard it feels is known when Juan plays it.
- A 10 x 10 board leaves about 36 points per square on an iPhone. If Juan mistaps, the squares or the board size change in S2.1.
- Coder and reviewer are both Claude and can miss the same mistake. Codex checks every pull request, and ChatGPT reviews the game before the release.

## Decisions needing Juan

- After S1.6: try the [test version](https://glitzdoku.jpgaifactory.com/test/) on iPhone and Mac, about 10 minutes, and accept S1 or say what to fix.
- Later: yes to the release.

## Next action

Build the ten levels and put them on `/test` (S1.6).
