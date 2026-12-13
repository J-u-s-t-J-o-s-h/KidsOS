# DabbleDuck family playtest

Run Start-Playtest.ps1 in Windows PowerShell on the host. Alternatively run python playtest.py with one or more private IPv4 addresses including their subnet prefixes, followed by --port 8173. Use a trusted home LAN only. Keep the host awake. Open the printed URL in Chrome or Edge on each PC. Use one tab per child. The first two active tabs share a world. Close spare tabs and wait eight seconds to free their seats.

Pick Duck, Fox, Bunny, Bear or Cat, a color and an accessory. Press Play. Use arrows, WASD, touch arrows or tap the ground. Tap a nearby picture to walk to its activity. The map shows all destinations. Use the portrait to change clothes. Wave, send a heart or tap the other explorer. The friend button takes you to the other explorer's last position or joins their activity. Island returns only the current player to the world.

Try letting one child turn over a card and the other find its pair. Also try growing three flowers together and feeding the ducks. The server saves every board change, including unfinished rounds. The train whistle is shared. Art and coloring are individual. Each animal keeps an outfit and up to 20 pictures in the current browser when storage is available. Use the same browser profile and URL to reopen them.

The server serves the game, /health build hash and /island game updates. It keeps positions and gestures in memory. Saved scores are linked to a random browser identifier. There are no accounts or access codes. Anyone on the allowed network can join. Do not port forward.

Run python build.py after editing, then refresh clients. Run python test_island.py for two Chrome sessions and python test_kids.py for standalone play with Playwright. Opening LittleWorld.html as a file gives solo play. Append ?classic to the file URL for the original controls. The existing PC image builder packages the solo HTML. Hosting multiplayer from a booted PC will also require starting the LAN server and connecting the kiosk to it. The Pi build remains separate.

## Team games on the LAN

Use Map, then Sky by the lighthouse or Picnic by the orchard. In the second browser tap the highlighted friend button to travel there. One player gets both controls for practice until a partner arrives. Each completed challenge swaps roles. Returning to the island leaves the other player in practice mode after the next update. Reloaded or disconnected tabs can occupy a seat for up to eight seconds.

* Sky Rescue has five ducklings to find. One pilot steers left and right, the other up and down. Both badges turn green as the balloon lines up. Practice naming directions out loud.
* Picnic Pals has six orders. One player identifies the fruit and the other counts one to three pieces and taps the matching dots. Mistakes allow retries. Use the note button to hear your job again.

Run python test_team.py from the project directory for a two-browser test. These two activities use the Python server and appear only in the LAN build. Future bootable media should run the same server locally.

## Later milestone

Build a walk-in cinema on the island. Use a parent-selected Jellyfin library and keep credentials on the host. Start with shared play and pause, then test subtitles, seeking, reconnects and offline availability on the travel server. No Jellyfin connection is required by the current game.


## 3D island and family controls

Camera cycles through four distances and heights. Walk over the planks on the low footbridge. Railway bridge rails block passage. Walkers wait for the train and return to their last safe point if a moving car reaches them. There is no damage. The map shows rescues, picnic orders, pairs, flowers and feedings for this browser. Use different browser profiles for separate scores. Opening a different address or clearing browser data creates a separate identity.

Tap the 3D animals near the pier to color. Wide screens show a live 3D preview. Saving a picture adds a companion to the gallery. Sketches only follow you when enabled in the gallery while colored ocean animals live in the aquarium. Freehand strokes become voxel sculptures. Artwork stays local, so the other player cannot see these pets.

On the computer running the game, open http://127.0.0.1:8174/ for the dashboard. The admin port is always the game port plus one. No password is set. Only users on this computer can reach the controls. The dashboard pauses connected clients, changes the island sky and light, lists scores and downloads a backup. It cannot control standalone files.

The server writes family-saves/island.json atomically after game changes. The backup contains anonymous player IDs, outfits, scores, settings and activity state. Keep it private. To restore, close the host process completely, preserve the current file, copy the chosen backup as island.json in the save folder and restart. Art, positions and gestures are excluded. Run python test_restart.py to exercise two starts in a temporary folder.


## Aquarium, drawing and adoption

Choose Aquarium on the map or My aquarium after saving an ocean animal. The first visit imports colored animals from the current explorer's gallery. Each tank displays eight creations. Use the arrows for more tanks. Tap the water or Feed to attract the animals. Aquarium entries are saved independently of the twenty-picture gallery.

Choose Draw for freehand pen, chalk, spray, rainbow, eraser, fill bucket, a straight line or five shapes. Tap to stamp, drag for size. The six templates replace the current canvas. Undo brings the previous drawing back. The history holds sixteen changes while the drawing is open.

Choose Pets to customize a puppy, kitten or rabbit, or roll the dice. Adopt replaces the current companion for that explorer. Pet choices, art and aquarium entries are stored in the browser and are excluded from server backups. Use the same game address, browser profile and explorer each time.

In Family controls, Stop closes both LAN game listeners. Start opens them again. Restart cycles both listeners and clears active connections, preserving saved rounds and settings. The host process and loopback dashboard stay up, so restarting this way does not reload Python code. Leave the host process running for dashboard access. To change Python code or restore files, exit the host process completely. Open clients automatically retry. Use Pause for short breaks.

Run python test_admin.py, python test_habitats.py and python test_restart.py to exercise the new UI, persistence and port lifecycle using isolated test servers.

## Fishing and collecting

Gallery keeps existing drawings. Tap Fly under a sketch to bring it into the world, tap Flying to put it back, or use Hide all. Up to three can fly per explorer. Artwork, selected drawings and aquarium colors remain on the original browser.

Choose Fishing on the south beach. A friend can join by tapping the friend button. Tap Cast, wait for the nibble, then Reel and Release. There is no time limit. With a populated aquarium, the first catch of each trip is one of your own animals. Later casts have a 45 percent chance of a custom catch. The other player sees the species with standard colors. Fishing never consumes food or removes animals from the tank.

Each browser starts with three scoops. Walk over the golden acorns, tap one to approach it, or use Find acorns at the striped shop. Trade two for six scoops. A successful duck or aquarium feeding uses one scoop from the same bag. Each player's balance and catch count appear in Family controls. On the LAN they are included in the game save. Standalone play keeps a separate browser bag.

Run python test_inventory.py and python test_outdoors.py to check inventory and the two-player boat.