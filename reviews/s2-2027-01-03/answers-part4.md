# Part 4 — Final verdict and recommendations

**Gate NOT MET; ready to release NO at this snapshot.** I would aim to release within the current scope after fixing offline/update and progress risks, clarifying the acceptance promises, and checking the final build on the owner's devices. The core puzzle is sound on the evidence available. I independently counted exactly one solution for each of the 100 boards and found no unsound deductions in two step orders. I would not discard the boards because the difficulty score is order-dependent, but would stop describing it as evidence of a uniformly rising human challenge.

Effort estimates are relative: S small, M moderate, L substantial; not estimates of calendar days.

| Change | Why | Effort | Tier | When |
|---|---|---|---|---|
| Harden install/update and test failed first install, failed upgrade, live old page and concurrent root/test. | `service-worker.ts` can leave no offline copy or switch versions during a session. Preserve last good build; ensure a retry, avoid mixed assets. | M | green | Before |
| Protect highest saved level across tabs, handle denied/evicted storage honestly; consider local persistent-storage request. | `view.ts:make`, `progress.ts`: loss means replaying every prior level; installation reduces but cannot eliminate loss. No account/server. | M | green | Before |
| Add independent board and deduction tests; sample difficulty transitions with people. | Shared solver/rater tests miss common errors; 90 ratings change under another valid ordering. Reorder only if playtest justifies it. | M | green | Before |
| Clarify both rule texts and resolve replay vs next level in vision with owner. | `texts/`, `view.ts`: hidden-answer penalty needs explanation; preserve intended no-back policy. | S | amber | Before |
| Check final iPhone in real conditions; fix cancelled-input and audible first-gesture/recovery failures if observed. | `gestures.ts:cancel`, `sound.ts`, `view.ts`: emulation doesn't prove feel or sound. | M | green | Before |
| Strengthen no-tracking regression: observe worker as well as page requests; verify same-origin asset-only fetches throughout play. | `no-tracking.test.ts` static checks and initial page checks alone do not prove absence of all sends. | S–M | green | Before |
| Confirm limitation of pointer-only play; plan keyboard/assistive access if public scope expands. | `view.ts:drawBoard` images with no action; blind and keyboard-only players excluded. Owner must accept limitation now. | M–L | amber | Later |
| Rehearse rollback, verify candidate, get owner approval, publish both pinned inputs and record production acceptance. | Public deployment is red; cached copies cannot be recalled immediately. | M | red | Before / release |

## Could not check

I opened the test address and observed a level-1 board with controls and 100 levels indicated. I did not independently verify commit.txt, play it through, rerun the repository build/CI, inspect deployment headers, or test offline, updates, audio, actual iPhone/Mac interaction, translated screen fit or accessibility with an assistive device. The factory's time/spend, step-ins and acceptance also remain unverified. Findings explicitly marked inferred are risks to reproduce, not claims of observed incidents.
