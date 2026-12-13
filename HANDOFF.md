# KidsOS playtest handoff

Use the separate KidsOS-next checkout for one assistant at a time. Start by checking git status -sb and git log -1 --oneline. The base is the island travel milestone on dabbleduck-playtest. Keep changes on next-playtest. Leave review, public pushes, merging and deployment to Josh. Never access live saves, other checkouts, parent controls on the live host, keys or credentials. This checkout shares Git metadata and is not a security sandbox.

## First task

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
- Test duplicate taps, simultaneous players, pause, reconnect and restart with temporary saves. Keep touch targets large for ages 3 to 5. Avoid external services and reading-heavy instructions. Do not commit screenshots, saves or logs.
