"""Create a private printable pairing card beside the image. Requires qrcode."""
from pathlib import Path
import qrcode
from qrcode.image.svg import SvgPathImage
key=Path('outputs/wifi.key').read_text().strip()
assert len(key)==16 and key.isalnum()
def svg(text):
    return qrcode.make(text,image_factory=SvgPathImage,box_size=9,border=4).to_string().decode()
card="""<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<title>Little World | Travel card</title>
<style>
body{max-width:780px;margin:6vh auto;padding:25px;font:18px/1.5 system-ui;color:#154355}
h1{font:700 48px Georgia;margin:0}small{font-weight:bold;letter-spacing:2px;color:#067a74}
main{display:flex;flex-wrap:wrap;gap:16px;margin:22px 0}section{flex:1;border:2px solid #bed9dc;border-radius:22px;text-align:center;padding:10px}
svg{width:220px;height:220px;display:block;margin:auto}h2{font-size:22px;margin:10px}
code{font-size:19px}strong{color:#067a74}a{color:inherit}</style>
<small> KIDS OS &nbsp; / &nbsp; TRAVEL CARD </small><h1>Little World</h1>
Start the Pi with the game USB. When <strong>Little World</strong> appears, use the Camera app on each iPad to scan both codes in order. Keep this card private.
<main><section><h2>1 &nbsp; Join Wi-Fi</h2>WIFICODE<strong>Little World</strong><br><code>WIFIKEY</code></section>
<section><h2>2 &nbsp; Open Safari</h2>URLCODE<a href="http://10.42.0.1:8080/">http://10.42.0.1:8080/</a><br>Bookmark on both iPads.</section></main>
Stay on the Wi-Fi even if the iPad reports no internet. Skip the opening and tap <strong>2 / 2</strong> on both screens to meet in the meadow. Hold the right arrow to walk. Drag the scenery to turn.
<p>Use one tab per iPad. If you see <b>Full</b>, close any extra game tabs and wait 12 seconds. Session changes reset when the Pi restarts.</p>"""
Path('outputs/Travel-Card.html').write_text(card.replace('WIFICODE',svg(f'WIFI:T:WPA;S:Little World;P:{key};;')).replace('WIFIKEY',key).replace('URLCODE',svg('http://10.42.0.1:8080/')),encoding='utf8')
