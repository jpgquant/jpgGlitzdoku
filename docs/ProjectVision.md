# Glitzdoku vision

Juan approved it on 1 Jan 2027. Change it only with his approval, dated.

Changed 2 Jan 2027 (Juan): [#19](https://github.com/jpgquant/jpgGlitzdoku/issues/19), [#30](https://github.com/jpgquant/jpgGlitzdoku/issues/30) levels; [#21](https://github.com/jpgquant/jpgGlitzdoku/issues/21) harder start, no way back; [#23](https://github.com/jpgquant/jpgGlitzdoku/issues/23) crossing off; [#33](https://github.com/jpgquant/jpgGlitzdoku/issues/33) sound.

## Problem

Juan wants his own version of a kind of logic puzzle he enjoys: on his own website, free, with no ads and no account. It also practises the factory. He knows it fills no market gap.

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

Version 1 is done when every box is ticked. Check at release.

- [ ] The game opens at its web address on Juan's iPhone and Mac, with no sign-in, no ads and no tracking.
- [ ] It installs on the iPhone Home Screen and opens full screen from its icon.
- [ ] After the first visit, it opens and can be solved with the iPhone in aeroplane mode.
- [ ] It has 100 levels, 5x5 to 10x10, same for all. Tests prove each has one solution, needs no guessing and, within a size, measures harder than the last ([3 Jan](https://claude.ai/code/project/chan_01LWPfPUtpSw2Tb6rvsyY9Br?thread=cmsg_01LWPfPUtpSw2Tb6rvsyY9BrTtMGMjB9j9p1BV6TV5Jo7X)).
- [ ] The game remembers the level reached, only on the device.
- [ ] Each board is stored as data, separate from the game. A test loads a second board of a different size without any change to the game's code.
- [ ] Tests cover every rule: row, column, vault and touching, including diagonally.
- [ ] The player can mark one square with a tap or several with one drag, and can tell vaults apart without relying on colour.
- [ ] A wrong gem costs one heart and leaves the square marked. Losing the third ends the game and offers a restart.
- [ ] Placing the last gem shows a win message and offers the next level; after 100, level 1 ([3 Jan](https://claude.ai/code/project/chan_01LWPfPUtpSw2Tb6rvsyY9Br?thread=cmsg_01LWPfPUtpSw2Tb6rvsyY9BrTtMGMjB9j9p1BV6TV5Jo7X)).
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
- No keyboard or screen reader play. A Safari tab may forget the level ([3 Jan](https://claude.ai/code/project/chan_01LWPfPUtpSw2Tb6rvsyY9Br?thread=cmsg_01LWPfPUtpSw2Tb6rvsyY9BrTtMGMjB9j9p1BV6TV5Jo7X)).
