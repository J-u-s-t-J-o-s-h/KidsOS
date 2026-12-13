#!/bin/sh
set -eu
exec >"$HOME/kidsos-session.log" 2>&1
profile="$HOME/.littleworld"
mkdir -p "$profile"
cat >"$profile/user.js" <<'PREF'
user_pref("browser.shell.checkDefaultBrowser", false);
user_pref("browser.aboutwelcome.enabled", false);
user_pref("browser.startup.firstrunSkipsHomepage", true);
user_pref("browser.startup.homepage_override.mstone", "ignore");
user_pref("browser.sessionstore.resume_from_crash", false);
user_pref("datareporting.policy.dataSubmissionEnabled", false);
user_pref("webgl.force-enabled", true);
user_pref("webgl.disabled", false);
user_pref("browser.tabs.warnOnClose", false);
PREF
if grep -qw nomodeset /proc/cmdline; then export LIBGL_ALWAYS_SOFTWARE=1; fi
export MOZ_ENABLE_WAYLAND=0
exec firefox-esr --no-remote --profile "$profile" --kiosk file:///opt/kidsos/LittleWorld.html
