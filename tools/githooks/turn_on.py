"""Turn on this clone's pre-commit secret check when a Claude chat starts (D-049).

Git never copies the core.hooksPath setting, so every new clone starts with the check off. `.claude/settings.json`
runs this script at the start of a chat. It says nothing when the check is on and otherwise tells Juan and Claude in
one line. It changes that one setting only when it is empty, and it never stops a chat.
"""

import json
import os
import pathlib
import subprocess
import sys

HOOKS = "tools/githooks"
ROOT = pathlib.Path(__file__).resolve().parents[2]
OFF = "Secret check: OFF or broken in this clone. Do not commit until it is fixed: "


def git(*args):
    return subprocess.run(["git", "-C", str(ROOT), "config", *args], capture_output=True, text=True, timeout=5)


def turn_on():
    """The line to show, or None when the check was already on."""
    hook = ROOT / HOOKS / "pre-commit"
    if not hook.is_file():
        return OFF + f"{HOOKS}/pre-commit is missing."
    if not os.access(hook, os.X_OK):
        return OFF + f"{HOOKS}/pre-commit is not executable, so Git skips it."
    found = git("--type=path", "--get", "core.hooksPath")
    if found.returncode == 0:
        folder = found.stdout.rstrip("\n")
        if (ROOT / folder).resolve() == (ROOT / HOOKS).resolve():
            return None
        return OFF + f"core.hooksPath is `{folder}`, not `{HOOKS}`. It was left as it is."
    if found.returncode != 1:  # 1 means "not set"; anything else is an error
        return OFF + f"could not read the Git setting ({found.stderr.strip()})."
    saved = git("--local", "core.hooksPath", HOOKS)
    if saved.returncode:
        return OFF + f"could not save the Git setting ({saved.stderr.strip()})."
    return "Secret check: it was off in this clone and is now on."


def main():
    try:
        message = turn_on()
    except (OSError, subprocess.SubprocessError) as error:
        message = OFF + f"could not run Git ({error})."
    if message:
        print(json.dumps({"systemMessage": message, "hookSpecificOutput": {
            "hookEventName": "SessionStart", "additionalContext": message}}))
    return 0


if __name__ == "__main__":
    sys.exit(main())
