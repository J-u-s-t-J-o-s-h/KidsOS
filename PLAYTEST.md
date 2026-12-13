# DabbleDuck family playtest

Run Start-Playtest.ps1 in Windows PowerShell on the host. Alternatively run python playtest.py with one or more private IPv4 addresses including their subnet prefixes, followed by --port 8173. Use a trusted home LAN only. Keep the host awake. Open the printed URL in Chrome or Edge on each PC. Use one tab per child. The first two active tabs share a world. Close spare tabs and wait eight seconds to free their seats.

Pick Duck or Fox, a color and a hat. Press Play. Use arrows, WASD, touch arrows or tap the ground. Tap a nearby picture to walk to its activity. The map shows all destinations. Use the portrait to change clothes. Wave, send a heart or tap the other explorer. The friend button takes you to the other explorer's last position or joins their activity. Island returns only the current player to the world.

Try letting one child turn over a card and the other find its pair. Also try growing three flowers together and feeding the ducks. The board and both activities share progress until the server stops. The train whistle is shared. Art and coloring are individual. Each animal keeps an outfit and up to 20 pictures in the current browser when storage is available. Use the same browser profile and URL to reopen them.

The server serves the game, /health build hash and /island game updates. It keeps anonymous positions, outfits, signals and game state in memory. There are no accounts or access codes. Anyone on the allowed network can join. Do not port forward.

Run python build.py after editing, then refresh clients. Run python test_island.py for two Chrome sessions and python test_kids.py for standalone play with Playwright. Opening LittleWorld.html as a file gives solo play. Append ?classic to the file URL for the original controls. The existing PC image builder packages the solo HTML. Hosting multiplayer from a booted PC will also require starting the LAN server and connecting the kiosk to it. The Pi build remains separate.
