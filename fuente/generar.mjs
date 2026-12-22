// Genera las webs de ejemplo de los oficios (una carpeta por oficio) con su bot de citas funcionando en el navegador.
//   <oficio>/index.html    la web (textos de fuente/contenido/<oficio>.mjs + servicios, equipo y horario del negocio.json del bot)
//   <oficio>/legal.html    aviso legal, privacidad y cookies
//   <oficio>/bot.js        el motor del bot del oficio (el MISMO código que Plantillas/<Oficio>/BOT_<x>/src), empaquetado
//   <oficio>/panel/        el panel del bot (su public/index.html) con acceso y vuelta a la web
//   <oficio>/estilo.css    su diseño y  <oficio>/escena.js  su pieza interactiva (de fuente/disenos/<oficio>/)
//   index.html             la portada con las webs
// La composición de cada web es suya: fuente/disenos/<oficio>/pagina.mjs. Aquí solo está el armazón que todas necesitan
// (cabecera del documento, franja de demostración, legal en el pie, chat). SOLO_PAGINA=1 no vuelve a empaquetar el bot.
// Uso:  npm run generar            (todas)      ·   node fuente/generar.mjs peluqueria   (una)
import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(AQUI, '..');
const PLANTILLAS = process.env.PLANTILLAS || path.resolve(RAIZ, '..'); // la variable, para generar desde una copia de trabajo (git worktree)
const ADAPT = path.join(AQUI, 'adaptadores');
const ORDEN = ['peluqueria', 'estetica', 'fisioterapia', 'veterinaria', 'clinica', 'academia', 'optica', 'taller', 'escuela-infantil', 'restaurante', 'gimnasio'];
// la ficha del negocio: la del bot (negocio.json) o, si el contenido trae «ficha», una inventada que vive en fuente/fichas/
const rutaFicha = (c, BOT) => (c.ficha ? path.join(AQUI, 'fichas', c.ficha) : path.join(BOT, 'negocio.json'));
const pedidos = process.argv.slice(2);
const oficios = (pedidos.length ? pedidos : ORDEN).filter((o) => fs.existsSync(path.join(AQUI, 'contenido', `${o}.mjs`)));

// políticas de seguridad (CSP): la web y la legal sin nada en línea; el panel y el pago con estilos en línea
// porque sus plantillas base usan atributos style="" (scripts y conexiones siguen cerrados)
const CSP_WEB = `<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; frame-src 'none'; object-src 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests">\n<meta name="referrer" content="strict-origin-when-cross-origin">`;
const CSP_LEGAL = `<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'none'; style-src 'self'; img-src 'self' data:; font-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'">\n<meta name="referrer" content="strict-origin-when-cross-origin">`;
const CSP_PANEL = `<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; frame-src 'none'; object-src 'none'; base-uri 'self'; form-action 'self'">\n<meta name="referrer" content="strict-origin-when-cross-origin">`;
// los <script> en línea de una página pasan a archivos de su carpeta (el primero sin id se llama como «base»)
function sacaScripts(h, dir, base, cabecera) {
  let n = 0;
  const out = h.replace(/<script( id="([a-z-]+)")?>\n?([\s\S]*?)<\/script>/g, (m, _a, id, codigo) => {
    const nombre = id ? `${id}.js` : n ? `${base}-${n + 1}.js` : `${base}.js`; if (!id) n++;
    fs.writeFileSync(path.join(dir, nombre), `// ${cabecera}: no editar aquí\n${codigo}`);
    return `<script src="${nombre}"></script>`;
  });
  return { html: out, n };
}
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const b = (s) => esc(s).replace(/\*([^*]+)\*/g, '<b>$1</b>'); // *negrita* en los textos
const sinNumero = (calle) => String(calle).replace(/,?\s*(nave|local|portal|n\.?º)?\s*\d+[\wºª.]*.*$/iu, '').trim(); // la calle sin número, ni nave, piso ni local
const euros = (n) => `${String(n).replace('.', ',')} €`;

// ---------- colores: a partir de los de la marca se sacan la tinta, el fondo y los grises de la página ----------
const hex = (h) => { h = h.replace('#', ''); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); };
const aHex = (c) => `#${c.map((x) => Math.round(Math.max(0, Math.min(255, x))).toString(16).padStart(2, '0')).join('')}`;
const mezcla = (a, b2, t) => aHex(hex(a).map((x, i) => x + (hex(b2)[i] - x) * t));
// contraste WCAG entre dos colores; oscurece un color hasta llegar a «min» sobre el fondo dado
const lum = (h) => { const [r, g, b2] = hex(h).map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b2; };
const contraste = (a, b2) => { const [x, y] = [lum(a), lum(b2)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
function legible(c, fondos, min = 4.6) { let t = 0, r = c; while (fondos.some((f) => contraste(r, f) < min) && t < 1) { t += 0.02; r = mezcla(c, '#000000', t); } return r; }
function tema(t) {
  return {
    marca: t.marca, marca2: t.marca2, marca3: t.marca3 || mezcla(t.marca2, '#0a0a0a', 0.45), celeste: t.acento,
    tinta: t.tinta || mezcla(t.marca2, '#0b0b0d', 0.72), gris: mezcla(t.marca2, '#5a5a5a', 0.72),
    linea: mezcla(t.marca, '#e6e3de', 0.86), fondo: t.fondo || mezcla(t.acento, '#faf8f4', 0.93), suave: mezcla(t.acento, '#f3f1ec', 0.8),
  };
}

// ---------- fotos (las baja photos.mjs fetch a <oficio>/assets/img, con sus tamaños y sus créditos) ----------
const POSICIONES = new Map(); // encuadres de las fotos del oficio que se está generando
function foto(o, f, { sizes = '(max-width: 899px) 100vw, 50vw', lazy = true, hero = false } = {}) {
  usadas.get(o).add(f.id);
  const dir = path.join(RAIZ, o, 'assets', 'img');
  const base = `photo-${f.id}`;
  const ancho = (n) => fs.existsSync(path.join(dir, `${base}-${n}.webp`));
  const mayor = [base, `${base}-1280`, `${base}-960`, `${base}-500`].find((x) => fs.existsSync(path.join(dir, `${x}.webp`)));
  if (!mayor) throw new Error(`${o}: falta la foto ${f.id} (photos.mjs fetch)`);
  const [w, h] = medidas(path.join(dir, `${mayor}.webp`));
  const src = [ancho(500) && `assets/img/${base}-500.webp 500w`, ancho(960) && `assets/img/${base}-960.webp 960w`, ancho(1280) && `assets/img/${base}-1280.webp 1280w`, mayor === base && `assets/img/${base}.webp ${w}w`].filter(Boolean).join(', ');
  const img = `<img src="assets/img/${mayor}.webp" srcset="${src}" sizes="${sizes}" width="${w}" height="${h}" alt="${esc(f.alt)}" ${lazy ? 'loading="lazy"' : 'fetchpriority="high"'} decoding="async" data-source="stand-in" data-subject="${esc(f.tema || 'foto')}"${f.pos ? ` class="pos-${f.id}"` : ''}>`;
  if (f.pos) POSICIONES.set(f.id, f.pos); // el encuadre va en tema.css: la CSP no deja estilos en línea
  if (hero && fs.existsSync(path.join(dir, `${base}-780x975.webp`))) return `<picture data-phone-fill><source media="(max-width: 639px)" srcset="assets/img/${base}-780x975.webp 780w" sizes="100vw">${img}</picture>`;
  return img;
}
// ancho y alto de un .webp (VP8, VP8L o VP8X) sin dependencias
function medidas(f) {
  const d = fs.readFileSync(f);
  const tipo = d.toString('ascii', 12, 16);
  if (tipo === 'VP8X') return [1 + d.readUIntLE(24, 3), 1 + d.readUIntLE(27, 3)];
  if (tipo === 'VP8L') { const n = d.readUInt32LE(21); return [1 + (n & 0x3fff), 1 + ((n >> 14) & 0x3fff)]; }
  return [d.readUInt16LE(26) & 0x3fff, d.readUInt16LE(28) & 0x3fff];
}
const usadas = new Map();
function creditos(o) {
  const todas = JSON.parse(fs.readFileSync(path.join(RAIZ, o, 'assets', 'img', 'credits.json'), 'utf8')).photos;
  const por = new Map();
  for (const p of todas.filter((x) => usadas.get(o).has(x.id))) {
    const k = `${p.by}|${p.licence}`; if (!por.has(k)) por.set(k, { ...p, n: 0 }); por.get(k).n++;
  }
  const trozos = [...por.values()].map((p) => `<a href="${esc(p.page)}">${esc(p.by)}</a> (${esc(p.licence)}${p.n > 1 ? `, ${p.n} fotos` : ''})`);
  return trozos.length ? `Fotos de Wikimedia Commons: ${trozos.join(', ')}.` : '';
}

const WA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.2 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .1-3.3-.8-2.8-1.1-4.5-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.3 0 .5l-.4.6-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.7-.2 1.2z"/></svg>';
const PANEL = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></svg>';
const charlaHtml = (lineas) => lineas.map(([q, t]) => (q === 'botones' ? `<div class="cm-botones">${t.map((x) => `<span>${esc(x)}</span>`).join('')}</div>` : `<p class="cm ${q}">${b(t)}</p>`)).join('\n          ');

// ---------- la página ----------
function pagina(o, c, n) {
  const T = tema(c.tema);
  const icono = `<svg viewBox="0 0 24 24" aria-hidden="true">${c.icono || n.marca?.icono || ''}</svg>`;
  const calle = sinNumero(n.direccion).replace(new RegExp(`,\\s*${n.ciudad}$`), '');
  // servicios con precio: los del negocio.json (oficios de citas) o los que saque el contenido de su ficha (carta, cuotas…)
  const serv = c.servicios ? c.servicios(n) : (c.tarifa.servicios || n.servicios.map((s) => s.id)).map((id) => n.servicios.find((s) => s.id === id)).filter(Boolean);
  const precio = (s) => (s.precioTexto ? s.precioTexto : s.precio === 0 ? 'Gratis' : `${s.desde ? 'desde ' : ''}${euros(s.precio)}`);
  const dura = (s) => (!s.duracion ? '' : s.duracion >= 60 && s.duracion % 60 === 0 ? `${s.duracion / 60} h` : `${s.duracion} min`);
  const quien = c.equipo ? (c.equipo.lista ? c.equipo.lista(n) : (n.profesionales || []).map((p) => ({ ...p, ...(c.equipo.personas?.[p.id] || {}) }))) : [];
  const textoFaq = (id) => { const f = (n.faqs || n.faq || []).find((x) => x.id === id) || {}; return f.texto || f.respuesta || ''; };
  const apertura = c.visita.apertura || n.apertura || [];
  for (const [, a] of c.faq.items) if (a.startsWith('@') && !textoFaq(a.slice(1))) throw new Error(`${o}: no existe la pregunta ${a} en el negocio.json`);
  const filas = apertura.map((l) => { const i = l.indexOf(':'); if (i > 0 && i < 40) return [l.slice(0, i), l.slice(i + 1).trim()]; const m = l.match(/^(.*?),?\s+(cerrado)$/i); if (m) return [m[1], 'Cerrado']; const d = l.match(/^(.*?)\s+(de \d.*)$/); return d ? [d[1], d[2][0].toUpperCase() + d[2].slice(1)] : [l, '']; });
  const fuentes = `../fuentes-web/${c.clave}.css`; // letras servidas desde la web (sin Google); si cambian: python ../Herramientas_comunes/fuentes_locales.py --consulta "<c.fuentes.google>" fuentes-web/<clave>.css
  const h = c.hero;
  return `<!DOCTYPE html>
<html lang="es" data-type="service" data-oficio="${c.clave}">
<head>
<meta charset="utf-8">
${CSP_WEB}
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Demo · ${esc(c.titulo)}</title>
<meta name="description" content="${esc(c.descripcion)}">
<meta name="page-type" content="service">
<meta name="site-kind" content="other">
<meta name="theme-color" content="${T.marca2}">
<meta property="og:type" content="website">
<meta property="og:locale" content="es_ES">
<meta property="og:title" content="Demo · ${esc(n.nombre)} · ${esc(n.ciudad)}">
<meta property="og:description" content="${esc(c.descripcion)}">
<meta property="og:image" content="assets/img/photo-${h.foto.id}-960.webp">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="icono.svg" type="image/svg+xml">
<link rel="stylesheet" href="${fuentes}">
<link rel="stylesheet" href="../css/sitio.css">
<link rel="stylesheet" href="tema.css">
<script src="chat.js"></script>
</head>
<body>
<!-- Plantilla «${esc(c.nombreOficio)}» de ImpactWere. Generada por fuente/generar.mjs: no editar aquí (textos en fuente/contenido/${o}.mjs,
     servicios, equipo y horario en el negocio.json del bot). Datos de demostración inventados. Fotos provisionales con licencia libre. -->
<a class="saltar" href="#principal">Saltar al contenido</a>
<div class="aviso-demo" role="note"><b>Web de demostración de ImpactWere</b><span class="aviso-largo"> · Así puede ser la web de tu ${esc(c.tuNegocio || 'negocio')}, con tus precios y tu asistente de WhatsApp.</span> <a href="https://impactwere.com/plantillas.html" target="_blank" rel="noopener">Ver todas las plantillas</a></div>

<header class="cab" id="cab">
  <div class="wrap cab-fila">
    <a class="marca" href="#">
      ${icono}
      <span>${esc(c.marcaCorta)}<small>${esc(c.nombreOficio)}</small></span>
    </a>
    <nav class="menu" id="menu" aria-label="Principal">
      <a href="#servicios">${esc(c.menu.servicios)}</a>
      <a href="#cita">${esc(c.menu.cita || 'Cita por WhatsApp')}</a>
      ${quien.length ? `<a href="#equipo">${esc(c.menu.equipo || 'Equipo')}</a>` : `<a href="#preguntas">Preguntas</a>`}
      <a href="#visita">Cómo llegar</a>
      <a class="menu-panel" href="panel/">${PANEL}${esc(c.panelDe)}</a>
    </nav>
    <button class="btn btn-p cab-cita" data-chat>${esc(c.cta.corto)}</button>
    <a class="cab-panel" href="panel/">${PANEL}Panel</a>
    <button class="menu-boton" id="menuBoton" aria-expanded="false" aria-controls="menu" aria-label="Abrir el menú"><span></span><span></span></button>
  </div>
</header>

<main id="principal">

<!-- 1 · Portada -->
<section class="hero" data-enter>
  <div class="wrap hero-rejilla">
    <div class="hero-texto">
      <p class="antetitulo">${esc(h.ante)}</p>
      <h1>${esc(h.h1)}</h1>
      <p class="entrada">${b(h.entrada)}</p>
      <div class="acciones">
        <button class="btn btn-p btn-g" data-chat>${WA}${esc(c.cta.largo)}</button>
        <a class="btn btn-s btn-g" href="#servicios">${esc(h.secundario)}</a>
      </div>
      <ul class="hechos">
        ${(typeof h.hechos === 'function' ? h.hechos(n) : h.hechos).map(([x, y]) => `<li><b>${esc(x)}</b> ${esc(y)}</li>`).join('\n        ')}
      </ul>
    </div>
    <div class="hero-foto">
      ${foto(o, h.foto, { sizes: '(max-width: 899px) 100vw, 44vw', lazy: false, hero: true })}
      <div class="charla" id="charla" aria-label="Ejemplo de conversación con el asistente">
        <div class="charla-cab"><span class="charla-av" aria-hidden="true">${icono}</span><span><b>${esc(c.marcaCorta)}</b><small>en línea</small></span></div>
        <div class="charla-cuerpo" id="charlaCuerpo">
          ${charlaHtml(h.charla)}
        </div>
      </div>
    </div>
  </div>
</section>

<!-- 2 · Servicios y precios -->
<section class="bloque" id="servicios">
  <div class="wrap">
    <div class="cabeza">
      <h2>${esc(c.tarifa.h2)}</h2>
      <p>${b(c.tarifa.p)}</p>
    </div>
    <div class="trat-rejilla">
      <ul class="tarifa" role="list">
        ${serv.map((s) => `<li><button data-chat data-texto="${esc((c.tarifa.frase || 'Quiero cita para {s}').replace('{s}', s.nombre.toLowerCase()))}"><span class="t-n">${esc(s.nombre)}<small>${esc([s.detalle, dura(s)].filter(Boolean).join(' · '))}</small></span><span class="t-p">${esc(precio(s))}</span></button></li>`).join('\n        ')}
      </ul>
      <div class="trat-fotos">
        <figure class="marco alto">${foto(o, c.tarifa.fotos[0], { sizes: '(max-width: 899px) 100vw, 40vw' })}</figure>
        <figure class="marco">${foto(o, c.tarifa.fotos[1], { sizes: '(max-width: 899px) 50vw, 20vw' })}</figure>
        <figure class="marco">${foto(o, c.tarifa.fotos[2], { sizes: '(max-width: 899px) 50vw, 20vw' })}</figure>
      </div>
    </div>
  </div>
</section>

<!-- 3 · Cita por WhatsApp (el asistente) -->
<section class="bloque oscuro" id="cita">
  <div class="wrap cita-rejilla">
    <div>
      <h2>${esc(c.cita.h2)}</h2>
      <p class="entrada">${b(c.cita.entrada)}</p>
      <ol class="pasos">
        ${c.cita.pasos.map(([x, y]) => `<li><b>${esc(x)}</b> ${b(y)}</li>`).join('\n        ')}
      </ol>
      <button class="btn btn-claro btn-g" data-chat>Probar el asistente ahora</button>
    </div>
    <div class="movil" aria-hidden="true">
      <div class="movil-pantalla">
        <div class="charla-cab"><span class="charla-av">${icono}</span><span><b>${esc(c.marcaCorta)}</b><small>en línea</small></span></div>
        <div class="movil-chat">
          ${charlaHtml(c.cita.chat)}
        </div>
      </div>
    </div>
  </div>
</section>

<!-- 4 · ${esc(c.especial.h2)} -->
<section class="bloque" id="${c.especial.id}">
  <div class="wrap dos">
    <figure class="marco grande">${foto(o, c.especial.foto)}</figure>
    <div>
      <h2>${esc(c.especial.h2)}</h2>
      <p class="entrada">${b(c.especial.entrada)}</p>
      <ul class="lista-ok">
        ${(typeof c.especial.lista === 'function' ? c.especial.lista(n) : c.especial.lista).map((x) => `<li>${b(x)}</li>`).join('\n        ')}
      </ul>
      <figure class="marco mini">${foto(o, c.especial.mini, { sizes: '(max-width: 899px) 100vw, 40vw' })}</figure>
    </div>
  </div>
</section>

<!-- 5 · ${esc(c.par.h2)} -->
<section class="bloque suave" id="${c.par.id}">
  <div class="wrap">
    <div class="cabeza">
      <h2>${esc(c.par.h2)}</h2>
      <p>${b(c.par.p)}</p>
    </div>
    <div class="par">
      ${c.par.tarjetas.map((t) => `<article class="tarjeta">
        <figure class="marco">${foto(o, t.foto, { sizes: '(max-width: 899px) 100vw, 45vw' })}</figure>
        <h3>${esc(t.h3)}</h3>
        <p>${b(t.p)}</p>
        <button class="enlace" data-chat data-texto="${esc(t.texto)}">${esc(t.boton)} →</button>
      </article>`).join('\n      ')}
    </div>
  </div>
</section>

${quien.length ? `<!-- 6 · Equipo -->
<section class="bloque" id="equipo">
  <div class="wrap">
    <div class="cabeza">
      <h2>${esc(c.equipo.h2)}</h2>
      <p>${b(c.equipo.p)}</p>
    </div>
    <div class="equipo n${quien.length}">
      ${quien.map((p) => `<article class="persona"><span class="ini" aria-hidden="true">${esc(p.nombre.replace(/^(Dra?\.)\s*/, '')[0])}</span><h3>${esc(p.nombre)}</h3><p class="rol">${esc(p.rolWeb || p.rol[0].toUpperCase() + p.rol.slice(1))}</p><p>${b(p.texto || '')}</p><button class="enlace" data-chat data-texto="${esc(p.frase || `Quiero cita con ${p.nombre}`)}">${esc(p.boton || `Cita con ${p.nombre}`)} →</button></article>`).join('\n      ')}
    </div>
  </div>
</section>` : ''}

<!-- 7 · Preguntas -->
<section class="bloque suave" id="preguntas">
  <div class="wrap dos dos-texto">
    <div>
      <h2>${esc(c.faq.h2)}</h2>
      <p class="entrada">${b(c.faq.entrada)}</p>
      <button class="btn btn-s" data-chat>Preguntar por WhatsApp</button>
    </div>
    <div class="faq">
      ${c.faq.items.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${a.startsWith('@') ? esc(textoFaq(a.slice(1))) : b(a)}</p></details>`).join('\n      ')}
    </div>
  </div>
</section>

<!-- 8 · Visita -->
<section class="bloque" id="visita">
  <div class="wrap dos">
    <div>
      <h2>${esc(c.visita.h2)}</h2>
      <p class="direccion">${esc(calle)}<span>${esc(n.ciudad)}</span></p>
      <table class="horario">
        <caption>Horario</caption>
        <tbody>
          ${filas.map(([d, x]) => `<tr><th scope="row">${esc(d)}</th><td>${esc(x || '—')}</td></tr>`).join('\n          ')}
        </tbody>
      </table>
      <div class="acciones">
        <a class="btn btn-p" href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(`${calle} ${n.ciudad}`).replace(/%20/g, '+')}" target="_blank" rel="noopener">Cómo llegar</a>
        <button class="btn btn-s" data-chat>Escribir por WhatsApp</button>
      </div>
    </div>
    <figure class="marco grande">${foto(o, c.visita.foto)}</figure>
  </div>
</section>

<!-- 9 · Cierre -->
<section class="cierre">
  <div class="wrap">
    <p class="cierre-grande">${esc(c.cierre.grande)}</p>
    <p>${esc(c.cierre.p)}</p>
    <button class="btn btn-claro btn-g" data-chat${c.cierre.texto ? ` data-texto="${esc(c.cierre.texto)}"` : ''}>${esc(c.cierre.boton)}</button>
  </div>
</section>

</main>

<footer class="pie">
  <div class="wrap pie-rejilla">
    <div>
      <p class="pie-marca">${esc(n.nombre)}</p>
      <p>${esc(calle)} · ${esc(n.ciudad)}</p>
    </div>
    <nav aria-label="Legal y equipo">
      <a href="legal.html#aviso">Aviso legal</a>
      <a href="legal.html#privacidad">Privacidad</a>
      <a href="legal.html#almacenamiento">Almacenamiento</a>
      <a href="panel/">Acceso del equipo</a>
    </nav>
    <p class="pie-hecho">Web y asistente de WhatsApp: <a href="https://impactwere.github.io/" target="_blank" rel="noopener">ImpactWere</a></p>
  </div>
  <div class="wrap pie-legal">
    <p>Web de demostración: ${esc(c.demoNota)} son inventados. ${creditos(o)} Más ejemplos: <a href="../">webs de los oficios</a>.</p>
  </div>
</footer>

<!-- Chat de WhatsApp de la web: es el bot real del oficio funcionando en el navegador (bot.js) -->
<div class="chat" id="chat" hidden>
  <div class="chat-caja" role="dialog" aria-modal="false" aria-labelledby="chatTitulo">
    <div class="chat-cab">
      <span class="charla-av" aria-hidden="true">${icono}</span>
      <span class="chat-quien"><b id="chatTitulo">${esc(c.marcaCorta)}</b><small id="chatEstado">contesta al momento</small></span>
      <button class="chat-cerrar chat-nuevo" id="chatNuevo" type="button" aria-label="Empezar una conversación nueva" title="Empezar de nuevo"><svg viewBox="0 0 24 24" aria-hidden="true" width="20" height="20"><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4.5h4.5"/></svg></button>
      <button class="chat-cerrar" id="chatCerrar" aria-label="Cerrar el chat">✕</button>
    </div>
    <div class="chat-msgs" id="chatMsgs" aria-live="polite"></div>
    <div class="chat-sug" id="chatSug"></div>
    <form class="chat-form" id="chatForm">
      <input id="chatTexto" autocomplete="off" placeholder="Escribe un mensaje" aria-label="Tu mensaje" maxlength="500">
      <button aria-label="Enviar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 20.5 21 12 3 3.5l.01 6.6L15 12 3.01 13.9z"/></svg></button>
    </form>
    <p class="chat-nota">Asistente automático de prueba. Usa datos inventados. Se guardan en este navegador. <a href="legal.html#privacidad" target="_blank" rel="noopener">Privacidad</a> · <a href="panel/">${esc(c.panelDe.toLowerCase())}</a></p>
  </div>
</div>
<button class="chat-flotante" id="chatFlotante" data-chat aria-label="Abrir el chat de WhatsApp de ${esc(c.elNegocio)}">${WA}</button>

<link rel="prefetch" href="bot.js"><!-- el bot se carga al ir a usar el chat (js/sitio.js): la página pinta antes -->
<script src="../js/sitio.js" defer></script>
</body>
</html>
`;
}

// ---------- la página con el diseño propio de cada oficio ----------
function ayudas(o, c, n) {
  const calle = sinNumero(n.direccion).replace(new RegExp(`,\\s*${n.ciudad}$`), '');
  const quien = c.equipo ? (c.equipo.lista ? c.equipo.lista(n) : (n.profesionales || []).map((p) => ({ ...p, ...(c.equipo.personas?.[p.id] || {}) }))) : [];
  const textoFaq = (id) => { const f = (n.faqs || n.faq || []).find((x) => x.id === id) || {}; return f.texto || f.respuesta || ''; };
  for (const [, a] of c.faq.items) if (a.startsWith('@') && !textoFaq(a.slice(1))) throw new Error(`${o}: no existe la pregunta ${a} en el negocio.json`);
  const filas = (c.visita.apertura || n.apertura || []).map((l) => { const i = l.indexOf(':'); if (i > 0 && i < 40) return [l.slice(0, i), l.slice(i + 1).trim()]; const m = l.match(/^(.*?),?\s+(cerrado)$/i); if (m) return [m[1], 'Cerrado']; const d = l.match(/^(.*?)\s+(de \d.*)$/); return d ? [d[1], d[2][0].toUpperCase() + d[2].slice(1)] : [l, '']; });
  const precio = (s) => (s.precioTexto ? s.precioTexto : s.precio === 0 ? 'Gratis' : `${s.desde ? 'desde ' : ''}${euros(s.precio)}`);
  const dura = (s) => (!s.duracion ? '' : s.duracion >= 60 && s.duracion % 60 === 0 ? `${s.duracion / 60} h` : s.duracion > 60 ? `${Math.floor(s.duracion / 60)} h ${s.duracion % 60} min` : `${s.duracion} min`);
  const servicios = c.servicios ? c.servicios(n) : n.servicios;
  const serv = (id) => { const s = servicios.find((x) => x.id === id); if (!s) throw new Error(`${o}: no existe el servicio ${id}`); return s; };
  const icono = `<svg viewBox="0 0 24 24" aria-hidden="true">${c.icono || n.marca?.icono || ''}</svg>`;
  const frase = (s) => (c.tarifa.frase || 'Quiero cita para {s}').replace('{s}', s.nombre.toLowerCase());
  const maps = `https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(`${calle} ${n.ciudad}`).replace(/%20/g, '+')}`;
  const pedir = (texto, frase2 = '', clase = 'btn', wa = false) => `<button type="button" class="${clase}" data-chat${frase2 ? ` data-texto="${esc(frase2)}"` : ''}>${wa ? WA : ''}<span data-rotulo>${esc(texto)}</span></button>`;
  return {
    o, c, n, esc, b, euros, WA, PANEL, icono, calle, quien, filas, precio, dura, servicios, serv, frase, maps, pedir,
    foto: (id, alt, op = {}) => foto(o, { id, alt, tema: op.tema }, op),
    faq: c.faq.items.map(([q, a]) => [q, a.startsWith('@') ? textoFaq(a.slice(1)) : a]),
    faqHtml: () => `<div class="faq">${c.faq.items.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${a.startsWith('@') ? esc(textoFaq(a.slice(1))) : b(a)}</p></details>`).join('\n')}</div>`,
    horarioHtml: () => `<table class="horario"><caption class="oculto">Horario</caption><tbody>${filas.map(([d, x]) => `<tr><th scope="row">${esc(d)}</th><td>${esc(x || '—')}</td></tr>`).join('')}</tbody></table>`,
    // la barra: marca, enlaces, panel y cita. El orden es siempre el mismo; el aspecto, de cada estilo.css
    cabecera: ({ marca, enlaces, clase = '' }) => `<header class="cab ${clase}" id="cab">
  <div class="wrap cab-fila">
    <a class="marca" href="#principal">${marca || `${icono}<span>${esc(c.marcaCorta)}</span>`}</a>
    <nav class="menu" id="menu" aria-label="Principal">
      ${enlaces.map(([a, t]) => `<a href="#${a}">${esc(t)}</a>`).join('\n      ')}
      <a class="menu-panel" href="panel/">${PANEL}${esc(c.panelDe)}</a>
    </nav>
    <button type="button" class="btn cab-cita" data-chat>${esc(c.cta.corto)}</button>
    <a class="cab-panel" href="panel/">${PANEL}Panel</a>
    <button type="button" class="menu-boton" id="menuBoton" aria-expanded="false" aria-controls="menu" aria-label="Abrir el menú"><span></span><span></span></button>
  </div>
</header>`,
    // lo obligatorio del pie: legal, panel, quién lo hace, datos inventados y créditos
    pieLegal: () => `<nav aria-label="Legal y equipo"><a href="legal.html#aviso">Aviso legal</a><a href="legal.html#privacidad">Privacidad</a><a href="legal.html#almacenamiento">Almacenamiento</a><a href="panel/">Acceso del equipo</a></nav>
    <p class="pie-legal">Web de demostración: ${esc(c.demoNota)} son inventados. ${creditos(o)}${c.creditosExtra ? ` ${esc(c.creditosExtra)}` : ''} Más ejemplos: <a href="../">webs de los oficios</a>. Web y asistente de WhatsApp: <a href="https://impactwere.com/" target="_blank" rel="noopener">ImpactWere</a>.</p>`,
  };
}
function paginaPropia(o, c, n, diseno, conEscena) {
  const h = ayudas(o, c, n);
  const p = diseno(h);
  return `<!DOCTYPE html>
<html lang="es" data-type="service" data-oficio="${c.clave}">
<head>
<meta charset="utf-8">
${CSP_WEB}
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Demo · ${esc(c.titulo)}</title>
<meta name="description" content="${esc(c.descripcion)}">
<meta name="page-type" content="service">
<meta name="site-kind" content="other">
<meta name="theme-color" content="${p.color}">
<meta property="og:type" content="website">
<meta property="og:locale" content="es_ES">
<meta property="og:title" content="Demo · ${esc(n.nombre)} · ${esc(n.ciudad)}">
<meta property="og:description" content="${esc(c.descripcion)}">
<meta property="og:image" content="${p.imagen || 'portada.webp'}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="icono.svg" type="image/svg+xml">
<link rel="stylesheet" href="../fuentes-web/${c.clave}.css">
<link rel="stylesheet" href="../css/base.css">
<link rel="stylesheet" href="estilo.css">
<script src="chat.js"></script>
</head>
<body class="${p.clase || ''}">
<!-- Plantilla «${esc(c.nombreOficio)}» de ImpactWere. Generada por fuente/generar.mjs: no editar aquí. Diseño en fuente/disenos/${o}/,
     textos en fuente/contenido/${o}.mjs, y servicios, equipo y horario en el negocio.json del bot. Datos de demostración inventados. -->
<a class="saltar" href="#principal">Saltar al contenido</a>
<div class="aviso-demo" role="note"><b>Web de demostración de ImpactWere</b><span class="aviso-largo"> · Así puede ser la web de tu ${esc(c.tuNegocio || 'negocio')}, con tus precios y tu asistente de WhatsApp.</span> <a href="https://impactwere.com/plantillas.html" target="_blank" rel="noopener">Ver todas las plantillas</a></div>

${p.cabecera}

<main id="principal" tabindex="-1">
${p.principal}
</main>

<footer class="pie">
  <div class="wrap">
${p.pie || ''}
    ${h.pieLegal()}
  </div>
</footer>

${chatHtml(c, h.icono)}
<link rel="prefetch" href="bot.js"><!-- el bot se carga al ir a usar el chat (js/sitio.js): la página pinta antes -->
<script src="../js/sitio.js" defer></script>
${conEscena ? '<script src="escena.js" defer></script>\n' : ''}</body>
</html>
`;
}
// el chat de WhatsApp de la web: es el bot real del oficio funcionando en el navegador (bot.js)
const chatHtml = (c, icono) => `<div class="chat" id="chat" hidden>
  <div class="chat-caja" role="dialog" aria-modal="false" aria-labelledby="chatTitulo">
    <div class="chat-cab">
      <span class="charla-av" aria-hidden="true">${icono}</span>
      <span class="chat-quien"><b id="chatTitulo">${esc(c.marcaCorta)}</b><small id="chatEstado">asistente automático</small></span>
      <button class="chat-cerrar chat-nuevo" id="chatNuevo" type="button" aria-label="Empezar una conversación nueva" title="Empezar de nuevo"><svg viewBox="0 0 24 24" aria-hidden="true" width="20" height="20"><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4.5h4.5"/></svg></button>
      <button class="chat-cerrar" id="chatCerrar" type="button" aria-label="Cerrar el chat"><svg viewBox="0 0 24 24" aria-hidden="true" width="20" height="20"><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" d="M6 6l12 12M18 6 6 18"/></svg></button>
    </div>
    <div class="chat-msgs" id="chatMsgs" aria-live="polite"></div>
    <div class="chat-sug" id="chatSug"></div>
    <form class="chat-form" id="chatForm">
      <input id="chatTexto" autocomplete="off" placeholder="Escribe un mensaje" aria-label="Tu mensaje" maxlength="500">
      <button aria-label="Enviar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 20.5 21 12 3 3.5l.01 6.6L15 12 3.01 13.9z"/></svg></button>
    </form>
    <p class="chat-nota">Asistente automático de prueba. Usa datos inventados. Se guardan en este navegador. <a href="legal.html#privacidad" target="_blank" rel="noopener">Privacidad</a> · <a href="panel/">${esc(c.panelDe.toLowerCase())}</a></p>
  </div>
</div>
<button type="button" class="chat-flotante" id="chatFlotante" data-chat aria-label="Abrir el chat de WhatsApp de ${esc(c.elNegocio)}">${WA}</button>
`;

function legal(o, c, n, propio) {
  const K = c.clave;
  return `<!DOCTYPE html>
<html lang="es" data-oficio="${K}">
<head>
<meta charset="utf-8">
${CSP_LEGAL}
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Aviso legal, privacidad y créditos · ${esc(n.nombre)} (demo)</title>
<meta name="description" content="Aviso legal, privacidad, almacenamiento y créditos de la web de ejemplo de ${esc(n.nombre)}.">
<meta name="robots" content="noindex, nofollow">
<link rel="icon" href="icono.svg" type="image/svg+xml">
<link rel="stylesheet" href="../fuentes-web/${K}.css">
${propio ? '<link rel="stylesheet" href="../css/base.css">\n<link rel="stylesheet" href="estilo.css">' : '<link rel="stylesheet" href="../css/sitio.css">\n<link rel="stylesheet" href="tema.css">'}
</head>
<body class="pagina-legal">
<main class="legal" id="principal">
  <p><a href="./">← Volver a la web</a></p>
  <h1>Aviso legal, privacidad y créditos</h1>
  <p class="legal-aviso"><b>Esta es una web de demostración de ImpactWere.</b> ${esc(n.nombre)} es un negocio inventado: sus datos, su equipo y sus precios no son reales. Antes de publicarla para un negocio, esta página se sustituye por su aviso legal y su política de privacidad.</p>

  <h2 id="aviso">Aviso legal</h2>
  <p>El titular de esta demostración es ImpactWere: sus datos están en su <a href="https://impactwere.com/legal.html#aviso">aviso legal</a>. Aquí no se tramitan citas, altas ni pagos reales.</p>

  <h2 id="privacidad">Privacidad</h2>
  <p>La web no envía lo que escribes a ningún servidor: el asistente y el panel funcionan dentro de tu navegador. No usamos cookies, analítica ni herramientas de seguimiento. Escribe solo datos inventados: ni teléfonos reales, ni información médica, ni datos de menores. Si escribes a ImpactWere por otro canal, usará tu mensaje solo para atenderte.</p>

  <h2 id="almacenamiento">Qué se guarda en tu navegador</h2>
  <p>Solo lo necesario para que la demostración funcione. Se queda en tu dispositivo y nadie más lo ve, salvo quien use el mismo perfil del navegador:</p>
  <div class="tabla-legal" tabindex="0" role="region" aria-label="Tabla: qué se guarda en tu navegador"><table>
    <thead><tr><th scope="col">Nombre</th><th scope="col">Tipo</th><th scope="col">Para qué</th><th scope="col">Cuánto dura</th></tr></thead>
    <tbody>
      <tr><td><code>${K}-fs:…</code></td><td>localStorage</td><td>Las citas, conversaciones y ajustes de prueba del asistente y del panel.</td><td>Hasta que borres los datos del sitio.</td></tr>
      <tr><td><code>${K}-web-tel</code>, <code>${K}:tel</code></td><td>localStorage</td><td>El teléfono de prueba que escribes en el chat, para encontrar tus citas.</td><td>Hasta que borres los datos del sitio.</td></tr>
      <tr><td><code>soy</code>, <code>${K}:pestana</code>, <code>${K}:soloPanel</code></td><td>localStorage</td><td>Quién usa el panel y qué pestaña tenías abierta.</td><td>Hasta que borres los datos del sitio.</td></tr>
      <tr><td><code>${K}-panel-sesion</code></td><td>sessionStorage</td><td>Saber que ya has entrado al panel.</td><td>Se borra al cerrar la pestaña.</td></tr>
    </tbody>
  </table></div>
  <p>Para borrarlo todo, borra los datos de este sitio en tu navegador.</p>

  <h2 id="asistente">El asistente</h2>
  <p>El asistente es <b>automático</b>: no es una persona. Responde con reglas dentro de tu navegador y no envía tus mensajes a ningún sitio. Sus respuestas son orientativas.</p>

  <h2 id="derechos">Tus derechos</h2>
  <p>Esta demostración no trata datos personales tuyos. Aun así, puedes ejercer tus derechos de acceso, rectificación, supresión, oposición, limitación y portabilidad escribiendo a ImpactWere por los canales de su <a href="https://impactwere.com/legal.html#aviso">aviso legal</a>. Si no te atendemos bien, puedes reclamar ante la Agencia Española de Protección de Datos (<a href="https://www.aepd.es" rel="noopener">aepd.es</a>).</p>

  <h2 id="creditos">Fotos, letras y créditos</h2>
  <p>${creditos(o)}${c.creditosExtra ? ` ${esc(c.creditosExtra)}` : ''}</p>
  <p>Las fotos se han recortado y adaptado para esta web. Letras servidas desde esta misma web con su licencia libre (SIL Open Font License 1.1).</p>
  <p><a href="./">Volver a la demostración</a></p>
</main>
</body>
</html>
`;
}

// ---------- el bot y el panel de cada oficio ----------
const nodo = { 'node:fs': 'fs.js', 'node:path': 'path.js', 'node:async_hooks': 'async_hooks.js', 'node:crypto': 'crypto.js', 'node:url': 'url.js', 'node:os': 'os.js' };
const reexporta = {
  'path.js': "import { path } from './varios.js'; export default path; export const { join, resolve, dirname, basename, extname, sep } = path;",
  'async_hooks.js': "export { AsyncLocalStorage } from './varios.js';",
  'crypto.js': "import { crypto } from './varios.js'; export default crypto;",
  'url.js': "export { fileURLToPath } from './varios.js';",
  'os.js': "export default { tmpdir: () => '/tmp' };",
};
// cada «motor» (el de citas y restaurante, el de gimnasio…) tiene su entrada, su configuración y sus adaptadores
const MOTORES = { citas: AQUI, gimnasio: path.join(AQUI, 'gimnasio') };
for (const dir of Object.values(MOTORES)) for (const [f, c] of Object.entries(reexporta)) fs.writeFileSync(path.join(dir, 'adaptadores', f), `// generado por generar.mjs\n${c}\n`);

async function bot(o, c, BOT) {
  const usados = new Set(); // los cambios de c.codigo que se han aplicado: si uno ya no encuentra su texto, se avisa
  const MOTOR = MOTORES[c.motor || 'citas'];
  const ADAPT = path.join(MOTOR, 'adaptadores');
  const plugin = {
    name: 'bot-en-el-navegador',
    setup(bb) {
      bb.onResolve({ filter: /^node:/ }, (a) => (nodo[a.path] ? { path: path.join(ADAPT, nodo[a.path]) } : { errors: [{ text: `Módulo de Node sin sustituto: ${a.path}` }] }));
      // el Excel (bot de gimnasio): la versión de navegador de ExcelJS, que lee y escribe por el «disco» de localStorage
      bb.onResolve({ filter: /^exceljs$/ }, () => ({ path: path.join(ADAPT, 'exceljs.js') }));
      bb.onResolve({ filter: /^exceljs\/dist\// }, (a) => ({ path: path.join(BOT, 'node_modules', a.path) }));
      // lo que el código del bot dice con el nombre de su cliente (p. ej. el prefijo de los códigos de pago) se cambia al vuelo
      if (c.codigo) bb.onLoad({ filter: /[\\/]src[\\/].*\.js$/ }, (a) => {
        let s = fs.readFileSync(a.path, 'utf8').split('\r\n').join('\n');
        for (const [de, aa] of c.codigo) if (s.includes(de)) { s = s.split(de).join(aa); usados.add(de); }
        return { contents: s, loader: 'js', resolveDir: path.dirname(a.path) };
      });
      const CONFIG = path.join(MOTOR, 'config-navegador.js');
      bb.onResolve({ filter: /(^|\/)config\.js$/ }, (a) => (a.path.startsWith('bot/') || a.path.startsWith('.') ? { path: CONFIG } : undefined));
      bb.onResolve({ filter: /^bot\// }, (a) => ({ path: path.join(BOT, 'src', a.path.slice(4)) }));
      bb.onResolve({ filter: /^bot-ficha$/ }, () => ({ path: rutaFicha(c, BOT) }));
      // módulos que el bot solo usa en el servidor (Excel de socios, sistema): en el navegador no hacen falta
      for (const [f, sust] of Object.entries(c.sinNavegador || {})) bb.onResolve({ filter: new RegExp(`^${f}$`) }, () => ({ path: path.join(ADAPT, sust) }));
    },
  };
  await build({
    entryPoints: [path.join(MOTOR, 'entrada.js')], bundle: true, minify: true, format: 'iife', target: 'es2022', charset: 'utf8',
    outfile: path.join(RAIZ, o, 'bot.js'),
    banner: { js: `/* Asistente de ImpactWere: ${c.nombreOficio} (demo en el navegador). Datos de demostración inventados. */\nvar process={env:{},pid:1};${c.motor === 'gimnasio' ? 'var Buffer={from:(s)=>(typeof s==="string"?s:s instanceof ArrayBuffer?new Uint8Array(s):s)};var global=globalThis;' : 'var Buffer={from:(s)=>String(s)};'}var PREFIJO_DATOS=${JSON.stringify(`${c.clave}-fs:`)};` },
    plugins: [plugin], logLevel: 'error',
  });
  for (const [de] of c.codigo || []) if (!usados.has(de)) throw new Error(`${o}: el código del bot ha cambiado, no encuentro «${de.slice(0, 60)}»`);
  // En Windows, con core.autocrlf, el panel llega con CRLF: se pasa a LF para que los textos que se buscan encajen
  let h = fs.readFileSync(path.join(BOT, 'public', 'index.html'), 'utf8').split('\r\n').join('\n');
  const cambia = (de, a, que) => { if (!h.includes(de)) throw new Error(`${o}: el panel ha cambiado, no encuentro ${que}`); h = h.replace(de, a); };
  h = h.replaceAll('url(/fuentes/', 'url(../../assets/fuentes/');
  const guarda = "<script id=\"guarda\">/* cada web de ejemplo guarda lo suyo: las claves del panel llevan el oficio delante */window.OFICIO=" + JSON.stringify(c.clave) + ";window.PANEL_DE=" + JSON.stringify(c.panelDe) + ";(()=>{const P=window.OFICIO+':',K=['tel','pestana','soloPanel'];for(const m of ['getItem','setItem','removeItem']){const f=Storage.prototype[m];Storage.prototype[m]=function(k,...a){return f.call(this,K.includes(k)?P+k:k,...a)}}})();</script>";
  h = h.replace(/<title>[^<]*<\/title>/, `<title>${esc(c.panelDe)} · ${esc(c.marcaCorta)}</title>\n<meta name="robots" content="noindex">\n<link rel="icon" href="../icono.svg" type="image/svg+xml">\n<link rel="stylesheet" href="../../css/acceso.css">\n<style>/* con la flecha de volver y el aviso de demostración, la barra no cabía en una tableta */@media (max-width:1000px){.barra{flex-wrap:wrap;row-gap:8px}}/* W0008 y W0017: 40 px para el dedo y nada por debajo de 11 px (el panel base usa 36 px y chips de 10,5 px) */.chip-pas,.chip-sig{font-size:11px!important}@media (max-width:720px),(pointer:coarse){.btn,#nuevo,.volver,.sug,#soy,.gr-b,button.ver{min-height:40px}.volver{min-width:40px}}</style>\n${guarda}`);
  // los colores del negocio van ya en la página: si los pone el panel al arrancar, se ve un instante con los de la plantilla
  const mk0 = JSON.parse(fs.readFileSync(rutaFicha(c, BOT), 'utf8')).marca;
  const mk = mk0 && typeof mk0 === 'object' ? mk0 : {};
  const col = [['--azul', mk.color && /^#[0-9a-f]{6}$/i.test(mk.color) ? legible(mk.color, ['#ffffff', '#e1ecf8']) : mk.color], ['--azul2', mk.color2], ['--amarillo', mk.acento]].filter(([, v]) => /^#[0-9a-f]{3,8}$/i.test(v || '')).map(([k, v]) => `${k}:${v}`).join(';');
  if (col) cambia('</head>', `<style>:root{${col}}</style>\n</head>`, 'el final de la cabecera');
  // textos del panel con el nombre del cliente del que sale el bot (solo bots de cliente con ficha inventada)
  for (const [de, aa] of c.panel || []) { if (!h.includes(de)) throw new Error(`${o}: el panel ha cambiado, no encuentro «${de}»`); h = h.split(de).join(aa); }
  cambia('<header class="barra">', `<header class="barra">\n  <a class="volver" href="../" title="Volver a la web" aria-label="Volver a la web">←</a>`, 'la cabecera');
  cambia('<span class="chip">Datos de demostración</span>', '<span class="chip">Demostración · los datos viven en este navegador</span>', 'el aviso de demostración');
  cambia('</main>\n\n<script>', '</main>\n\n<script src="../bot.js"></script>\n<script src="../../js/acceso.js"></script>\n<script>', 'el código del panel');
  // el panel pone al arrancar el color de la ficha: se usa la versión con contraste 4,5:1 sobre blanco y sobre sus pastillas
  if (mk.color && /^#[0-9a-f]{6}$/i.test(mk.color)) h = h.replace("if (m.color) document.documentElement.style.setProperty('--azul', m.color);", `if (m.color) document.documentElement.style.setProperty('--azul', ${JSON.stringify(legible(mk.color, ['#ffffff', '#e1ecf8']))});`);
  // texto atenuado del panel oscuro (gimnasio): sube a 4,5:1 sobre sus fondos #141416 y #1d1d20
  h = h.replace('--tenue:#7d7787;', '--tenue:#928c9c;');
  // la burbuja de ayuda solo repite el aria-label de cada elemento (axe aria-tooltip-name)
  if (h.includes("tip.setAttribute('role', 'tooltip');")) h = h.replace("tip.setAttribute('role', 'tooltip');", "tip.setAttribute('aria-hidden', 'true');");
  cambia('</main>\n', '</main>\n<footer class="pie-panel">Demostración de ImpactWere · <a href="../legal.html">Aviso legal y privacidad</a> · <a href="../legal.html#almacenamiento">Qué se guarda en este navegador</a></footer>\n', 'el final del contenido');
  cambia('<meta charset="utf-8">', `<meta charset="utf-8">\n${CSP_PANEL}`, 'la cabecera charset');
  fs.mkdirSync(path.join(RAIZ, o, 'panel'), { recursive: true });
  ({ html: h } = sacaScripts(h, path.join(RAIZ, o, 'panel'), 'panel', 'generado por fuente/generar.mjs a partir de public/index.html del bot'));
  fs.writeFileSync(path.join(RAIZ, o, 'panel', 'index.html'), `<!-- generado por fuente/generar.mjs a partir de public/index.html del bot: no editar aquí -->\n${h}`);
  // la página de pago de demostración (bot de gimnasio: el enlace de pago del alta)
  if (fs.existsSync(path.join(MOTOR, 'pago.html'))) {
    fs.mkdirSync(path.join(RAIZ, o, 'pago'), { recursive: true });
    const n = JSON.parse(fs.readFileSync(rutaFicha(c, BOT), 'utf8'));
    let pg = fs.readFileSync(path.join(MOTOR, 'pago.html'), 'utf8').split('\r\n').join('\n').replaceAll('{{NOMBRE}}', esc(n.nombre)).replaceAll('{{PREFIJO}}', `${c.clave}:`);
    if (!pg.includes('<meta charset="utf-8">') || !pg.includes('</body>')) throw new Error(`${o}: la página de pago ha cambiado`);
    pg = pg.replace('</style>', '.pie-panel{padding:18px 16px 28px;text-align:center;font-size:13px;color:inherit}.pie-panel a{color:inherit;text-underline-offset:3px;display:inline-block;padding-block:8px}</style>').replace('<meta charset="utf-8">', `<meta charset="utf-8">\n${CSP_PANEL}`).replace('</body>', '<footer class="pie-panel">Demostración de ImpactWere: no se cobra nada · <a href="../legal.html">Aviso legal y privacidad</a></footer>\n</body>');
    ({ html: pg } = sacaScripts(pg, path.join(RAIZ, o, 'pago'), 'pago', 'generado por fuente/generar.mjs a partir de fuente/gimnasio/pago.html'));
    fs.writeFileSync(path.join(RAIZ, o, 'pago', 'index.html'), pg);
  }
  fs.mkdirSync(path.join(RAIZ, 'assets', 'fuentes'), { recursive: true });
  for (const f of fs.readdirSync(path.join(BOT, 'public', 'fuentes'))) fs.copyFileSync(path.join(BOT, 'public', 'fuentes', f), path.join(RAIZ, 'assets', 'fuentes', f));
}

// ---------- la portada con todas las webs ----------
// webs de ejemplo que viven en otros repositorios (también con asistente y panel), para que la portada tenga todos los sectores
const OTRAS = [
  ['/dental-web/', '/dental-web/assets/img/photo-f196715621-500.webp', 'Clínica dental', 'Clínica dental · web, asistente y panel'],
  ['/autoescuela-web/', '/autoescuela-web/assets/img/photo-f147385625-500.webp', 'Autoescuela', 'Autoescuela · web, asistente y panel'],
  ['/tiendas/', '/tiendas/capturas/moda.jpg', 'Tiendas online', 'Cuatro tiendas de ejemplo con su panel'],
];
function portada(lista) {
  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
${CSP_LEGAL}
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Ejemplos de páginas web con reservas por sector · ImpactWere</title>
<link rel="canonical" href="https://impactwere.com/oficios-web/">
<meta property="og:url" content="https://impactwere.com/oficios-web/">
<meta property="og:type" content="website">
<meta property="og:image" content="https://impactwere.com/marca/logo-horizontal.jpg">
<meta property="og:description" content="Prueba cómo se pide cita y cómo se organiza la agenda en una peluquería, una clínica o un gimnasio.">
<meta property="og:title" content="Ejemplos de páginas web por sector · ImpactWere">
<meta name="description" content="Prueba las webs de ejemplo de ImpactWere para peluquerías, clínicas, gimnasios y otros negocios. Haz una reserva de prueba y consulta el panel.">
<link rel="icon" href="/marca/icono-512.png">
<link rel="stylesheet" href="fuentes-web/portada.css">
<link rel="stylesheet" href="css/sitio.css">
<link rel="stylesheet" href="css/portada.css">
</head>
<body>
<main class="port" id="principal"><div class="wrap">
<h1>Ejemplos de páginas web por sector</h1>
<p>Elige un negocio, abre el chat y prueba a pedir cita. En «Panel» puedes ver cómo organiza la agenda el equipo. Son demostraciones de ImpactWere con datos ficticios. Usa también datos de prueba.</p>
<p><a href="https://impactwere.com/diseno-web-guadalajara.html">Diseño web en Guadalajara</a> · <a href="https://impactwere.com/asistente-whatsapp.html">Reservas por WhatsApp</a></p>
<ul>
${lista.map(([o, c, n]) => `<li><a href="${o}/"><img src="${o}/assets/img/photo-${c.hero.foto.id}-500.webp" alt="" width="500" height="312" loading="lazy"><b>${esc(n.nombre)}</b><small>${esc(c.nombreOficio)}</small></a></li>`).join('\n')}
${OTRAS.map(([url, img, nombre, que]) => `<li><a href="${url}"><img src="${img}" alt="" width="500" height="312" loading="lazy"><b>${esc(nombre)}</b><small>${esc(que)}</small></a></li>`).join('\n')}
</ul>
</div></main>
<footer class="pie-port"><div class="wrap">
<p><a href="legal.html">Aviso legal, privacidad y créditos</a> · <a href="https://impactwere.com/legal.html#aviso">ImpactWere</a></p>
<p>Son plantillas de <a href="/">ImpactWere</a>: se adaptan a tu negocio con tus servicios, tus precios y tu equipo.</p>
<p><a href="/plantillas.html">Ver cada una en vídeo</a> · <a href="/contratar.html">Quiero una para mi negocio</a></p>
</div></footer>
</body>
</html>
`;
}

const hechas = [];
for (const o of oficios) {
  const c = (await import(pathToFileURL(path.join(AQUI, 'contenido', `${o}.mjs`)).href)).default;
  const BOT = path.join(PLANTILLAS, c.bot);
  const n = JSON.parse(fs.readFileSync(rutaFicha(c, BOT), 'utf8'));
  usadas.set(o, new Set());
  if (!process.env.SOLO_PAGINA) await bot(o, c, BOT);
  const ic = c.icono || n.marca?.icono || '';
  fs.writeFileSync(path.join(RAIZ, o, 'icono.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect width="24" height="24" rx="6" fill="${c.tema.marca}"/><g fill="#fff" color="#fff" transform="translate(3.6 3.6) scale(.7)">${ic}</g></svg>\n`);
  POSICIONES.clear();
  // el diseño propio: su composición, su hoja de estilos y su pieza interactiva empaquetada
  const D = path.join(AQUI, 'disenos', o);
  const propio = fs.existsSync(path.join(D, 'pagina.mjs'));
  const conEscena = propio && fs.existsSync(path.join(D, 'escena.js'));
  if (propio) {
    fs.writeFileSync(path.join(RAIZ, o, 'estilo.css'), `/* generado por fuente/generar.mjs desde fuente/disenos/${o}/estilo.css: no editar aquí */\n${fs.readFileSync(path.join(D, 'estilo.css'), 'utf8')}`);
    fs.rmSync(path.join(RAIZ, o, 'tema.css'), { force: true });
    if (conEscena) await build({ entryPoints: [path.join(D, 'escena.js')], bundle: true, minify: true, format: 'iife', target: 'es2022', charset: 'utf8', legalComments: 'none', logLevel: 'error', outfile: path.join(RAIZ, o, 'escena.js'), banner: { js: `/* Pieza interactiva de «${c.nombreOficio}», de ImpactWere. Usa three.js o matter.js (MIT) si los necesita. */` } });
  }
  const html = (propio ? paginaPropia(o, c, n, (await import(pathToFileURL(path.join(D, 'pagina.mjs')).href)).default, conEscena) : pagina(o, c, n)).replace(/(\d) €/g, '$1\u00a0€'); // W0059: la cifra y el € no se separan al partir la línea
  { const T = tema(c.tema);
    if (!propio) fs.writeFileSync(path.join(RAIZ, o, 'tema.css'), `/* generado por fuente/generar.mjs: colores y letras de ${c.nombreOficio} */\n:root{--marca:${T.marca};--marca2:${T.marca2};--marca3:${T.marca3};--celeste:${T.celeste};--tinta:${T.tinta};--gris:${T.gris};--linea:${T.linea};--fondo:${T.fondo};--suave:${T.suave};--f-tit:${c.fuentes.tit};--f-txt:${c.fuentes.txt}}\n${[...POSICIONES].map(([id, p]) => `img.pos-${id}{object-position:${p}}`).join('\n')}\n`);
    fs.writeFileSync(path.join(RAIZ, o, 'chat.js'), `// generado por fuente/generar.mjs: saludo y sugerencias del chat\nwindow.SALUDO=${JSON.stringify(c.chat.saludo)};window.SUGERENCIAS=${JSON.stringify(c.chat.sugerencias)};\n`); }
  fs.writeFileSync(path.join(RAIZ, o, 'index.html'), html); // W0059: la cifra y el € no se separan al partir la línea
  fs.writeFileSync(path.join(RAIZ, o, 'legal.html'), legal(o, c, n, propio));
  hechas.push([o, c, n]);
  console.log(`ok ${o}: ${(fs.statSync(path.join(RAIZ, o, 'bot.js')).size / 1024).toFixed(0)} KB de bot, ${usadas.get(o).size} fotos`);
}
if (!pedidos.length) fs.writeFileSync(path.join(RAIZ, 'index.html'), portada(hechas));
