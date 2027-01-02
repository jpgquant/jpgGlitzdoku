"""Merge check (D-027): may Claude merge this PR now? Read-only, except with --merge or --gate.

Usage: GH_TOKEN=... python tools/merge_check.py <number> [--repo owner/name] [--merge | --gate]

--merge is the only way Claude merges (D-046). It runs the whole check, waits up to two minutes for a saved
`merge-gate` status that is still catching up and then checks again from the start, merges exactly the commit it
judged, and leaves the "Merged by Claude" comment. On FAIL or HOLD it changes nothing.

The project's rules come from its profile on the base branch, never from the PR: `docs/profile.yaml` in a
product repo, the matching `projects/*.yaml` in the factory repo (both when both are readable; the stricter
wins). A broken profile always fails: repair it on `main` first (docs/runbooks/merge-gate.md). With no profile, or
`merge_mode: strict`, Juan merges; with no profile the `checks` job must still have passed (S5.1).

PASS (exit 0): every required CI job succeeded on the head commit against the current base, Codex finished with
no findings on the head commit, the PR is open, not a draft and conflict-free, a protected-path PR has a `rules:`
title, an amber PR (by the higher of its `tier:` label and its Tier line, or by a changed file on the profile's `amber_paths`) links Juan's own "Plan
approved" comment, and either nothing needs Juan or Juan approved the head commit; the saved `merge-gate` status must be green too (S8.4). FAIL (exit 1): not ready; wait or fix. HOLD (exit 2): Juan merges, or a red, unsure-tier,
protected-path, saved-result or manual-gate PR needs Juan's approval of this exact commit. The merge names the
head commit, so GitHub refuses it if a new push landed.

Juan's approvals are read only from GitHub (D-031): his own comment, typed by him (not posted through an app such as
Claude's or ChatGPT's) and never edited, whose first line is `Approve <commit>` on the PR, or `Plan approved` for
an amber plan (the PR body links it). Nothing an operator types on the command line counts.

Two comments posted by Claude settle what is not on Juan's own list (D-065), both naming the head commit and never edited:
`Juan decided <commit>` with a `Decision:` link to his words, in every trusted project, and `Reviewer approves <commit>`
with `Reviewer thread:` and `Checked:` lines, where the profile says `approver: reviewer`. They replace the amber plan
comment and clear a protected path in an amber PR. They never clear red tier, an unsure tier, LOCKED files, the profile's
red and manual-gate paths or a changed saved result. With `approver: reviewer` every PR except plain docs needs the
reviewer, or Juan himself; if the profile copies disagree about the reviewer, it needs Juan. All Claude threads share one GitHub login, so these comments record a rule; they do not enforce it.

--gate (the merge-gate workflow): posts the verdict as the `merge-gate` commit status on the head commit. GitHub
enforces it only where a ruleset on `main` requires it: free on a public repo, GitHub Pro on a private one, which Juan
declined (D-046). There a strict or profile-less PR passes once Juan approved its head commit,
because his approval is the recorded merge decision; the command line still answers HOLD, so Claude never merges it.
"""

import argparse
import base64
import fnmatch
import json
import os
import re
import subprocess
import sys
import time
import urllib.error
import urllib.request

import metrics

PROTECTED = ("AGENTS.md", "CLAUDE.md", "docs/FactoryRules.md", "docs/profile.yaml", "skills/*", "reviewer/*",
             ".github/*", ".claude/*", "tools/githooks/*", "tools/merge_check.py", "tools/metrics.py", "tools/check_repo.py",
             "tests/*", "projects/*.yaml")
# What decides who may merge: only Juan's own typed `Approve` clears these, never a comment posted by Claude (D-065).
LOCKED = ("docs/profile.yaml", "projects/*.yaml", ".github/*", ".claude/*", "tools/githooks/*", "tools/merge_check.py",
          "tools/metrics.py", "tools/check_repo.py")
# The safety rules and the reviewer's own instructions: a decision of Juan's may change them, the reviewer alone may not.
NOT_BY_REVIEWER = ("AGENTS.md", "CLAUDE.md", "docs/FactoryRules.md", "skills/project-reviewer.md", "reviewer/*")
# A PR carrying an outside review (ChatGPT commits through its GitHub app as Juan) may change only reviews/ (S12.4).
REVIEW_FILES = ("reviews/*answers*.md", "reviews/*bundle.md")
CI_DONE_OK = ("success", "neutral", "skipped")
CI_PRODUCER = "github-actions"
MODES = ("strict", "trusted")
APPROVERS = ("juan", "reviewer")
PATH_LISTS = ("red_tier_paths", "manual_gate_paths", "amber_paths", "docs_only_paths", "saved_result_paths")
LISTS = PATH_LISTS + ("required_checks", "docs_only_checks")
NO_PROFILE_CHECKS = ("checks",)  # the job every onboarded repo has from its first PR (skills/onboard-project.md)
TIERS = ("green", "amber", "red")
TIER = re.compile(r"^(green|amber|red)\s*(?:$|[(;,.])", re.I)
PLAN_LINK = re.compile(r"^Plan approved:[ \t]*(\S+)", re.M)
CLOSES = re.compile(r"\b(?:close[sd]?|fix(?:e[sd])?|resolve[sd]?)\s+#(\d+)", re.I)
PLAN_OK = re.compile(r"Plan approved[.!]?", re.I)
APPROVE = re.compile(r"^Approve[ \t]+([0-9a-f]{7,40})[ \t]*$")
REVIEWED = re.compile(r"^Reviewer approves ([0-9a-f]{7,40})$")
DECIDED = re.compile(r"^Juan decided ([0-9a-f]{7,40})$")
REVIEWER_THREAD = re.compile(r"^Reviewer thread:.*\bthread=(cmsg_\w+)", re.M)
CODER_THREAD = re.compile(r"^_Requested by .*\bthread=(cmsg_\w+)", re.M)  # other thread links in the text are context
CHECKED = re.compile(r"^Checked:[ \t]*\S", re.M)
DECISION = re.compile(r"^Decision:.*https://claude\.ai/\S+", re.M)
CLAUDE_APP = "claude"
CODEX_BOT = "chatgpt-codex-connector[bot]"
STATUS_CONTEXT = "merge-gate"
GATE_JOB = "judge"
GATE_BOT = "github-actions[bot]"
FOOTER = "\n\n---\n_Generated by [Claude Code](https://claude.ai/code)_"
GATE_WAITS, GATE_WAIT_SECONDS = 8, 15  # --merge: how long a gate run may take to save its verdict


def matches(path, globs):
    return any(fnmatch.fnmatchcase(path, g) for g in globs)


def matches_any(files, globs):
    return any(matches(f, globs) for f in files)


def matches_all(files, globs):
    return all(matches(f, globs) for f in files)


def parse_profile(text):
    """Top-level scalars and lists of a profile; nested maps are skipped. Standard library only."""
    data, key = {}, None
    for line in text.splitlines():
        stripped = line.split(" #", 1)[0].rstrip() if not line.lstrip().startswith("#") else ""
        if not stripped:
            continue
        if not line[0].isspace():
            name, _, value = stripped.partition(":")
            key, value = name.strip(), value.strip()
            if value.startswith("[") and value.endswith("]"):
                data[key] = [v.strip().strip("\"'") for v in value[1:-1].split(",") if v.strip()]
            else:
                data[key] = value.strip("\"'") if value else []
        elif key and stripped.lstrip().startswith("- ") and isinstance(data.get(key), list):
            data[key].append(stripped.lstrip()[2:].strip().strip("\"'"))
    return data


def check_profile(text, repo):
    """Return (profile, None) or (None, why it cannot be used)."""
    data = parse_profile(text)
    if str(data.get("repo", "")).casefold() != repo.casefold():
        return None, f"profile names repo {data.get('repo') or 'none'}, not {repo}"
    if data.get("merge_mode") not in MODES:
        return None, "profile merge_mode is missing or not strict/trusted"
    if (data.get("approver") or "juan") not in APPROVERS:
        return None, "profile approver is not juan/reviewer"
    for name in LISTS:
        if not isinstance(data.get(name, []), list):
            return None, f"profile {name} is not a list"
    for name in PATH_LISTS:
        # A rule written in words matches no file, so nobody would notice that it never applies.
        words = [v for v in data.get(name, []) if re.search(r"\s", v)]
        if words:
            return None, f"profile {name}: '{words[0]}' is not a file path (write ? for a space in a name)"
    if not data.get("required_checks"):
        return None, "profile names no required_checks"
    if bool(data.get("docs_only_paths")) != bool(data.get("docs_only_checks")):
        return None, "profile docs_only_paths and docs_only_checks must be set together"
    return {"merge_mode": data["merge_mode"], "approver": data.get("approver") or "juan", **{name: list(data.get(name, [])) for name in LISTS}}, None


def strictest(profiles):
    """Combine copies of one profile: strict wins, path and check lists add up."""
    if not profiles:
        return None
    combined = {"merge_mode": "strict" if any(p["merge_mode"] == "strict" for p in profiles) else "trusted",
                "approver": "reviewer" if all(p.get("approver") == "reviewer" for p in profiles) else "juan",
                # Copies that disagree: the reviewer may not approve, and every PR still needs an approval, Juan's.
                "needs_approval": any(p.get("approver") == "reviewer" for p in profiles)}
    for name in LISTS:
        combined[name] = sorted({v for p in profiles for v in p[name]})
    # A longer docs-only list would loosen the rule, so copies that disagree lose the docs-only exemption.
    if len({tuple(sorted(p["docs_only_paths"])) for p in profiles}) > 1:
        combined["docs_only_paths"], combined["docs_only_checks"] = [], []
    return combined


def tier(body):
    match = TIER.match(metrics.metrics_block(body).get("Tier", "").strip())
    return match.group(1).lower() if match else None


def label_tiers(pr):
    names = {(label.get("name") or "").strip().lower() for label in pr.get("labels") or []}
    return {level for level in TIERS if f"tier:{level}" in names}


def held_paths(files, red_paths=()):
    return [f for f in files if matches(f, PROTECTED + tuple(red_paths))]


def rewritten(entries):
    """Files that were on the base branch and that this PR changes, deletes or moves away. A new file is not one."""
    return [f.get("previous_filename") or f["filename"] for f in entries
            if f.get("status") not in ("added", "copied", "unchanged")]


def by_juan(comment, owner):
    """Juan typed it himself: his account, no app (Claude and ChatGPT post as him through apps), never edited."""
    user = comment.get("user") or {}
    return (user.get("login", "").casefold() == owner.casefold() and user.get("type") == "User"
            and comment.get("author_association") == "OWNER" and not comment.get("performed_via_github_app")
            and bool(comment.get("created_at")) and comment.get("created_at") == comment.get("updated_at"))


def by_claude(comment, owner):
    """Claude posted it through its GitHub app, as Juan's account, and nobody edited it."""
    return ((comment.get("user") or {}).get("login", "").casefold() == owner.casefold()
            and comment.get("author_association") == "OWNER"
            and (comment.get("performed_via_github_app") or {}).get("slug") == CLAUDE_APP
            and bool(comment.get("created_at")) and comment.get("created_at") == comment.get("updated_at"))


def claude_comments(pattern, head, comments, owner):
    """Bodies of Claude's comments whose first line is this approval of the head commit."""
    found = []
    for comment in comments:
        match = pattern.match(first_line(comment))
        if match and by_claude(comment, owner) and head.startswith(match.group(1)):
            found.append(comment["body"])
    return found


def juan_decided(head, comments, owner):
    return any(DECISION.search(body) for body in claude_comments(DECIDED, head, comments, owner))


def reviewer_approved(head, comments, owner, pr_body):
    """The PR body names the coder's thread, so a thread that approves its own work by mistake does not count."""
    coders = set(CODER_THREAD.findall(pr_body))
    for body in claude_comments(REVIEWED, head, comments, owner):
        thread = REVIEWER_THREAD.search(body)
        if coders and thread and thread.group(1) not in coders and CHECKED.search(body):
            return True
    return False


def first_line(comment):
    lines = ((comment or {}).get("body") or "").strip().splitlines()
    return lines[0].strip() if lines else ""


def juan_approved(head, comments, owner):
    for comment in comments:
        match = APPROVE.match(first_line(comment))
        if match and by_juan(comment, owner) and head.startswith(match.group(1)):
            return True
    return False


def plan_link(body, repo):
    """(issue or PR number, comment id) of the `Plan approved:` link, if it is a comment in this repo."""
    match = PLAN_LINK.search(body)
    link = re.fullmatch(rf"https://github\.com/{re.escape(repo)}/(?:issues|pull)/(\d+)#issuecomment-(\d+)",
                        match.group(1), re.I) if match else None
    return (int(link.group(1)), int(link.group(2))) if link else None


def plan_approved(pr, plan, owner, repo):
    """Juan's own `Plan approved` comment, on this PR or the issue it closes, so an old approval cannot be reused."""
    where = plan_link(pr.get("body") or "", repo) if repo else None
    closes = {int(n) for n in CLOSES.findall(pr.get("body") or "")} | {pr.get("number")}
    # The comment's real parent, not the number typed in the link: a link can pair one issue with another's comment.
    parent = re.fullmatch(rf"https://api\.github\.com/repos/{re.escape(repo)}/issues/(\d+)",
                          (plan or {}).get("issue_url") or "", re.I) if repo else None
    return (bool(where and plan and parent) and where[0] in closes and int(parent.group(1)) in closes
            and plan.get("id") == where[1] and by_juan(plan, owner)
            and PLAN_OK.fullmatch(first_line(plan)) is not None)


def prs_closing(issue, pulls):
    """Open PRs whose body closes this issue, so a plan approval on the issue rejudges them."""
    return [p["number"] for p in pulls if issue in {int(n) for n in CLOSES.findall(p.get("body") or "")}]


def required_jobs(profile, files):
    if profile["docs_only_paths"] and files and matches_all(files, profile["docs_only_paths"]):
        return profile["docs_only_checks"]
    return profile["required_checks"]


def codex_clean(head, reviews, comments):
    """Codex finished on this exact commit and found nothing (a clean review is a summary, not a review object)."""
    if any(metrics.is_codex(r.get("user")) and r.get("commit_id") == head for r in reviews):
        return False, "Codex left findings on the head commit"
    # Only the real Codex app counts as clean evidence; anyone could post a look-alike comment.
    bodies = [c.get("body") or "" for c in comments
              if (c.get("user") or {}).get("login") == CODEX_BOT and (c.get("user") or {}).get("type") == "Bot"]
    for body in reversed(bodies):
        state = re.search(r"codex-review-state:v1 (\{.*?\}) -->", body)
        review = (json.loads(state.group(1)).get("code_review") or {}) if state else {}
        if review.get("commit_sha") == head:
            if review.get("status") != "completed":
                return False, "Codex review of the head commit has not finished"
            if review.get("has_any_findings") is not False or review.get("has_unresolved_findings") is not False:
                return False, "Codex has findings on the head commit"
            return True, "Codex finished with no findings on the head commit"
    return False, "no finished Codex review of the head commit (comment `@codex review`)"


def ci_passed(pr, check_runs, required):
    latest = {}
    for run in check_runs:
        if run["name"] == GATE_JOB:  # the merge-gate workflow's own job, still running while it judges
            continue
        if run["name"] not in latest or run.get("id", 0) > latest[run["name"]].get("id", 0):
            latest[run["name"]] = run
    if not latest:
        return False, "no CI run on the head commit"
    waiting = sorted(n for n, r in latest.items() if r.get("status") != "completed")
    if waiting:
        return False, "CI still running: " + ", ".join(waiting)
    failed = sorted(n for n, r in latest.items() if r.get("conclusion") not in CI_DONE_OK)
    if failed:
        return False, "CI failed: " + ", ".join(failed)
    problems = []
    for name in required:
        run = latest.get(name)
        if run is None:
            problems.append(f"required job {name} did not run")
        elif (run.get("app") or {}).get("slug") != CI_PRODUCER:
            problems.append(f"required job {name} is not from GitHub Actions")
        elif run.get("conclusion") != "success":
            problems.append(f"required job {name} ended {run.get('conclusion')}, not success")
        else:
            links = [p for p in run.get("pull_requests") or [] if p.get("number") == pr.get("number")]
            if not links:
                problems.append(f"required job {name} is not linked to this PR")
            elif any((p.get("base") or {}).get("sha") != pr["base"]["sha"] for p in links):
                problems.append(f"base branch moved since {name} ran; update the branch and let CI run again")
    if problems:
        return False, "; ".join(problems)
    return True, "required CI passed on the head commit: " + ", ".join(required)


def verdict(pr, files, reviews, comments, check_runs, profile=None, profile_note=None, owner="jpgquant",
            plan=None, gate=False, repo="", broken=False, rewritten=()):
    """Return ("PASS" | "HOLD" | "FAIL", reasons). `plan` is the comment the `Plan approved:` line links to;
    `rewritten` lists the files that already existed on the base branch and change here;
    `broken` says that no profile could be used because a copy is invalid, not because there is none."""
    head = pr["head"]["sha"]
    approved = juan_approved(head, comments, owner)
    fails, holds, notes = [], [], []
    if pr.get("state") != "open" or pr.get("merged"):
        fails.append("PR is not open")
    if pr.get("draft"):
        fails.append("PR is a draft")
    if pr.get("mergeable") is False:
        fails.append("PR conflicts with its base branch")
    elif pr.get("mergeable") is None:
        fails.append("GitHub has not finished checking for conflicts; run again shortly")
    if broken:
        fails.insert(0, f"{profile_note or 'invalid profile'}; repair it on the base branch first")
    checks = ci_passed(pr, check_runs, required_jobs(profile, files) if profile else NO_PROFILE_CHECKS)
    for ok, reason in (checks, codex_clean(head, reviews, comments)):
        (notes if ok else fails).append(reason)
    body = pr.get("body") or ""
    trusted = bool(profile) and profile["merge_mode"] == "trusted"
    decided = trusted and juan_decided(head, comments, owner)
    has_reviewer = trusted and profile.get("approver") == "reviewer"
    reviewed = has_reviewer and reviewer_approved(head, comments, owner, body)
    written, labelled = tier(body), label_tiers(pr)
    tiers = labelled | ({written} if written else set())
    level = max(tiers, key=TIERS.index, default=None)
    if written is None:
        holds.append("tier missing or unsure in the metrics block")
    elif labelled - {written}:
        notes.append(f"the label says {', '.join(sorted(labelled))} and the Tier line says {written}; the higher one counts")
    if level == "red":
        holds.append("red tier")
    amber = [f for f in files if profile and matches(f, profile["amber_paths"])]
    if ("amber" in tiers or amber) and not (decided or reviewed or plan_approved(pr, plan, owner, repo)):
        what = f"amber path changed ({', '.join(amber)}), so this PR" if amber else "amber PR"
        fails.append(f"{what} needs a `Plan approved: <link>` line linking Juan's own `Plan approved` comment here")
    if matches_any(files, REVIEW_FILES):
        outside = [f for f in files if not f.startswith("reviews/")]
        if outside:
            fails.append("a review PR may change only reviews/; outside it: " + ", ".join(outside))
    paths = held_paths(files, profile["red_tier_paths"] if profile else ())
    if held_paths(files) and not (pr.get("title") or "").startswith("rules:"):
        fails.append("a protected file changed, so the title must start with `rules:`")
    only_juan = LOCKED + tuple(profile["red_tier_paths"] if profile else ()) + (() if decided else NOT_BY_REVIEWER)
    if paths and level == "amber" and (decided or reviewed) and not matches_any(paths, only_juan):
        notes.append("protected path settled by " + ("Juan's recorded decision" if decided else "the reviewer"))
    elif paths:
        holds.append("protected or red path: " + ", ".join(paths))
        if level in ("green", "amber"):
            holds.append(f"tier says {level} but a held path changed; check the label")
    saved = [f for f in rewritten if profile and matches(f, profile["saved_result_paths"])]
    if saved:
        holds.append("a saved result changed; add a new run instead, or Juan approves: " + ", ".join(saved))
    gates = [f for f in files if profile and matches(f, profile["manual_gate_paths"])]
    if gates:
        holds.append("manual gate (Juan's check on his Mac) for: " + ", ".join(gates))
    plain_docs = bool(files) and not paths and not amber and matches_all(files, profile["docs_only_paths"] if profile else ())
    if trusted and (has_reviewer or profile.get("needs_approval")) and not (reviewed or approved or plain_docs):
        fails.append(f"needs the reviewer's PR comment `Reviewer approves {head[:10]}` (skills/project-reviewer.md)" if has_reviewer
                     else f"the profile copies disagree about the reviewer, so this needs Juan's own PR comment `Approve {head[:10]}`")
    if fails:
        return "FAIL", fails + notes
    ask = f"needs Juan's own PR comment `Approve {head[:10]}`"
    if profile is None or profile["merge_mode"] != "trusted":
        why = profile_note or ("merge_mode is strict" if profile else "no usable profile")
        if gate and approved:
            return "PASS", [f"Juan approved commit {head[:10]}; Juan merges this PR: {why}"] + holds + notes
        return "HOLD", [f"Juan merges this PR: {why}"] + holds + notes + ([] if approved else [ask])
    if holds and not approved:
        return "HOLD", holds + notes + [ask]
    if holds:
        notes.append(f"Juan approved commit {head[:10]} in his own PR comment")
    return "PASS", notes


def saved_gate(statuses):
    """(ok, reason) from the newest merge-gate status the workflow saved (GitHub lists the newest first).

    A missing status never passes, even without a gate workflow on the base branch: Juan merges that PR by hand."""
    saved = next((s for s in statuses if s.get("context") == STATUS_CONTEXT
                  and (s.get("creator") or {}).get("login") == GATE_BOT), None)
    if saved is None:
        return False, "no merge-gate status on the head commit"
    if saved.get("state") != "success":
        return False, f"the saved merge-gate status is still {saved.get('state')}: {saved.get('description')}"
    return True, "the saved merge-gate status is green"


def origin_repo():
    try:
        url = subprocess.run(["git", "remote", "get-url", "origin"], capture_output=True, text=True,
                             check=True, cwd=metrics.ROOT).stdout.strip()
    except (OSError, subprocess.CalledProcessError):
        return None
    parts = re.sub(r"\.git$", "", url).replace(":", "/").rstrip("/").split("/")
    return "/".join(parts[-2:]) if len(parts) >= 2 else None


def file_text(repo, path, ref, token):
    data = metrics.get(f"repos/{repo}/contents/{path}?ref={ref}", token)
    return base64.b64decode(data["content"]).decode("utf-8") if isinstance(data, dict) else None


def send(method, path, data, token):
    request = urllib.request.Request(f"{metrics.API}/{path}", method=method, data=json.dumps(data).encode(), headers={
        "Authorization": f"Bearer {token}", "Accept": "application/vnd.github+json",
        "Content-Type": "application/json"})  # urllib would call it a form, which Claude's GitHub access refuses
    with urllib.request.urlopen(request, timeout=30):
        pass


def merge_pr(repo, number, head, token):
    """Merge exactly the judged commit and leave the comment the weekly report counts. Returns the exit code."""
    try:
        send("PUT", f"repos/{repo}/pulls/{number}/merge", {"merge_method": "squash", "sha": head}, token)
    except urllib.error.HTTPError as error:
        print(f"NOT MERGED: GitHub refused ({error.code}): {error.read().decode(errors='replace')[:300]}")
        return 1
    print(f"MERGED: {repo}#{number} at {head[:10]}")
    note = f"Merged by Claude: merge check PASS at {head[:10]}"
    try:
        send("POST", f"repos/{repo}/issues/{number}/comments", {"body": note + FOOTER}, token)
    except urllib.error.URLError as error:
        print(f"The comment failed ({error}); post it by hand: {note}")
    return 0


def post_status(repo, head, status, reasons, token):
    """Set the merge-gate commit status on the head commit; only success lets the ruleset allow a merge."""
    run = os.environ.get("GITHUB_RUN_ID")
    data = {"state": "success" if status == "PASS" else "failure", "context": STATUS_CONTEXT,
            "description": f"{status}: {next((r for r in reasons if r.startswith('needs Juan')), reasons[0])}"[:140]}
    if run:
        data["target_url"] = f"{os.environ.get('GITHUB_SERVER_URL', 'https://github.com')}/{repo}/actions/runs/{run}"
    send("POST", f"repos/{repo}/statuses/{head}", data, token)


def load_profile(repo, base_sha, token):
    """Every readable copy of the repo's profile, from base branches only. Returns (profile, note, broken)."""
    texts, problems = [], []
    sources = [(repo, "docs/profile.yaml", base_sha, False), (repo, "projects", base_sha, True)]
    if repo.casefold() != metrics.FACTORY_REPO.casefold():
        sources.append((metrics.FACTORY_REPO, "projects", "main", True))
    for where, path, ref, is_dir in sources:
        try:
            if is_dir:
                entries = metrics.get(f"repos/{where}/contents/{path}?ref={ref}", token)
                for entry in entries if isinstance(entries, list) else []:
                    if entry.get("name", "").endswith(".yaml"):
                        text = file_text(where, entry["path"], ref, token)
                        # The file name counts too, so a copy that lost its repo line is broken, not missing.
                        if (entry["name"][:-5].casefold() == repo.split("/")[-1].casefold() or
                                re.search(rf"^repo:\s*[\"']?{re.escape(repo)}[\"']?\s*(#.*)?$", text, re.M | re.I)):
                            texts.append((f"{where}:{entry['path']}", text))
            else:
                texts.append((f"{where}:{path}", file_text(where, path, ref, token)))
        except urllib.error.HTTPError as error:
            # A product's token cannot read the factory repo; in its own repo a 403 is an outage, not a missing file.
            if error.code != 404 and not (error.code == 403 and where.casefold() != repo.casefold()):
                raise
    found = []
    for source, text in texts:
        profile, why = check_profile(text or "", repo)
        (found.append(profile) if profile else problems.append(f"{source}: {why}"))
    if problems:
        return None, "invalid profile: " + "; ".join(problems), True
    if not found:
        return None, f"no profile for {repo} on the base branch", False
    return strictest(found), None, False


def judge(repo, number, token, gate=False, merge=False, waits=GATE_WAITS):
    base = f"repos/{repo}"
    pr = metrics.get(f"{base}/pulls/{number}", token)
    for _ in range(5 if gate else 0):
        # GitHub works out conflicts after the first read; the gate waits, since no later event may rerun it.
        if pr.get("mergeable") is not None or pr.get("state") != "open":
            break
        time.sleep(3)
        pr = metrics.get(f"{base}/pulls/{number}", token)
    head = pr["head"]["sha"]
    profile, note, broken = load_profile(repo, pr["base"]["sha"], token)
    link, plan = plan_link(pr.get("body") or "", repo), None
    if link:
        try:
            plan = metrics.get(f"{base}/issues/comments/{link[1]}", token)
        except urllib.error.HTTPError as error:
            if error.code not in (403, 404):
                raise
    entries = metrics.get_all(f"{base}/pulls/{number}/files", token)
    status, reasons = verdict(
        pr,
        # A rename also counts its old path, so moving a protected file out is held too.
        [name for f in entries for name in (f["filename"], f.get("previous_filename")) if name],
        metrics.get_all(f"{base}/pulls/{number}/reviews", token),
        metrics.get_all(f"{base}/issues/{number}/comments", token),
        metrics.get_all(f"{base}/commits/{head}/check-runs", token, "check_runs"),
        profile, note, owner=repo.split("/")[0], plan=plan, gate=gate, repo=repo, broken=broken,
        rewritten=rewritten(entries))
    if status == "PASS" and not gate:
        # AGENTS.md: never merge while merge-gate is red, even when this check alone would pass (S8.4).
        ok, reason = saved_gate(metrics.get_all(f"{base}/commits/{head}/statuses", token))
        if merge and not ok and waits:
            print(f"Waiting for GitHub: {reason}")
            time.sleep(GATE_WAIT_SECONDS)
            return judge(repo, number, token, merge=True, waits=waits - 1)  # everything again, nothing remembered
        status, reasons = ("PASS", reasons + [reason]) if ok else ("FAIL", [reason] + reasons)
    print(f"{status}: {repo}#{number} at {head[:10]}")
    for reason in reasons:
        print(f"- {reason}")
    if gate:
        post_status(repo, head, status, reasons, token)
        print(f"Posted {STATUS_CONTEXT} {'success' if status == 'PASS' else 'failure'} on {head[:10]}")
        return 0
    if status == "PASS":
        if merge:
            return merge_pr(repo, number, head, token)
        print(f"Merge: python tools/merge_check.py {number} --repo {repo} --merge")
    return {"PASS": 0, "FAIL": 1, "HOLD": 2}[status]


def main(argv=None):
    parser = argparse.ArgumentParser()
    parser.add_argument("number", type=int)
    parser.add_argument("--repo", default=origin_repo())
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--gate", action="store_true", help="post the verdict as the merge-gate commit status")
    mode.add_argument("--merge", action="store_true", help="merge the PR if everything passes (D-046)")
    mode.add_argument("--issue", action="store_true", help="number is an issue: list the open PRs that close it")
    mode.add_argument("--open", action="store_true", help="ignore number: list every open PR that is not a draft (after main moves)")
    args = parser.parse_args(argv)
    if not args.repo:
        sys.exit("cannot tell the repo from git; pass --repo owner/name")
    token = os.environ.get("GH_TOKEN") or sys.exit("GH_TOKEN is not set")
    if not (args.issue or args.open):
        return judge(args.repo, args.number, token, args.gate, args.merge)
    # Listing only: the workflow judges each PR in its own run, serialized per PR, so no stale verdict lands last.
    # Drafts are left out: they always fail, and marking one ready judges it again.
    pulls = [p for p in metrics.get_all(f"repos/{args.repo}/pulls?state=open", token) if not p.get("draft")]
    for number in [p["number"] for p in pulls] if args.open else prs_closing(args.number, pulls):
        print(number)
    return 0


if __name__ == "__main__":
    sys.exit(main())
