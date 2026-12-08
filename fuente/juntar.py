# Junta los found.json de las búsquedas de un oficio en <oficio>/.taste-skill/found.json (para photos.mjs fetch).
# Uso: python fuente/juntar.py <oficio>
import json, glob, os, sys
o = sys.argv[1]; vistos = {}; fotos = []
for f in sorted(glob.glob(f"fotos/{o}/**/.taste-skill/found.json", recursive=True)):
    for p in json.load(open(f, encoding="utf-8"))["photos"]:
        if p["id"] not in vistos: vistos[p["id"]] = 1; fotos.append(p)
os.makedirs(f"{o}/.taste-skill", exist_ok=True)
json.dump({"note": "búsquedas juntadas por fuente/juntar.py", "photos": fotos}, open(f"{o}/.taste-skill/found.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(o, len(fotos), "candidatas")
