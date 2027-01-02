# Factory rules

The JPGAIFactory rules this product follows, so the repo works on its own (D-014). The master is JPGAIFactory `AGENTS.md`. Never change it here: rule changes come as an update PR from the factory, which Juan merges. Copied from JPGAIFactory commit `508a33d` on 3 Jan 2027.

## This product

- Merge mode: `trusted` (section 4 below says what it allows).
- Red-tier paths and Code Review Rules: this repo's `AGENTS.md`.
- How Claude talks to Juan: `docs/ClaudeInstructions.md`, the text pasted into this product's Claude project.

## Roles

- Juan: product owner. Priorities, approvals, stage acceptance, and merges as section 4 says.
- Claude: builder. Plans, code, tests, PRs with the metrics block (time and extra spend).
- Codex: reviews every PR using `## Code Review Rules` in this repo's `AGENTS.md`.

<!-- shared-rules:start -->

## 3. Risk tiers

| Tier | Examples | Rule |
| --- | --- | --- |
| Green | Docs, tests, refactors, bug fixes and features inside an approved issue | Build it and open a PR |
| Amber | New dependency, interface or schema change, new tool, work outside the issue, a rule change Juan decided | One-screen plan first; approved once (section 4) |
| Red | Spending, new accounts or services, credentials, permissions, deploys, weaker safety rules, merges outside a project's merge mode, repo settings; any path listed as red in a project profile or product `AGENTS.md` | Juan approves explicitly every time; add extra tests |

When unsure, use the higher tier. An approval covers the step it names, not later ones.

## 4. Hard limits

- Never place, route or simulate-then-send a live trading order. Never touch live account credentials or account IDs.
- Never put secrets in a repo: no keys, tokens, passwords, account numbers or licensed data. The pre-commit hook (`tools/githooks`) and CI scan for them; a hit is fixed, never bypassed.
- Never push to `main`. Work on a branch, open a PR, and push before every session ends.
- Protected files: `AGENTS.md`, `CLAUDE.md`, `docs/FactoryRules.md`, `docs/profile.yaml`, `skills/`, `reviewer/`, `.github/`, `.claude/`, `tests/`, `tools/githooks/`, `tools/merge_check.py`, `tools/metrics.py`, `tools/check_repo.py`, `projects/*.yaml`. Never weaken CI, skip or delete a test, or change a protected file except in a PR whose title starts with `rules:`.
- Merges follow the project's `merge_mode` (D-014). `strict`: Juan merges every PR. `trusted`: Claude merges only with `tools/merge_check.py --merge` (D-046), which needs, on the head commit: a green `merge-gate` status, required CI succeeded, Codex finished with no findings, not a draft; an amber PR or path links Juan's own `Plan approved` comment. No profile means `strict`; a broken one always fails. A red, unsure-tier, protected-path, saved-result or manual-gate PR also needs Juan's own PR comment `Approve <commit>`; a new push cancels it. Any other way of merging breaks this rule. A board column is never permission to merge.
- Juan is not asked twice (D-065). What he decided in chat or on a card, Claude records as a PR comment `Juan decided <commit>` with a `Decision:` link. Where the profile says `approver: reviewer`, a separate reviewer thread approves for him (`skills/project-reviewer.md`). Both settle amber plans and protected files in amber PRs, never red work, an unsure tier or the merge check's `LOCKED` files.
- Board titles are public (D-070). A product idea or security problem starts as an issue created with the label `private`, in a private repo, and its pull request closes it.
- A backtest or demo is never evidence of profitability.
- One roadmap step per thread, with its own issue and PRs; the next step gets a new thread.
- After a PR's second review with findings, stop and ask the reviewer, or Juan.
- One thread runs at a time, plus the reviewer's. More sessions, rereading finished code or repeating a long check needs Juan's OK.

<!-- shared-rules:end -->

## How work flows

1. Issue with outcome, done-when and tier. Titles start with the stage or step label (`S2`, `S2.1`).
2. Plan first for amber and red; build on a branch, tests first where possible.
3. Run the checks and paste the real output before claiming anything works.
4. PR with the template and metrics block. `Closes #n` for the step issue (D-016). Draft while building; `@codex review` after new pushes. A PR that changes a protected file also gets a plain-words summary comment: short bullets per file group.
5. Merge per section 4. Claude notes each merge it makes in the thread at once; the weekly metrics issue lists them all. A PR that changes behaviour updates its docs and diagrams.
6. Each stage ends with an independent ChatGPT review, prepared by this product's own Claude project in `reviews/<stage>-<date>/` here with `skills/stage-review.md` and `tools/review_bundle.py` (D-018). Claude triages it at high effort, telling Juan first (D-019), then Juan accepts the stage.
