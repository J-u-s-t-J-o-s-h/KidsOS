#!/bin/bash
# Build from repository root. Never open or write block devices.
set -euo pipefail
mkdir -p work/pc outputs
cd work/pc
base=debian.iso
out=../../outputs/LittleWorld-PC.iso
test ! -e "$out" || exit 1
if [[ ! -f "$base" ]]; then
 curl -fSL --retry 2 https://cdimage.debian.org/debian-cd/current-live/amd64/iso-hybrid/debian-live-13.8.0-amd64-xfce.iso -o "$base"
fi
echo '99e40aa5a1602454f28042a1199852e90c283182f29ba3736cb4f3f0fe174dae  debian.iso' | sha256sum -c -
xorriso -indev "$base" -osirrox on -extract /md5sum.txt oldmd5c -extract /sha256sum.txt oldshac
mkdir -p overlay/{boot/grub,isolinux,live}
mkdir -p layer/opt/kidsos layer/etc/xdg/autostart layer/usr/share/applications
cp ../../LittleWorld.html layer/opt/kidsos/LittleWorld.html
cp ../../pc/session.sh layer/opt/kidsos/play
cp ../../pc/kidsos.desktop layer/etc/xdg/autostart/
cp ../../pc/kidsos.desktop layer/usr/share/applications/
mksquashfs layer overlay/live/zz-kidsos.squashfs -noappend -all-root -action 'chmod(0755)@true' -no-progress
printf 'filesystem.squashfs\nzz-kidsos.squashfs\n' >overlay/live/filesystem.module
cp ../../LittleWorld.html overlay/
cat >overlay/boot/grub/grub.cfg <<'GRUB'
set timeout=5
set default=0
menuentry 'Little World  |  Play offline' {
 linux /live/vmlinuz-6.12.117+deb13-amd64 boot=live components noswap noeject quiet findiso=${iso_path}
 initrd /live/initrd.img-6.12.117+deb13-amd64
}
menuentry 'Little World  |  Compatibility graphics' {
 linux /live/vmlinuz-6.12.117+deb13-amd64 boot=live components noswap noeject nomodeset findiso=${iso_path}
 initrd /live/initrd.img-6.12.117+deb13-amd64
}
GRUB
cat >overlay/isolinux/isolinux.cfg <<'BIOS'
default game
prompt 0
timeout 30
label game
 kernel /live/vmlinuz-6.12.117+deb13-amd64
 append initrd=/live/initrd.img-6.12.117+deb13-amd64 boot=live components noswap noeject quiet
BIOS
(
 cd overlay
 for h in md5 sha256;do
  grep -vE '  \./(boot/grub/grub.cfg|isolinux/isolinux.cfg)$' "../old${h%256}c" > "${h}sum.txt"
  "${h}sum" ./boot/grub/grub.cfg ./isolinux/isolinux.cfg ./LittleWorld.html ./live/zz-kidsos.squashfs ./live/filesystem.module >> "${h}sum.txt"
 done
)
xorriso -indev "$base" -outdev "$out" -map overlay / -boot_image any replay -commit -end
xorriso -indev "$out" -report_el_torito plain -osirrox on -extract /LittleWorld.html proof2.html -extract /live/zz-kidsos.squashfs proof.sq
cmp ../../LittleWorld.html proof2.html
cmp overlay/live/zz-kidsos.squashfs proof.sq
cd ../../outputs
sha256sum LittleWorld-PC.iso > LittleWorld-PC.sha256
