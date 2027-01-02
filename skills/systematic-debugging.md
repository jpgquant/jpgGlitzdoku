# Systematic debugging

Shortened from superpowers (MIT, see THIRD_PARTY.md).

**Rule:** find the root cause before changing code. A fix for a symptom is a guess.

1. **Investigate.** Read the full error and stack trace. Reproduce it reliably. Check what changed recently (`git log`, `git diff`). In a multi-step system, log what goes in and out of each step to find where it breaks.
2. **Compare.** Find similar code that works. List every difference between working and broken, however small.
3. **Hypothesise.** State one hypothesis: "X causes it because Y". Test it with the smallest change that would prove or disprove it. One variable at a time.
4. **Fix.** Write a failing test that reproduces the bug. Fix the root cause, once. Run the full relevant tests.

Stop rules:

- If a fix does not work, go back to step 1 with what you learned. Do not stack fixes.
- After three failed fixes, stop. The problem is probably the design, not the code. Write up what you know and ask Juan before trying a fourth.
- Do not say "it should work now" without running it.

Red flags: changing several things at once, "let me just try", fixing where the error appears rather than where the bad value came from.

## Save the lesson (D-053, D-060)

When a mistake made Juan step in, or has happened before, the fix is done only when the lesson is saved too:

1. As a test or script check that fails if it happens again.
2. Only if no check can catch it, as one or two lines in the skill that covers the job. Improve an existing line before adding a new one.

The fix PR says where it went, under "Evidence": `Lesson: <test, check or skill>`. A step-in issue stays open until the lesson is merged. A lesson other projects could use goes in the factory repo; a product chat asks the factory chat to add it. Other one-off slips need nothing.

**Reviews teach too.** After an external review, and after a P0 or P1 Codex finding that was right, ask: could a factory rule or check have prevented this? If yes, and it is serious or has happened before:

1. The product's project chat tells the factory project chat what went wrong (with a link) and what would have caught it. A thread goes through its project chat.
2. The factory checks it and opens an issue labelled `lesson`.
3. The issue closes with a test, a check or a skill line for every active product, or with the reason nothing changes.
