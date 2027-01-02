# Glitzdoku: handover

Current state, next step and decisions waiting for Juan: [STATUS.md](../STATUS.md).

## How the website is published

`publish` (Actions, Run workflow, from `main`) sets the whole site at once: the root shows a release tag or the holding page, and `/test` shows one commit from `main` or nothing. Juan's go for the build covers runs that change only `/test`; the first release at the root needs his own yes. To take a version offline, run it again without it. Devices that already opened it keep their stored copy and can still play it; ending that needs a published replacement `service-worker.js`.

The address is set in Settings, Pages, not in a file. It needs one record where the domain is managed: `CNAME`, host `glitzdoku`, answer `jpgquant.github.io`. If the game is ever retired, delete that record before Pages is turned off, so nobody can claim it.

## GitHub settings that no file shows

Set by Claude on 1 Jan 2027 with Juan's yes, after reading every file, commit, issue, pull request, comment and run log for secrets, personal details and other games' names. Changing one is red.

- **Public repository.** Merged branches are deleted automatically.
- **Actions policy** `board and merge-gate events` (Settings, Actions, Policies). GitHub blocks the `pull_request_target` trigger in public repositories. This policy allows it for `board.yml` and `merge-gate.yml` only, which never run a pull request's code. New triggers there need adding to the policy.
- **Collaborators only** may open issues and pull requests (Settings, General, Features), so strangers cannot start those two workflows.
- **Ruleset** `main is gated`: GitHub refuses a merge to `main` without green `checks` and `merge-gate`. Nobody can bypass it.
- **Pages** publishes from GitHub Actions, at `glitzdoku.jpgaifactory.com`.

## Taking it over

| Item | What to do | Notes for this product |
|---|---|---|
| Repo access | Add them as a collaborator, or they fork the repo | Public repo `jpgquant/jpgGlitzdoku` |
| Data | None | Only the chosen language is kept, on each player's device |
| Secrets | They create their own; never share Juan's | `FACTORY_BOARD_TOKEN` only |
| Board | Their own GitHub Project and `FACTORY_BOARD_TOKEN`, or remove `board.yml` | Juan's token has only the `project` scope, because this repo is public, and expires after 90 days |
| Codex review | They connect the repo in their own Codex settings | Reads `## Code Review Rules` in `AGENTS.md` |
| Claude | Their own Claude project with the text in `docs/ClaudeInstructions.md` | Memory does not move; the repo does |
| Stage reviews | `reviews/` in this repo (D-018) | `skills/stage-review.md` |
| Machines | Any computer with Node; an iPhone for the final checks | See README, Machines |
| Address | Their own domain, or the free `github.io` address | `glitzdoku.jpgaifactory.com` belongs to Juan |
