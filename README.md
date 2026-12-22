# Webs de ejemplo por oficio (ImpactWere)

Once webs de demostración: las nueve de los bots de citas, la de restaurante y la de gimnasio. Cada una lleva dentro el **bot de verdad**
funcionando en el navegador (chat de la web) y su **panel** en `/<oficio>/panel/`. Los negocios, personas y precios
son inventados (los del `negocio.json` de cada bot).

Publicadas en https://impactwere.github.io/oficios-web/ :

| Oficio | Carpeta | Bot del que sale |
|---|---|---|
| Peluquería | `peluqueria/` | `Plantillas/Peluquería/BOT_peluqueria-bot` |
| Estética | `estetica/` | `Plantillas/Estética/BOT_estetica-bot` |
| Fisioterapia | `fisioterapia/` | `Plantillas/Fisioterapia/BOT_fisioterapia-bot` |
| Veterinaria | `veterinaria/` | `Plantillas/Veterinaria/BOT_veterinaria-bot` |
| Clínica | `clinica/` | `Plantillas/Clínica/BOT_clinica-bot` |
| Academia | `academia/` | `Plantillas/Academia/BOT_academia-bot` |
| Óptica | `optica/` | `Plantillas/Óptica/BOT_optica-bot` |
| Taller | `taller/` | `Plantillas/Taller/BOT_taller-bot` |
| Escuela infantil | `escuela-infantil/` | `Plantillas/Escuela_infantil/BOT_escuela-infantil-bot` |
| Restaurante | `restaurante/` | `Plantillas/Restaurante/BOT_restaurante-bot` (carta y menú del día de su `negocio.json`) |
| Gimnasio | `gimnasio/` | código de `Proyectos/OFZ_Gym/BOT_ofz-gym-bot` con la ficha **inventada** `fuente/fichas/gimnasio.json` |

## Cómo se generan

```
npm install
npm run generar                 # las 11 y la portada
node fuente/generar.mjs taller  # solo una
npm run ver                     # http://localhost:8080
```

- El **diseño** de cada web es suyo y está en `fuente/disenos/<oficio>/` (`pagina.mjs`, `estilo.css`, `escena.js`); el porqué de cada uno,
  en `fuente/disenos/DIRECCIONES.md`. Para ver solo un cambio de diseño, sin rehacer bot y panel: `SOLO_PAGINA=1 node fuente/generar.mjs taller`.
  La portada con todas: `node fuente/generar.mjs galeria`.
- Los textos de cada web están en `fuente/contenido/<oficio>.mjs`. Servicios, precios, equipo, horario y respuestas
  de las preguntas frecuentes salen del `negocio.json` del bot (las preguntas se citan con `'@id'`).
- `<oficio>/index.html`, `estilo.css`, `escena.js`, `chat.js`, `legal.html`, `bot.js`, `panel/` e `icono.svg` son **generados**: no se editan a mano.
  Si cambia un bot de citas (`python oficios.py` en la base), se vuelve a generar y se sube.
- Cada web guarda sus datos en el navegador con su propio prefijo (`<clave>-fs:` y `<clave>-web-tel`).
- Fotos: Wikimedia Commons con licencia libre, en `<oficio>/assets/img/` con su `credits.json`; los créditos salen
  en una línea al pie. Son fotos provisionales, no del negocio.
- Direcciones sin número y sin teléfono real (regla de las webs de ejemplo).

## Restaurante y gimnasio

- No son bots de citas: su contenido (`fuente/contenido/restaurante.mjs`, `gimnasio.mjs`) da `servicios(n)` para la
  tabla de precios (carta o cuotas) y no lleva equipo. `hechos` y `lista` pueden ser funciones de la ficha.
- El gimnasio no tiene plantilla propia: usa el **código** del bot de OFZ Gym (cliente) con una ficha inventada
  (`ficha: 'gimnasio.json'`) y su propio motor en `fuente/gimnasio/` (Excel en el navegador, página de pago de prueba
  en `gimnasio/pago/`). Lo que ese código dice con datos de OFZ escritos a mano (prefijo de pago, ahorro del anual, Bizum) se cambia al generar con `codigo: [[de, a]]`; los textos del panel, con `panel: [[de, a]]`.
  Si un «de» deja de existir, `npm run generar` falla y avisa: hay que revisar el cambio del bot.
- `bot.js` del gimnasio pesa ~1,1 MB por ExcelJS (el bot guarda las cuotas en un Excel).
