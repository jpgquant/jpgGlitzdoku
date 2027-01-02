# Part 3 — Release order and acceptance

## Change the order

The roadmap (`docs/Roadmap.md` S2.2–4) puts the substantive two-device acceptance *after* the first public release. Reverse the risky part: test the candidate at /test before the owner's red-tier approval, then do a small production check after publishing. 
1. **Finish S2.2:** triage this review; fix high risks; settle the progress and replay promises with the owner, rather than silently changing the meaning of the success lines. Rerun quick and browser checks on the exact final candidate, not a prior PR. Keep release draft as required by `skills/stage-review.md`. (Read/inferred.)
2. **Rehearse offline/update paths before tagging.** From an existing installed test copy with recorded level/preferences, update to candidate. Also start fresh: turn off the network only after offline install finishes; solve and reload offline. Interrupt a download during a fresh install and during update, restore network, retry, and verify no corrupted copy replaces the last usable one. Test a controlled page open across the update, simultaneous tabs and root/test together with distinct builds. `offline.check.ts` and `service-worker.ts` show gaps, not a reproduced fault. (Read/inferred.)
3. **Move the lengthy part of S2.4 here.** Owner solves 1–5 unaided on iPhone and one on Mac, in the two languages; checks text, heart penalties and tap/drag/double-tap. Sample the first blocker level (11), a board-size transition and a 10x10 late board using /test links; no need to solve all 100 by hand. Real iPhone finger drag, install icon, silent switch, music mixing, lock/reopen and app switch, mute and reload. Confirm that installing and using Safari are distinct storage experiences. (Inferred from risk.)
4. **S2.3:** owner sees the candidate results, accepts any known limits, approves the first root deployment explicitly. Tag that precise reviewed main commit; publish both intended inputs from main. Check /test/commit.txt and /commit.txt against the intended builds and confirm each entry URL/functions. Update stale README/release notes, give the player honest offline and retention expectations, not an absolute guarantee. Only publish the draft after review triage. (Read: `publish-site.sh`, `publish.yml`, `stage-review.md`, `README.md`.)
5. **S2.4 final:** verify actual root address on both devices, new root Home Screen icon, offline solve and persistence distinct from /test, language and sound. With this evidence the owner closes the release acceptance issue himself. (Inferred.)

## Irreversible or risky

- Public tags, releases and repository history may live in mirrors; treat release content accordingly. Avoid moving a published tag. Fix forward with a new tag.
- `scripts/publish-site.sh` assembles the *entire* site: blank test input removes test, blank release tag restores the holding page. Record both last-good inputs. Rehearse a rollback in a non-public build first. A rollback/holding page changes server files, not copies already cached on phones; a missing service worker URL is not an immediate uninstall. Keep compatible assets and a route for old clients to update. (Read/inferred.)
- No permanent storage guarantee is possible without changing the local-only premise; don't introduce accounts or external data.

## Done-when

All twelve vision lines are evidenced or explicitly clarified by the owner; the four factory measures are recorded; final candidate passes tests, real-device and rollback/update checks; no open high risks; approved tag matches both production bytes and tested candidate; owner accepts. Record actual seven-day outcome, not a forced release to meet a clock.

S3, 14 days after actual release: inspect installed progress/offline after days away, ask whether another board is wanted, close or plan a next stage. No player tracking or new version-1 features.
