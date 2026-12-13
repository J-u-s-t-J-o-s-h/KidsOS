# KidsOS • Little World for two

A Raspberry Pi 4B can serve one shared island to two browsers over its own Wi-Fi. The Pi runs the session and each tablet draws the scene locally. No internet or cellular plan is required. This repository contains the Little World application and Pi travel host, separate from the x86 KidsOS desktop.

## Play in the car

1. Use a spare USB drive. Writing the image erases that drive. In Raspberry Pi Imager select Pi 4, use a custom image and choose KidsOS-Pi4.img.xz. Leave OS customization off. Check the selected drive, write and verify.
2. With power off, put the normal microSD aside and connect the game USB. Use a stable Pi-compatible supply. Let the first boot finish before trying to connect. USB boot has to be in the Pi EEPROM boot order. See [Raspberry Pi boot documentation](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#usb-mass-storage-boot).
3. On each iPad join **Little World** with the private travel card. Remain connected when warned about no internet. Open [the game](http://10.42.0.1:8080/) in Safari, one tab per player. Bookmark it. No App Store installation or router is needed.
4. Skip the introduction. Tap **2 / 2** on both screens. The two penguins face each other in the meadow. Hold the right arrow to move forward, left to back up, and drag the world to turn. Choose Home for the island view.
5. Try planting a flower on one screen and opening the same meadow on the other. Try feeding ducks, changing the sky or turning off the lighthouse together.

## How the session works

The two seats are assigned by join order. A disconnected seat expires after 10 seconds. Close extra tabs if you see Full. An ellipsis means the client is reconnecting. Keep both iPads on the same hotspot. Try http://10.42.0.1:8080/health to check the server. Recharge and test at home before the first trip.

The penguin represents the last walking position while the player uses a different camera. Players share the train clock, sky settings, lighthouse, planted objects and water interactions. Cameras, sounds and wildlife behavior are simulated independently. Wildlife positions can diverge. No chat, names, accounts or internet services. Changes last until the server restarts. There is no persistent save system or managed vehicle shutdown yet. Use power with orderly shutdown support for regular car use. The USB filesystem is writable, so sudden power loss can damage it.

## Developer quick start

Run Python 3.10+ with `python host.py` and open http://127.0.0.1:8080/ in two browser windows. For a trusted LAN, pass --bind followed by the host's specific LAN address. Never expose the port to the public internet. The game trusts both clients on the private Wi-Fi. Opening LittleWorld.html directly runs single-player mode.

The standard-library server only serves the game, health status and bounded JSON synchronization requests. crew.js polls roughly eight times per second, sending player pose and queued events with batch IDs. The server orders plant actions and sends missing history to new clients. A session epoch detects restarts. Mobile touch devices start with reduced pixel density, no MSAA and no shadow maps. Use Detail to change quality. Rebuild with npm install and npm run build after changing source.

### Build a private USB image

Run `bash pi/build.sh` from a fresh checkout on Linux x86-64 with Bash, Python 3, curl, xz-utils, e2fsprogs, coreutils and at least 12 GB free. No raw device path or root access required. The script uses a pinned Raspberry Pi OS Lite ARM64 image, verifies the SHA-256, works on a copy, adds the systemd units and NetworkManager AP profile, checks the root filesystem, and writes a raw image and compressed copy under outputs. The Wi-Fi regulatory country is US. Change the iw country in pi/kidsos-wifi.service before building for a different region. No SSH or remote administration is enabled by this project.

With Python qrcode installed, run `python pi/card.py` to generate outputs/Travel-Card.html. **The image, card and wifi.key contain the private network credential. Keep them out of Git.** Each build creates a different key. Use the matching card. Do not use the travel image as a general-purpose Linux desktop.

### Verification

Run `python multiplayer_test.py` with Python Playwright and Chrome installed. The test opens two isolated touch browser sessions against a loopback host. It checks joining, movement, a garden action, lighting, weather, feeding and the beacon. Physical USB boot, Wi-Fi association, iPadOS Safari, power cycling and sustained mobile frame rates still need real-device testing. The desktop benchmark below applies to the earlier single-player version.

---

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
