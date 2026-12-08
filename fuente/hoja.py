# Hoja de miniaturas de las fotos encontradas (para elegirlas mirándolas).
# Uso: python fuente/hoja.py fotos/<oficio>/.taste-skill/found.json salida.jpg [desde]
import json, sys, io, time, urllib.request, urllib.parse
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw, ImageFont

d = json.load(open(sys.argv[1], encoding="utf-8"))["photos"]
desde = int(sys.argv[3]) if len(sys.argv) > 3 else 0
d = d[desde:desde + 24]
UA = {"User-Agent": "impactwere-oficios-web/1.0 (photo picker)"}


def mini(p):
    nombre = urllib.parse.unquote(p["page"].split("File:")[1])
    u = "https://commons.wikimedia.org/wiki/Special:FilePath/" + urllib.parse.quote(nombre) + "?width=480"
    for intento in range(4):  # Commons limita si se piden muchas a la vez: reintenta con pausa
        try:
            im = Image.open(io.BytesIO(urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=40).read())).convert("RGB")
            im.thumbnail((480, 320))
            return p["id"], im
        except Exception:
            time.sleep(3 * (intento + 1))
    return p["id"], None


with ThreadPoolExecutor(2) as ex:
    res = list(ex.map(mini, d))
cols = 4
filas = (len(res) + cols - 1) // cols
hoja = Image.new("RGB", (cols * 490, filas * 345), "white")
dib = ImageDraw.Draw(hoja)
try:
    f = ImageFont.truetype("arial.ttf", 20)
except Exception:
    f = ImageFont.load_default()
for i, (pid, im) in enumerate(res):
    x, y = (i % cols) * 490 + 5, (i // cols) * 345 + 5
    if im:
        hoja.paste(im, (x, y))
    dib.rectangle([x, y + 318, x + 200, y + 342], fill="black")
    dib.text((x + 4, y + 320), f"{i + desde} {pid}", fill="yellow", font=f)
hoja.save(sys.argv[2], quality=80)
print("ok", len(res))
