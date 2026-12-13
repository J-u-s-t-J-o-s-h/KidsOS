#!/usr/bin/env bash
# Run from the repository root under Linux. Work only on regular files.
set -euo pipefail
umask 077
mkdir -p work outputs
base=https://downloads.raspberrypi.com/raspios_lite_arm64/images/raspios_lite_arm64-2026-12-11/2026-12-11-raspios-trixie-arm64-lite.img.xz
src=work/base.img.xz
root=work/root.ext4
out=outputs/KidsOS-Pi4.img
test ! -e "$out" && test ! -e "$out.xz" || { echo 'Use a fresh output directory.'; exit 1; }
if [[ ! -f "$src" ]]; then curl -fSL --retry 3 "$base" -o "$src"; fi
echo "90ecad90745ae6eaaed5d3ae1641496ad076d77a9117a752ed98afbbd6ad92d4  $src" | sha256sum -c -
xz -dc "$src" > "$out"
python3 - <<'PY'
import struct,secrets,shutil
from pathlib import Path
with open('outputs/KidsOS-Pi4.img','rb') as f:
    f.seek(462)
    offset,n=struct.unpack_from('<II',f.read(16),8)
    assert (offset,n)==(1064960,5029888)
    f.seek(offset*512)
    with open('work/root.ext4','wb') as r:
        shutil.copyfileobj(f,r,4*1024**2)
key=secrets.token_hex(8)
Path('outputs/wifi.key').write_text(key)
Path('work/connection.key').write_text(Path('pi/wifi.template').read_text().replace('@KEY@',key))
PY
e2fsck -fn "$root"
cat > work/inject <<'END'
mkdir /opt/kidsos
write LittleWorld.html /opt/kidsos/LittleWorld.html
write host.py /opt/kidsos/host.py
set_inode_field /opt/kidsos mode 040755
set_inode_field /opt/kidsos/LittleWorld.html mode 0100644
set_inode_field /opt/kidsos/host.py mode 0100644
write work/connection.key /etc/NetworkManager/system-connections/KidsOS.nmconnection
set_inode_field /etc/NetworkManager/system-connections/KidsOS.nmconnection mode 0100600
set_inode_field /etc/NetworkManager/system-connections/KidsOS.nmconnection uid 0
set_inode_field /etc/NetworkManager/system-connections/KidsOS.nmconnection gid 0
write pi/kidsos.service /etc/systemd/system/kidsos.service
write pi/kidsos-wifi.service /etc/systemd/system/kidsos-wifi.service
set_inode_field /etc/systemd/system/kidsos.service mode 0100644
set_inode_field /etc/systemd/system/kidsos-wifi.service mode 0100644
symlink /etc/systemd/system/multi-user.target.wants/kidsos.service /etc/systemd/system/kidsos.service
symlink /etc/systemd/system/multi-user.target.wants/kidsos-wifi.service /etc/systemd/system/kidsos-wifi.service
rm /etc/systemd/system/multi-user.target.wants/userconfig.service
symlink /etc/systemd/system/userconfig.service /dev/null
rm /etc/systemd/system/multi-user.target.wants/rpi-eeprom-update.service
write /dev/null /etc/cloud/cloud-init.disabled
END
debugfs -w -f work/inject "$root" >work/inject.log 2>work/inject.err
cat work/inject.err
if grep -v '^debugfs ' work/inject.err | grep -q .; then exit 1; fi
e2fsck -fn "$root"
for file in /opt/kidsos/host.py /opt/kidsos/LittleWorld.html /etc/systemd/system/kidsos{,-wifi}.service /etc/NetworkManager/system-connections/KidsOS.nmconnection; do
 debugfs -R "dump $file work/check" "$root"
 case "$file" in
 *.service) cmp work/check "pi/$(basename "$file")";;
 *.nmconnection) cmp work/check work/connection.key;;
 *) cmp work/check "$(basename "$file")";;
 esac
done
dd if="$root" of="$out" bs=1M seek=520 conv=notrunc status=none
xz -T4 -2 -k "$out"
sha256sum "$out" "$out.xz" > outputs/SHA256SUMS.txt
