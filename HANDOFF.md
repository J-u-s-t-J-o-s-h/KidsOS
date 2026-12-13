# KidsOS playtest handoff

Use the separate KidsOS-next checkout for one assistant at a time. Start by checking git status -sb and git log -1 --oneline. The base is the island travel milestone on dabbleduck-playtest. Keep changes on next-playtest. Leave review, public pushes, merging and deployment to Josh. Never access live saves, other checkouts, parent controls on the live host, keys or credentials. This checkout shares Git metadata and is not a security sandbox.

## Paste this into Claude Code, Cursor, Scout or another assistant

> Work only in the assigned KidsOS-next checkout on next-playtest. Read HANDOFF.md and WORKLOG.md first. Check Git status, recent commits and outstanding diffs before editing. Follow the session record rules below. Record your starting point immediately, update WORKLOG.md after every meaningful change or test, and leave a checkpoint before stopping, including when blocked or interrupted. Explain what changed, why, which files, how you verified it, and exactly where to resume. Commit the log locally with your work. Report the branch, commit IDs, outstanding edits and latest log entry in your reply. Never rely on chat history alone. If you cannot write to the checkout, return a completed log entry in chat and clearly say what you could not save. Do not deploy, push, merge or touch household data.

## Session record rules

1. Read the latest entries in [WORKLOG.md](WORKLOG.md). Run `git status -sb`, `git log -5 --oneline`, `git diff --stat` and `git diff --cached --stat`. Record existing edits separately. Never take credit for or overwrite another contributor's work.
2. Append a dated entry using the template before editing. Update it as you go, including failed attempts, reverted changes, decisions and remaining risks. Add short source comments where a future reader would otherwise miss an important constraint. Preserve earlier entries.
3. Record the exact commands and results, including skipped checks. Distinguish local edits, committed work and verified deployment. Never include personal data, raw logs, credentials or saves.
4. Include the entry with the implementation commit. Record its hash in a follow-up log commit or identify it by the unique entry ID in the commit subject. Do not amend a commit to include its own hash. If work cannot be committed, list the pending files and reason. Leave a specific next step even if time runs out.

## Returning after cooldown

In the development checkout, compare WORKLOG.md with Git history and the working tree. From the main checkout, use `git show next-playtest:WORKLOG.md`, `git log --oneline HEAD..next-playtest` and `git diff --stat HEAD...next-playtest`. Check the development checkout separately for uncommitted files. Report discrepancies before resuming. Local commits are invisible to GitHub-only assistants until shared.

## Suggested next task if still open

Make a short cooperative delivery run on the western track. One child can play alone. Let both children contribute to the same three deliveries when connected. Carry a basket from the farm, follow large picture signs to matching produce crates and hear a cheerful cue on each match. Use existing bundled sounds. Give one coin to each participant once. Include a replay button. Keep Drive, Solo and Race working. Start with a small playable change, then run tests and commit locally. Report the commit, test results and anything untested.

## Run locally on Windows

From the checkout root, use Python 3, Chrome and Playwright. Three.js and esbuild are needed for builds. Use the installed parent dependencies and work/esbuild.exe if available. Otherwise use the versions in package.json.

    python build.py
    python test_inventory.py
    python test_restart.py
    python test_journey.py
    python test_ranch.py
    python test_outdoors.py
    python playtest.py 127.0.0.1/8 --port 18751 --saves work/sandbox

Open http://127.0.0.1:18751/play in two independent browser profiles. The local test admin is on port 18752. Stop only your own test server when finished. Never use the household ports 8173 and 8174. Use synthetic data only. Keep USB and Pi packaging out of this milestone.

## How it fits together

- Edit JS and CSS sources. Rebuild the tracked LittleWorld.html with build.py. The LAN game uses HTTP. The classic standalone view is separate.
- kids.js handles menus. adventure.js handles routes, input and player sync. activities.js owns temporary scenes. ranch.js builds the permanent landmarks and the farm and garage activities. Drive lets the truck leave the track. Tour follows the road and steering switches to manual control. journey.js draws the road and hangar, handles flight and shows remote vehicles. Walk or drive through either end arch to wrap. The green pedal speeds up assisted laps. Stars give extra speed.
- island.py serializes actions and saves version 1 snapshots. ranch.py handles shared plots, personal rewards and ordered checkpoints. A crop takes three taps. The harvester earns two items. Feeding the bunny earns one coin. Selling yields two per item. Gold paint costs three. Unlocks persist. Races in progress are temporary.
- Test duplicate taps, simultaneous players, pause, reconnect and restart with temporary saves. Keep touch targets large for ages 3 to 5. Avoid external services and reading-heavy instructions. Do not commit screenshots, saves or raw runtime logs. Commit the written WORKLOG.md.
