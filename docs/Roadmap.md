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
| S2.5 | 100 levels, 5 x 5 to 10 x 10, each a bit harder within its size, made at random once and the same for every player, as Juan asked. Runs before S2.2 ([#30](https://github.com/jpgquant/jpgGlitzdoku/issues/30)) | ✅ verified (tests in [#31](https://github.com/jpgquant/jpgGlitzdoku/pull/31)) | Claude |
| S2.6 | Sound, as Juan asked. Runs before S2.2 ([#33](https://github.com/jpgquant/jpgGlitzdoku/issues/33)) | ✅ verified (tests in [#34](https://github.com/jpgquant/jpgGlitzdoku/pull/34)) | Claude |
| S2.2 | Independent ChatGPT review, and fixes for what it finds ([#37](https://github.com/jpgquant/jpgGlitzdoku/issues/37), [triage](../reviews/s2-2027-01-03/triage.md)) | ✅ verified (tests in [#40](https://github.com/jpgquant/jpgGlitzdoku/pull/40), [#43](https://github.com/jpgquant/jpgGlitzdoku/pull/43)) | Juan pastes the prompts, Claude fixes |
| S2.3 | Juan tries the final test version, then GitHub release and version 1 online ([#39](https://github.com/jpgquant/jpgGlitzdoku/issues/39)) | ⏳ | Claude, red: Juan approves |
| S2.4 | Solve levels 1 to 5 on the iPhone and one level on the Mac, and close the acceptance issue | ⏳ | Juan, about 20 minutes |

### S3 Grow or finish ⏳

Juan answers one question: would he play a new board this week? If yes, the next stage is planned, most likely a new board every day. If no, the game stays online as it is and the project closes.

## Later, not in version 1

Daily puzzles, hints and leaderboards. Leaderboards are the biggest step, because they need a server and store player names and times.
