# Verification before completion

Shortened from superpowers (MIT, see THIRD_PARTY.md).

**Rule:** no claim of done, fixed, passing or working without fresh evidence from this session.

Before any such claim:

1. Name the command that proves it.
2. Run it now, in full.
3. Read the whole output and the exit code.
4. Report what it actually shows, with the output. If it shows failure, say so.

| Claim | Needs | Not enough |
| --- | --- | --- |
| Tests pass | Test run output: 0 failures | An earlier run, "should pass" |
| Build works | Build exit code 0 | Lint passing |
| Bug fixed | The reproduction now passes | Code changed |
| Requirements met | Each line of the issue checked | Tests passing |
| Subagent or tool finished | The diff and a check run | Its own report |

Words that mean you have not verified: "should", "probably", "seems to", "looks correct". Replace them with a run.

What you could not verify (for example NT8 Playback, Juan's Mac) goes in the PR's "Not verified" line, with who can check it.

## Scores and measurements (D-055)

Only when a project reports a score, a benchmark or a comparison of methods. An ordinary code change needs just the table above.

- **Incomplete is not a pass.** If any run failed, or an answer is missing or unreadable, the script says INCOMPLETE and exits with an error, for every result that uses that run, combined ones too. Test it with a missing input and an unreadable one.
- **Target first.** Correct answers and pass marks are written down before the method is tuned, where neither the method nor an AI under test can read them. Claude does not write both the method and the whole test: someone else supplies a part, or the report says nobody did.
- **Keep the raw output.** One new folder per run, with its input, command and commit, and the model and prompt for AI. A rerun gets a new folder. List the folders in the profile's `saved_result_paths`: the merge check then holds any change to a merged one for Juan.
- **A script computes the number** from that raw output, so anyone can repeat it.
- **State the limits** next to the number: sample size, made-up data, one machine.
