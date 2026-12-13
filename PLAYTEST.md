# DabbleDuck playtest 1

Open LittleWorld.html directly in Chrome or Edge. The distributed copy is called DabbleDuck.html. Pick Duck or Fox. Use the portrait to switch players. The island is the activity picker. Drag to turn it or tap the big picture buttons. Tap the village to draw, the lake to feed ducks, the meadow to plant and the sea in front of the island to color. Explore supports drag to turn and held direction buttons. Home always returns to the island.

Try one prompt at a time. Let the child pick first. If they get stuck, ask them to make a flower grow or paint a turtle. See if they can return home and find their saved picture. Note where they needed help. There are no analytics.

The two picture profiles keep separate galleries of up to 20 images each in local browser storage when available. Reopening an image and saving creates a new copy. The garden and lighting are shared. USB live mode resets everything on shutdown. This is a playtest, not a locked OS. Alt+F4 returns to Xfce. Use its shutdown menu. Do not install Debian.

For the original desktop controls append ?classic to the local file URL. The HTTP multiplayer server retains its earlier interface. No changes to the Pi image. The offline English prompts in clips.json were synthesized locally with Microsoft Zira. Run python test_kids.py with Playwright and Chrome to exercise the child flows. The PC build produces outputs/DabbleDuck-PC.iso.

## Home network playtest

Run Start-Playtest.ps1 from a Windows PowerShell session on the host, or run python playtest.py with the desired private IPv4 address/prefix followed by --port 8173. Use this only on a trusted LAN. No router port forwarding is needed. Visit the printed address on each PC. The server exposes the game and its build hash only. The dedicated /play path selects the picture profiles. No account, multiplayer slot or shared gallery is required.

Refresh after a rebuild. Keep using the same URL and browser profile for saved artwork. Switching between Wi-Fi and Ethernet addresses changes browser storage. The health endpoint reports the SHA-256 of LittleWorld.html. Once a build is approved, retain that exact file for the PC ISO builder and compare it with the game extracted from the image. Local artwork is not bundled.
