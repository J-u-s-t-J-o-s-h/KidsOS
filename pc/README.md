# Little World PC live test

This is an offline single-player test for an Intel or AMD 64-bit PC. It boots a Debian Live 13.8 Xfce session and opens the game in Firefox ESR kiosk mode. It does not include the Raspberry Pi hotspot, multiplayer server or the older KidsOS desktop. Changes made in the game disappear when you shut down.

1. Use an expendable USB drive of 8 GB or more. Writing this ISO overwrites the selected drive. Verify the physical model and capacity before proceeding.
2. Use a raw-image writer with verification. Write LittleWorld-PC.iso directly to the USB. Do not format any partitions Windows offers to format after flashing.
3. With the spare USB attached, use the one-time boot menu during startup. On the MSI Vector try F11 repeatedly, then select the UEFI entry for that USB. Leave Windows Boot Manager and firmware settings unchanged.
4. Choose Play offline. If the graphics fail, try the compatibility option at the next boot. The latter can be slow.
5. Tap Skip intro to begin. Drag to orbit, scroll to zoom, press 5 to ride, 4 to dive and 1 to return home. Use the speaker icon for sound.
6. Press Alt+F4 to exit Firefox. Use the Xfce menu to shut down. Once powered off, remove the USB and start the PC normally. To reopen the game from Xfce, press Alt+F2 and enter /opt/kidsos/play.

This is a test desktop with normal Linux tools. It is not a childproof kiosk. Avoid opening internal drives or the Debian installer.

## Build

Run bash pc/build.sh from a clean repository root on Linux with xorriso, squashfs-tools, curl and coreutils. The script accepts the pinned Debian Live image in work/pc/debian.iso or downloads it. If the Debian current-live directory has rotated, use the matching version from the Debian archive. The SHA-256 check is mandatory. The output goes in outputs/. The build replays Debian boot records, replaces the live boot menus and adds the game and a read-only SquashFS layer containing the Xfce launcher. Source for the base OS is available from Debian. The custom ISO is a local test artifact.
