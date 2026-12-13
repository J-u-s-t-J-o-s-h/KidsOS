# Little World

Extract the ZIP, then double-click Launch.cmd or open LittleWorld.html in Chrome or Edge with hardware acceleration enabled. The HTML alone contains the complete offline experience. No server, sign-in or installer is needed. A browser with WebGL 2 is required. Press Home on the toolbar to reset the camera. Reload to reset the world.

## First visit

Watch the 35-second opening or tap to skip. Try the train icon and Ride, then use the whistle. Choose the sprout and Feed, then touch the lake. Switch to Night and find the moving lighthouse beam. The camera icon opens the crystal cave and other viewpoints.

## Controls

- Orbit by dragging, zoom by wheel or pinch. Click an animal to follow it. Tap water for ripples, the locomotive for its whistle or the lighthouse to toggle its light.
- Escape or 1 returns home. 2 walks, 3 flies, 4 dives, 5 rides the locomotive, 6 tours and 7 enters the cave. Space skips the introduction or whistles during a ride.
- While walking, flying or diving, drag to look. WASD moves and Q/E descends or ascends in flight and water. On touchscreens hold the left and right chevrons for reverse and forward, and the vertical arrows to change depth or altitude.
- The camera menu also replays the intro by reloading. The train menu includes Follow, Ride, Whistle and Beacon. The whistle enables sound. Tap the speaker to toggle generated ambience.
- Choose Tree or Flower and tap open grass in the meadow. Tracks, steep ground, paths, buildings and shorelines exclude planting. Select Home to finish. Changes last until reload.
- Sun and cloud icons change time and weather. Auto restores the respective cycle. The upper controls change rendering detail, enter fullscreen or hide the interface. Press H or tap the canvas to restore it.
- Eco reduces resolution and turns off shadow maps. Auto adjusts internal resolution with measured frame time. High follows display density up to 2x.

## Source and architecture

The source uses JavaScript ES modules, Three.js 0.180.0, WebGL 2, GLSL and Web Audio. All models, textures, sound synthesis and motion are generated locally. The Three.js MIT license is included in THREE-LICENSE.txt and in the HTML. No third-party art or remote runtime requests.

- main.js owns the world, simulation clock, camera splines, input picking, rendering and quality. shell.html supplies the UI. Each subsystem attaches objects to the shared scene and registers frame callbacks.
- map.js provides elevations, shoreline and exclusion rules. terrain.js builds the indexed surface, tunnel, cave and rocks. flora.js batches trees and meadow plants and animates growth.
- water.js generates noise textures, waves, foam, fish habitat, falling water and interactive ripple rings. atmosphere.js handles sky, light, weather and fog.
- rail.js uses arc length along the line for train motion. animals.js updates articulated creatures and batches their parts. village.js builds the structures and villagers. sound.js synthesizes sound after user input.

To rebuild on Windows x64, install Node.js and Python 3, then run npm install and npm run build in this folder. Only rebuilding requires development packages. To repeat QA, install Python Playwright and Chrome, create work/screens and outputs, and run python shots.py, python check.py and python normal.py from this folder. film.py additionally needs FFmpeg on PATH. The separately supplied silent movie was rendered from the intro at 30 frames per second before the final tunnel lighting pass.

## Validation and scope

Headless Chrome used ANGLE Direct3D11 on an NVIDIA GeForce RTX 5090. A short high-detail 2560 by 1440 orbit averaged 144 animation frames per second across 180 measured intervals after warmup. The daylight overview had 101 draw calls and about 991,000 submitted triangles. These are render-loop measurements, not sustained frame-time statistics. Other GPUs and physical touchscreens were not benchmarked.

Screenshots contain ten actual 1920 by 1080 renders. The checks also sampled the intro, tunnel ride, cave, planting menus, feeding, weather, mobile viewport and detail controls. Sound output was not independently auditioned.

This is a miniature sandbox. Water uses simulated highlights and sky reflections. Wildlife uses local movement rules. Walk mode follows terrain and does not provide full collision against individual objects. Free cameras and transitions can pass through scenery. The opening and train ride are composed for landscape displays.
