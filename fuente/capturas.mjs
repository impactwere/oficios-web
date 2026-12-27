// Las imágenes que salen de cada web y hay que rehacer si cambia su portada:
//   node fuente/capturas.mjs <base> <oficio> <caja de la pieza> <nombre de la reserva>
//   p. ej.  node fuente/capturas.mjs http://127.0.0.1:8080 inmobiliaria "#maqueta" maqueta
// Escribe <oficio>/reserva-<nombre>.webp y -m.webp (lo que se ve sin 3D), <oficio>/portada.webp (1200 × 630, al compartir) y
// assets/muestras/<oficio>.webp (960 × 573, la galería). Necesita Chrome, puppeteer-core (el de hyperframes, global) y Python con Pillow.
import { createRequire } from 'node:module'; import { execSync, execFileSync } from 'node:child_process'; import path from 'node:path'; import fs from 'node:fs'; import os from 'node:os';
const pp = createRequire(path.join(execSync('npm root -g').toString().trim(), 'hyperframes', 'package.json'))('puppeteer-core');
const [base, o, caja, nombre] = process.argv.slice(2), tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'cap-')), 'a.png');
const b = await pp.launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--hide-scrollbars'] });
const webp = (a, w, h) => execFileSync('python', ['-c', "import sys;from PIL import Image,ImageOps;im=Image.open(sys.argv[1]).convert('RGB');w,h=int(sys.argv[3]),int(sys.argv[4]);im=ImageOps.fit(im,(w,h),Image.LANCZOS,centering=(.5,0)) if w else im;im.save(sys.argv[2],quality=80,method=6)", tmp, a, w || 0, h || 0]);
async function abre(w, h, d, movil) { const p = await b.newPage(); await p.setViewport({ width: w, height: h, deviceScaleFactor: d, isMobile: movil, hasTouch: movil }); await p.goto(`${base}/${o}/`, { waitUntil: 'load' }); await p.addStyleTag({ content: '' }).catch(() => 0); await p.evaluate(() => document.fonts.ready.then(() => { document.querySelector('.chat-flotante').hidden = true; })); await new Promise((r) => setTimeout(r, 6000)); return p; }
for (const [w, h, s, movil] of [[1440, 900, '', false], [390, 700, '-m', true]]) { const p = await abre(w, h, movil ? 2 : 1, movil); await (await p.$(caja)).screenshot({ path: tmp }); webp(`${o}/reserva-${nombre}${s}.webp`); if (!movil) { await p.evaluate(() => { document.querySelector('.aviso-demo').hidden = true; }); await new Promise((r) => setTimeout(r, 700)); await p.screenshot({ path: tmp }); webp(`assets/muestras/${o}.webp`, 960, 573); webp(`${o}/portada.webp`, 1200, 630); } await p.close(); }
b.process().kill(); process.exit(0);
