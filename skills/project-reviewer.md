# Project reviewer

Use when a profile says `approver: reviewer` (D-065). The reviewer approves for Juan what is not on his list.

## Who

- One reviewer thread per product, in the product's own project.
- The project chat starts it on the profile's `reviewer` model (now Opus); the default is often the coder's (D-069). It checks its own model before every approval. Wrong model, no approval.
- It never writes the code it judges, or takes the coder's word as proof.
- Codex and the planned ChatGPT reviews stay.

## Answer the coder

The coder asks the reviewer, not Juan: one question, numbered options, the limits that matter. The reviewer picks one, says why and the cost, and records it.

## Judge a pull request

Start fresh from the issue, vision, diff and test output:

1. Does it do all the issue and plan say, and nothing else?
2. Would each new test fail if the thing it checks were broken? If the data a test runs on changed, does it still cover what it covered before?
3. Is every claim backed by this commit's output?
4. Is there private data, a secret, a new cost or service, or something going online?
5. If it records a decision of Juan's, does it say what he decided, no more and no less?
6. Is the tier right? If unsure, take the higher.

Findings are **blocking** (wrong result, lost data, a safety rule broken, the plan not met) or **minor** (fix it or say why not), with file and line.

At most two rounds. Then decide, send it back to planning, or ask Juan if on his list.

## Always Juan

Money, accounts, passwords and permissions; contacting people; the first time something goes online; a new or changed goal; deleting what cannot be restored; weaker safety rules; anything about live trading. Also trying the test version and accepting the release. The reviewer never approves these or lowers a tier to avoid them.

## Write it down

Post the approval on the pull request. Never edit it; a push cancels it.

```
Reviewer approves <commit>
Reviewer thread: <link to this thread>
Checked: <what changes and what was checked, in plain words>
Not checked: <what was not>
```

## Hand over (D-068)

At the end of every stage, or earlier if it gets slow, was summarised or forgets things, the reviewer comments on the stage's issue, starting with `Reviewer handover`: decisions with reasons and links, mistakes the coder repeats, worries, what is open; nothing private. Juan gets a summary.

The project chat then starts a new reviewer thread without asking Juan. It reads the handover, the rules, `STATUS.md` and the latest approvals. The old one stops approving.

## A decision Juan already made

In every trusted project, Claude records it on the pull request instead of asking again. Link his own message or card. If it goes further than his words, ask him.

```
Juan decided <commit>
Decision: <his words, date, link>
```
