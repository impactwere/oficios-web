// Vídeo de presentación de una plantilla de oficio (~1 min, 1920×1080): la web de ejemplo, una cita de verdad en su
// chat (el bot real funcionando en el navegador) y la cita apareciendo en el panel. Sin narración: rótulos, música
// tranquila y sonidos suaves (la banda de los otros vídeos: audio4.py de la base de citas).
//   node fuente/video.mjs <oficio> [--salida x.mp4] [--conservar]      → video/<oficio>.mp4
// Necesita ffmpeg, python con numpy/scipy y Chrome o Edge (CHROME=ruta si no lo encuentra).
import fs from 'node:fs';
import os from 'node:os';
import http from 'node:http';
import path from 'node:path';
import { execSync, execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(AQUI, '..');
const BASE = path.resolve(RAIZ, '..', 'BASE_plantilla-citas', 'scripts', 'video');
const arg = (n) => (process.argv.includes(n) ? process.argv[process.argv.indexOf(n) + 1] : null);
const O = process.argv[2];
// Otras webs con el mismo chat y panel (la de la clínica dental, de la que salen estas): se graban igual.
const OTRAS = {
  dental: { raiz: path.resolve(RAIZ, '..', 'Clínica_dental', 'WEB_dental-web'), ruta: '/',
    c: { clave: 'dental', bot: 'Clínica_dental/BOT_dental-bot', nombreOficio: 'Clínica dental', hero: { charla: [['yo', 'quiero cita para revisión el martes por la tarde']] } } },
};
if (!O || !(OTRAS[O] || fs.existsSync(path.join(AQUI, 'contenido', `${O}.mjs`)))) { console.error('Uso: node fuente/video.mjs <oficio>'); process.exit(1); }
const C = OTRAS[O]?.c || (await import(pathToFileURL(path.join(AQUI, 'contenido', `${O}.mjs`)).href)).default;
const WEB = OTRAS[O]?.raiz || RAIZ;
const N = JSON.parse(fs.readFileSync(path.resolve(RAIZ, '..', C.bot, 'negocio.json'), 'utf8'));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'oficio-video-'));

// ---------- Textos del vídeo (salen de la web del oficio; se pueden afinar con C.video)
const P = C.nombreOficio.toLowerCase();
const V = {
  portada: [C.nombreOficio, 'Web y asistente de citas por WhatsApp'],
  frase: C.hero.charla[0][1],
  nombre: 'Rocío Blanco',
  cierre: ['Tu web y tu asistente,', 'listos para dar citas'],
  puntos: ['Una web con tus servicios, precios y equipo', 'Citas por WhatsApp a cualquier hora', 'Todo llega a tu panel, sin apuntar nada'],
  ...(C.video || {}),
};

// ---------- Servidor de la carpeta (la web tal como se publica)
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg' };
const srv = http.createServer((q, r) => {
  let f = path.join(WEB, decodeURIComponent(q.url.split('?')[0]));
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  if (!f.startsWith(WEB) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; }
  r.writeHead(200, { 'content-type': TIPOS[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
}).listen(0, '127.0.0.1');
await new Promise((ok) => srv.on('listening', ok));
const U = `http://127.0.0.1:${srv.address().port}${OTRAS[O]?.ruta || `/${O}/`}`;

// ---------- Navegador
const requiere = createRequire(path.join(execSync('npm root -g').toString().trim(), 'hyperframes', 'package.json'));
const puppeteer = requiere('puppeteer-core');
const RUTAS = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'];
const exe = RUTAS.find((r) => r && fs.existsSync(r));
const ANCHO = 1440; const ALTO = 810; const ESCALA = 1920 / ANCHO;
const nav = await puppeteer.launch({ executablePath: exe, headless: true, args: ['--font-render-hinting=none', '--hide-scrollbars'] });
process.on('exit', () => { try { nav.process()?.kill(); } catch { /* ya cerrado */ } });
const p = await nav.newPage();
await p.setViewport({ width: ANCHO, height: ALTO, deviceScaleFactor: ESCALA });
// Un miércoles a media mañana, para que las horas que ofrece el bot sean siempre parecidas.
await p.evaluateOnNewDocument((ahora) => {
  const Real = Date; const d = new Real(ahora).getTime() - Real.now();
  window.Date = class extends Real { constructor(...a) { if (a.length) super(...a); else super(Real.now() + d); } static now() { return Real.now() + d; } };
}, process.env.VIDEO_AHORA || '2026-11-25T10:20:00');
const errores = []; p.on('pageerror', (e) => errores.push(e.message));

const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const sonidos = []; let T0 = 0;
const ahora = () => Math.round(performance.now() - T0);
const suena = (k, dt = 0) => sonidos.push({ k, t: ahora() + dt });

/** Capa del vídeo (rótulos, cursor, tarjetas) encima de la página que esté abierta. */
async function capa() {
  await p.evaluate(() => document.fonts.ready);
  await p.addStyleTag({ content: `
    html{scroll-behavior:auto!important}
    .wa-flota,.chat-flota{transition:none}
    @keyframes vSube{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:none}}
    @keyframes vLogo{0%{opacity:0;transform:scale(.6) rotate(-8deg)}60%{opacity:1;transform:scale(1.06)}100%{transform:none}}
    @keyframes vIzq{from{opacity:0;transform:translateX(50px)}to{opacity:1;transform:none}}
    @keyframes vclic{from{transform:scale(.3);opacity:1}to{transform:scale(1.6);opacity:0}}
    @keyframes vNuevo{0%{box-shadow:inset 0 0 0 3px var(--marca);background-color:color-mix(in srgb,var(--marca) 22%,transparent)}100%{box-shadow:inset 0 0 0 3px transparent;background-color:transparent}}
    #v-cap{position:fixed;left:40px;bottom:40px;z-index:200;max-width:520px;background:#101418ee;color:#fff;border-radius:18px;padding:22px 26px 24px;box-shadow:0 24px 60px #0007;opacity:0;transition:opacity .25s;pointer-events:none;border-left:6px solid var(--celeste)}
    #v-cap.on{opacity:1}
    #v-cap .et{display:inline-block;font:700 13px/1 var(--f-txt,system-ui,sans-serif);letter-spacing:.08em;text-transform:uppercase;color:#101418;background:var(--celeste);padding:7px 11px;border-radius:6px;animation:vSube .35s both}
    #v-cap b{display:block;margin-top:12px;font:700 34px/1.08 var(--f-tit,Georgia,serif);animation:vSube .4s .06s both}
    #v-cap span{display:block;margin-top:10px;font:400 19px/1.4 var(--f-txt,system-ui,sans-serif);color:#d6dbe0;animation:vSube .4s .14s both}
    #v-cap.der{left:auto;right:40px}
    #v-cur{position:fixed;z-index:300;width:30px;height:30px;left:760px;top:520px;pointer-events:none;transition:left .5s cubic-bezier(.4,0,.2,1),top .5s cubic-bezier(.4,0,.2,1);filter:drop-shadow(0 2px 5px #000a)}
    #v-cur.clic::after{content:"";position:absolute;left:-12px;top:-12px;width:38px;height:38px;border-radius:50%;border:3px solid var(--celeste);animation:vclic .4s ease-out forwards}
    #v-tar{position:fixed;inset:0;z-index:400;display:flex;align-items:center;justify-content:center;background:var(--marca3,#111);color:#fff;opacity:0;pointer-events:none;transition:opacity .3s}
    #v-tar.on{opacity:1}
    #v-tar::after{content:"";position:absolute;left:0;bottom:0;height:5px;width:100%;background:var(--celeste);transform-origin:left;transform:scaleX(0)}
    #v-tar.on::after{animation:vBarra 5s linear forwards}
    @keyframes vBarra{to{transform:scaleX(1)}}
    #v-tar .caja{display:flex;align-items:center;gap:56px;max-width:1180px;padding:0 60px}
    #v-tar .ico{flex:none;width:190px;height:190px;border-radius:44px;background:#fff;display:grid;place-items:center;color:var(--marca);animation:vLogo .6s cubic-bezier(.2,.9,.3,1.1) .05s both}
    #v-tar .ico svg{width:116px;height:116px}#v-tar .ico svg:not([fill=none]){fill:currentColor}
    #v-tar small{display:block;font:700 18px/1 var(--f-txt,system-ui,sans-serif);letter-spacing:.12em;text-transform:uppercase;color:var(--celeste);animation:vIzq .45s both}
    #v-tar h1{margin:14px 0 0;font:700 78px/1.02 var(--f-tit,Georgia,serif);color:#fff}
    #v-tar h1 span{display:block;animation:vIzq .45s both}#v-tar h1 span:nth-child(2){animation-delay:.12s;color:var(--celeste)}
    #v-tar p{margin:18px 0 0;font:400 26px/1.4 var(--f-txt,system-ui,sans-serif);color:#e4e7ea;animation:vIzq .45s .3s both}
    #v-tar ul{margin:24px 0 0;padding:0;list-style:none;font:500 26px/1.6 var(--f-txt,system-ui,sans-serif)}
    #v-tar li{animation:vIzq .4s both}#v-tar li:nth-child(1){animation-delay:.3s}#v-tar li:nth-child(2){animation-delay:.45s}#v-tar li:nth-child(3){animation-delay:.6s}
    #v-tar li::before{content:"";display:inline-block;width:12px;height:12px;border-radius:50%;background:var(--celeste);margin-right:16px;vertical-align:2px}
    #v-tar .firma{position:absolute;bottom:44px;left:0;right:0;text-align:center;font:500 18px/1 var(--f-txt,system-ui,sans-serif);color:#ffffffa8;letter-spacing:.04em}
    #v-corte{position:fixed;inset:0;z-index:350;background:#000;opacity:0;transition:opacity .18s;pointer-events:none}
    #v-corte.on{opacity:1}
    body.v-chat .chat{zoom:1.5;height:512px;right:20px;bottom:12px}
    .v-nuevo,.v-nuevo td{animation:vNuevo 1.1s ease-out 3!important}
  ` });
  await p.evaluate(() => {
    const el = (id, html = '') => { const d = document.createElement('div'); d.id = id; d.innerHTML = html; document.body.appendChild(d); return d; };
    el('v-cap'); el('v-tar'); el('v-corte');
    el('v-cur', '<svg viewBox="0 0 24 24" width="30" height="30"><path d="M4 2l15 9-6.5 1.6L9.6 19z" fill="#fff" stroke="#111" stroke-width="1.4" stroke-linejoin="round"/></svg>');
    const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
    window.__v = {
      cap(e, lado) { const c = document.getElementById('v-cap'); c.classList.remove('on'); c.classList.toggle('der', lado === 'der'); if (!e) return; c.innerHTML = `<i class="et">${esc(e[0])}</i><b>${esc(e[1])}</b>${e[2] ? `<span>${esc(e[2])}</span>` : ''}`; void c.offsetWidth; c.classList.add('on'); },
      cursor(x, y) { const c = document.getElementById('v-cur'); c.style.left = `${x}px`; c.style.top = `${y}px`; },
      clic() { const c = document.getElementById('v-cur'); c.classList.remove('clic'); void c.offsetWidth; c.classList.add('clic'); },
      corte(on) { document.getElementById('v-corte').classList.toggle('on', on); },
      tarjeta(html) { const t = document.getElementById('v-tar'); if (html) { t.innerHTML = html; t.classList.add('on'); } else t.classList.remove('on'); },
      /** Desplazamiento suave hasta un elemento (o una posición), en ms. */
      baja(sel, ms) {
        const e = typeof sel === 'number' ? null : document.querySelector(sel);
        const destino = e ? e.getBoundingClientRect().top + scrollY : sel; const desde = scrollY; const t0 = performance.now();
        const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
        return new Promise((ok) => { const paso = (t) => { const k = Math.min(1, (t - t0) / ms); scrollTo(0, desde + (destino - desde) * ease(k)); if (k < 1) requestAnimationFrame(paso); else ok(); }; requestAnimationFrame(paso); });
      },
      resalta(texto) {
        const filas = [...document.querySelectorAll('#cont tbody tr:not(.dia), #cont .hueco-p, #cont .caja, #cont .lin')];
        const f = filas.find((x) => x.textContent.includes(texto)); if (!f) return false;
        f.scrollIntoView({ block: 'center' }); f.classList.remove('v-nuevo'); void f.offsetWidth; f.classList.add('v-nuevo'); return true;
      },
    };
  });
}
const v = (fn, ...a) => p.evaluate((f, args) => window.__v[f](...args), fn, a);
const cap = async (e, lado) => { await v('cap', e, lado); if (e) suena('escena'); };
async function clic(sel, { pausa = 280, real = true } = {}) {
  const r = await p.evaluate((s) => { const e = typeof s === 'string' ? document.querySelector(s) : null; if (!e) return null; const q = e.getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2 }; }, sel);
  if (!r) throw new Error(`No encuentro ${sel}`);
  await v('cursor', r.x, r.y); await espera(560); await v('clic');
  if (real) await p.click(sel); await espera(pausa);
}
const icono = () => p.evaluate(() => document.querySelector('.marca svg')?.outerHTML || '');

// ---------- Chat de la web (el bot de verdad)
const cuantos = () => p.$$eval('#chatMsgs .cm.el', (x) => x.length); // mensajes del bot
const ultimo = () => p.$$eval('#chatMsgs .cm.el', (x) => x.at(-1)?.innerText || '');
async function llega(antes) { for (let i = 0; i < 60; i++) { await espera(100); if ((await cuantos()) > antes) break; } for (let n = await cuantos(), i = 0; i < 10; i++) { await espera(160); const m = await cuantos(); if (m === n) break; n = m; } suena('recibe'); await espera(200); }
async function escribe(texto, leer = 1300) {
  const antes = await cuantos();
  await p.focus('#chatTexto');
  for (const ch of texto) { await p.keyboard.type(ch); suena('tecla'); await espera(26 + Math.random() * 18); }
  await espera(220); await p.keyboard.press('Enter'); suena('envio');
  await llega(antes); await espera(leer); return ultimo();
}
async function pulsa(re, leer = 1200) {
  const r = await p.evaluate((src) => { const re = new RegExp(src); const e = [...document.querySelectorAll('#chat button, #chat li, #chat [role=option]')].reverse().find((y) => y.offsetParent && re.test(y.textContent.trim())); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); e.dataset.vClic = '1'; return e.textContent.trim(); }, re);
  if (!r) return null;
  const antes = await cuantos();
  await clic('[data-v-clic="1"]', { pausa: 120 }); await p.evaluate(() => document.querySelector('[data-v-clic]')?.removeAttribute('data-v-clic'));
  suena('envio'); await llega(antes); await espera(leer); return r;
}

// ================================================================ GRABACIÓN
await p.goto(U, { waitUntil: 'networkidle0' });
await p.evaluate(() => { localStorage.clear(); });
await p.reload({ waitUntil: 'networkidle0' });
await capa();
const ICO = await icono();
const crudo = path.join(tmp, 'crudo.txt');
const tarjetaPortada = `<div class="caja"><div class="ico">${ICO}</div><div><small>Plantilla de ImpactWere</small><h1><span>${V.portada[0]}</span><span>con cita por WhatsApp</span></h1><p>${N.nombre} · una web de ejemplo con el asistente de verdad funcionando</p></div></div>`;
await v('tarjeta', tarjetaPortada);
// Captura propia: cada fotograma que manda el navegador se guarda con su hora real. Así el vídeo dura lo mismo que la
// grabación aunque haya tramos quietos o el equipo vaya cargado (la captura de Puppeteer pierde ese tiempo y el sonido se descuadra).
const dirF = path.join(tmp, 'f'); fs.mkdirSync(dirF);
const fotos = []; const escrituras = [];
const cdp = await p.createCDPSession();
cdp.on('Page.screencastFrame', ({ data, metadata, sessionId }) => {
  const f = path.join(dirF, `${String(fotos.length).padStart(6, '0')}.jpg`);
  fotos.push({ t: metadata.timestamp * 1000, f });
  escrituras.push(fs.promises.writeFile(f, Buffer.from(data, 'base64')));
  cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
});
await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 93, maxWidth: 1920, maxHeight: 1080, everyNthFrame: 1 });
const RELOJ0 = Date.now();
T0 = performance.now(); suena('escena', 200);
await espera(3000);

// ---- 1 · La web (unos 12 s)
await v('tarjeta', ''); await espera(450);
await cap(['La web', `Tu ${P} en internet`, 'Servicios, precios, equipo y horario, con tus fotos.']);
await espera(2300);
await v('cap', null);
await v('baja', 'section.bloque', 1100); await espera(700);
await cap(['Precios claros', 'Cada servicio con lo que dura y cuesta', 'Salen de la misma ficha que usa el asistente.'], 'der');
await espera(1900);
await v('cap', null);
await p.evaluate(() => document.querySelector('#cita')?.nextElementSibling?.setAttribute('data-v-esp', ''));
await v('baja', '[data-v-esp]', 1000); await espera(1100);
await v('baja', '#equipo', 1000); await espera(1200);
await v('baja', 0, 1100); await espera(300);

// ---- 2 · La cita en el chat (unos 25 s)
await clic('.hero [data-chat]', { pausa: 400 });
await p.evaluate(() => document.body.classList.add('v-chat'));
await cap(['El asistente', 'Pide cita en una frase', 'El bot de WhatsApp, el mismo de verdad, dentro de la web.']);
await espera(500);
let r = await escribe(V.frase, 1200);
await cap(['Mira la agenda', 'Solo ofrece huecos libres', 'Sabe quién hace cada servicio y cuánto dura.']);
for (let paso = 0; paso < 12 && !/✅/.test(r); paso++) {
  const lista = await p.$('#chatMsgs .cm-acc:last-of-type [data-lista]');
  if (lista && !/nombre de quién|revisa/i.test(r)) {
    await p.evaluate(() => document.querySelector('#chatMsgs .cm-acc:last-of-type [data-lista]').setAttribute('data-v-lista', ''));
    await clic('[data-v-lista]', { pausa: 350 });
    await p.evaluate(() => document.querySelector('[data-v-lista]')?.removeAttribute('data-v-lista'));
    const h = await pulsa('^\d{1,2}:\d{2}', 900); if (h) { r = await ultimo(); continue; }
  }
  const t = /revisa|confirm/i.test(r) ? 'sí' : /nombre/i.test(r) ? V.nombre : /mañana o por la tarde/i.test(r) ? 'por la tarde' : /con quién/i.test(r) ? 'con cualquiera' : /qué día|cuándo/i.test(r) ? 'el viernes' : null;
  if (!t) { const h = await pulsa('^(\d{1,2}:\d{2}|Sí|Confirmar)', 900); if (h) { r = await ultimo(); continue; } }
  if (/nombre/i.test(r)) await cap(['Sin formularios', 'Nombre y listo', 'El teléfono ya lo tiene: es su WhatsApp.']);
  else if (/revisa|confirm/i.test(r)) await cap(['Antes de guardar', 'Le enseña el resumen', 'Servicio, día, hora, con quién y precio.']);
  r = await escribe(t || 'sí', 1000);
}
if (!/✅/.test(r)) throw new Error(`La cita no se cerró. Última respuesta: ${r.slice(0, 200)}`);
await cap(['Cita guardada', 'Y el día antes, el recordatorio', 'Cambiar o anular es igual de fácil.']);
await espera(2300);

// ---- 3 · El panel (unos 13 s)
const estilo = await p.evaluate(() => {
  const cs = getComputedStyle(document.documentElement);
  const vars = ['--marca', '--marca2', '--marca3', '--celeste', '--f-tit', '--f-txt'].filter((k) => cs.getPropertyValue(k).trim()).map((k) => `${k}:${cs.getPropertyValue(k)}`).join(';');
  let caras = '';
  for (const h of document.styleSheets) { let reglas; try { reglas = h.cssRules; } catch { continue; } for (const r of reglas) if (r instanceof CSSFontFaceRule) caras += r.cssText.replace(/url\("?([^")]+)"?\)/g, (m, u) => `url("${new URL(u, h.href || location.href).href}")`) + '\n'; }
  return `:root{${vars}}\n${caras}`;
});
await p.evaluate((ks) => { for (const k of ks) localStorage.setItem(`${k}:soloPanel`, '1'); localStorage.setItem('soloPanel', '1'); }, [O, C.clave]);
await v('corte', true); await espera(200);
await p.goto(`${U}panel/`, { waitUntil: 'networkidle0' });
await p.addStyleTag({ content: `${estilo}\nbody.solo-panel section[aria-label="Panel del negocio"]{zoom:1.16}` });
await capa(); await v('corte', true); await espera(40); await v('corte', false);
await cap(['El panel', 'Todo llega a tu panel', 'Desde el ordenador o el móvil, para cada persona del equipo.'], 'der');
await espera(1300);
await clic('form button[type=submit]', { pausa: 700 });
await p.evaluate(() => { document.body.classList.add('solo-panel'); });
/** Pestaña del panel: el grupo (arriba) o la subpestaña, la que se vea. */
const pest = async (id, ms) => {
  const s = await p.evaluate((k) => { const e = [...document.querySelectorAll(`#pestanas [data-g="${k}"], #pestanas [data-p="${k}"]`)].find((x) => x.offsetParent); if (!e) return null; e.setAttribute('data-v-pest', k); return `[data-v-pest="${k}"]`; }, id);
  if (s) { await clic(s, { pausa: 250 }); await espera(ms); }
};
await cap(['El día de un vistazo', 'Citas, caja prevista y ocupación', 'De cada persona del equipo, al momento.'], 'der');
await espera(2600);
await pest('agenda', 400);
await pest('clientes', 500);
// la busca por su nombre, como haría recepción
if (await p.$('#buscar')) {
  await clic('#buscar', { pausa: 200 });
  const n1 = V.nombre;
  for (let i = 1; i <= n1.length; i++) {
    await p.evaluate((t) => { const e = document.querySelector('#buscar'); e.focus(); e.value = t; e.dispatchEvent(new Event('input', { bubbles: true })); }, n1.slice(0, i));
    suena('tecla'); await espera(55 + Math.random() * 35);
  }
  await espera(500);
}
await v('resalta', V.nombre); suena('dato');
await cap(['Tus clientes', `Aquí está ${V.nombre.split(' ')[0]}, con su cita`, 'Sin apuntar nada: la ha puesto el asistente.'], 'der');
await espera(3200);

// ---- Cierre (en la web, con su letra y sus colores)
await v('corte', true); await espera(200);
// La web se carga en negro y la tarjeta de cierre aparece sin dejar ver la página.
await p.evaluateOnNewDocument(() => { new MutationObserver((m, o) => { if (document.documentElement) { document.documentElement.style.cssText = 'background:#000;visibility:hidden'; o.disconnect(); } }).observe(document, { childList: true }); });
await p.goto(U, { waitUntil: 'networkidle0' });
await capa();
await p.evaluate(() => { document.getElementById('v-tar').style.transition = 'none'; });

await v('cap', null);
await v('tarjeta', `<div class="caja"><div class="ico">${ICO}</div><div><h1><span>${V.cierre[0]}</span><span>${V.cierre[1]}</span></h1><ul>${V.puntos.map((x) => `<li>${x}</li>`).join('')}</ul></div></div><div class="firma">impactwere.github.io</div>`);
await p.evaluate(() => { document.documentElement.style.cssText = ''; });
suena('escena', 100);
await espera(4600);
const total = ahora();
await cdp.send('Page.stopScreencast').catch(() => {});
await Promise.all(escrituras);
// lista para ffmpeg: cada fotograma dura hasta que llega el siguiente (el último, hasta el final)
{ const lineas = []; const fin = RELOJ0 + total;
  const utiles = fotos.filter((x) => x.t <= fin);
  for (let i = 0; i < utiles.length; i++) {
    const desde = i === 0 ? RELOJ0 : utiles[i].t; const hasta = i + 1 < utiles.length ? utiles[i + 1].t : fin;
    const d = Math.max(0.001, (hasta - desde) / 1000);
    lineas.push(`file '${utiles[i].f.split(path.sep).join('/')}'`, `duration ${d.toFixed(4)}`);
  }
  lineas.push(`file '${utiles.at(-1).f.split(path.sep).join('/')}'`);
  fs.writeFileSync(crudo, lineas.join(String.fromCharCode(10)));
  console.log(`Fotogramas: ${utiles.length} (${(utiles.length / (total / 1000)).toFixed(1)} por segundo de media)`);
}
await nav.close(); srv.close();
sonidos.sort((a, b) => a.t - b.t);
fs.writeFileSync(path.join(tmp, 'sonidos.json'), JSON.stringify({ duracion: total, sonidos }));
if (errores.length) console.log('Errores de la página:', [...new Set(errores)].join(' | '));
console.log(`Grabado: ${(total / 1000).toFixed(1)} s · ${sonidos.length} sonidos`);

// ---------- Sonido y vídeo final
const banda = path.join(tmp, 'banda.wav');
execFileSync('python', [path.join(BASE, 'audio4.py'), path.join(tmp, 'sonidos.json'), path.resolve(BASE, '..', '..', 'video', 'sfx'), banda], { stdio: 'inherit' });
const salida = arg('--salida') || path.join(RAIZ, 'video', `${O}.mp4`);
fs.mkdirSync(path.dirname(salida), { recursive: true });
// Si la grabación pasa de ~1 min, se acelera un poco al montarla (imagen y sonido a la vez, sin cambiar el tono).
const F = Math.min(1.3, Math.max(1, total / 62000));
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', crudo, '-i', banda,
  '-vf', `setpts=PTS/${F.toFixed(4)},scale=1920:1080:flags=lanczos,fps=30`, '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-pix_fmt', 'yuv420p',
  '-filter:a', `atempo=${F.toFixed(4)},loudnorm=I=-21:TP=-3:LRA=9`, '-c:a', 'aac', '-b:a', '160k', '-ar', '48000', '-shortest', '-movflags', '+faststart', salida], { stdio: 'inherit' });
if (!process.argv.includes('--conservar')) fs.rmSync(tmp, { recursive: true, force: true }); else console.log('Temporales en', tmp);
console.log(`Vídeo listo en ${salida}`);
process.exit(0);
