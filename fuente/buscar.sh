#!/bin/sh
# Busca fotos con licencia libre en Wikimedia Commons para un oficio y hace hojas de miniaturas para elegirlas mirándolas.
# Uso: sh fuente/buscar.sh <oficio> "<búsqueda 1>" "<búsqueda 2>" ...   → fotos/<oficio>/q<n>/.taste-skill/found.json y hojas en $HOJAS
SKILL="C:/Users/lanza/.claude/skills/design-taste-frontend"
o="$1"; shift; n=0
for q in "$@"; do
  n=$((n+1)); d="fotos/$o/q$n"; mkdir -p "$d"
  node "$SKILL/scripts/photos.mjs" search "$q" --count 20 --min 1200 --out "$d" >/dev/null 2>&1
  python fuente/hoja.py "$d/.taste-skill/found.json" "$HOJAS/$o-q$n.jpg" 0 2>&1 | sed "s#^#$o q$n ($q): #"
done
