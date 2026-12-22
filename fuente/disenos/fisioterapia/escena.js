// La figura de escayola: al bajar, la cámara la recorre y en cada parada se pega la cinta de esa zona.
import { $, $$, alVer, limita, mezcla, quieto, suave } from '../comun/pieza.js';

const NS = 'http://www.w3.org/2000/svg';
const COLOR = { fucsia: '#d62a63', negra: '#15242e', azul: '#1583c4' };
// centro de línea de cada cinta sobre la imagen de 1024 × 1536: [zona, color, ancho, trazado]
const CINTAS = [
  ['cuello', 'fucsia', 31, 'M489 446C489 372 486 300 473 214'], ['cuello', 'fucsia', 31, 'M527 446C527 372 531 300 545 214'],
  ['hombro', 'negra', 40, 'M702 462C724 376 700 318 640 293C612 282 588 276 562 264'], ['hombro', 'negra', 40, 'M702 462C672 424 648 384 602 356'],
  ['lumbares', 'azul', 42, 'M470 600C468 545 466 486 460 424'], ['lumbares', 'azul', 42, 'M548 600C550 545 552 486 558 424'],
  ['pelvis', 'fucsia', 40, 'M399 566C450 590 566 590 616 566'],
  ['muslo', 'negra', 38, 'M384 884C382 950 392 1000 382 1072'], ['muslo', 'negra', 38, 'M466 884C460 940 452 1000 436 1072'],
  ['pierna', 'azul', 15, 'M604 1040C602 1080 582 1110 581 1190C582 1240 594 1270 602 1310'], ['pierna', 'azul', 15, 'M611 1040C611 1090 605 1130 605 1200C607 1245 612 1270 617 1310'],
  ['pierna', 'azul', 15, 'M619 1040C620 1090 629 1130 629 1200C631 1245 631 1270 631 1310'], ['pierna', 'azul', 15, 'M626 1040C630 1080 652 1110 653 1190C653 1240 648 1270 645 1310'], ['pierna', 'azul', 44, 'M615 1004L615 1056'],
];
// dónde mira la cámara: [x, y, aumento] sobre la imagen
const FOCO = { '': [512, 640, 1.19], cuello: [525, 330, 2.5], hombro: [600, 380, 2.4], lumbares: [512, 510, 2.5], pelvis: [385, 600, 2.3], muslo: [400, 960, 2.3], pierna: [530, 1140, 2.3], todo: [512, 790, 0.98] };

function arranca() {
  const escena = $('#escena'), figura = $('#figura'), svg = $('#cintas'), puntos = $('.puntos'); if (!escena) return;
  const paradas = $$('[data-parada]'); const focos = paradas.map((p) => FOCO[p.dataset.parada]);
  // cada cinta es un polígono que crece a lo largo de su línea, con las esquinas redondeadas y algo más estrecha donde estira
  const cintas = CINTAS.map(([zona, color, ancho, d]) => {
    const g = document.createElementNS(NS, 'g'); const guia = document.createElementNS(NS, 'path'); guia.setAttribute('d', d);
    const [sombra, tela, trama] = [0, 1, 2].map(() => { const p = document.createElementNS(NS, 'path'); g.append(p); return p; });
    sombra.setAttribute('fill', '#3a2a24'); sombra.setAttribute('fill-opacity', '.32'); sombra.setAttribute('transform', 'translate(2.5 3)'); tela.setAttribute('fill', COLOR[color]); trama.setAttribute('fill', 'url(#tejido)'); svg.append(g);
    const L = guia.getTotalLength(); const N = 44; const pts = Array.from({ length: N + 1 }, (_, i) => guia.getPointAtLength((L * i) / N));
    return { zona, ancho, L, pts, N, caras: [sombra, tela, trama], v: 0, pinta: -1 };
  });
  function dibuja(c) {
    if (Math.abs(c.v - c.pinta) < 0.002) return; c.pinta = c.v; if (c.v < 0.01) { for (const p of c.caras) p.setAttribute('d', ''); return; }
    const fin = c.L * c.v, r = Math.min(9, c.ancho * 0.28), M = 40, a = [], b = [];
    for (let i = 0; i <= M; i++) {
      const s = (fin * i) / M, q = (s / c.L) * c.N, j = Math.min(c.N - 1, Math.floor(q)), f = q - j, p = c.pts[j], n = c.pts[j + 1];
      const x = mezcla(p.x, n.x, f), y = mezcla(p.y, n.y, f), l = Math.hypot(n.x - p.x, n.y - p.y) || 1, tx = (n.x - p.x) / l, ty = (n.y - p.y) / l;
      const e = Math.max(0, Math.min(s, fin - s)); let w = (c.ancho / 2) * (1 - 0.09 * Math.sin((Math.PI * s) / fin)); if (e < r) w -= r - Math.sqrt(r * r - (r - e) ** 2);
      a.push(`${(x - ty * w).toFixed(1)} ${(y + tx * w).toFixed(1)}`); b.push(`${(x + ty * w).toFixed(1)} ${(y - tx * w).toFixed(1)}`);
    }
    const d = `M${a.join('L')}L${b.reverse().join('L')}Z`; for (const p of c.caras) p.setAttribute('d', d);
  }

  let W = 1, H = 1, movil = false, centros = [], mirando = ''; const cam = { x: 512, y: 640, k: 1, listo: false };
  const mide = () => { W = escena.clientWidth; H = escena.clientHeight; movil = innerWidth < 961; centros = paradas.map((p) => { const r = p.getBoundingClientRect(); return r.top + scrollY + r.height / 2; }); };
  function indice() { const y = scrollY + innerHeight / 2; let i = 0; while (i < centros.length - 1 && y > centros[i + 1]) i++; if (i >= centros.length - 1) return centros.length - 1; return i + limita((y - centros[i]) / (centros[i + 1] - centros[i]), 0, 1); }
  let id = 0, antes = 0;
  function paso(ahora) {
    const dt = Math.min(0.05, (ahora - antes) / 1000 || 0.016); antes = ahora; id = 0;
    const q = indice(), i = Math.floor(q), e = suave(limita((q - i - 0.18) / 0.64, 0, 1)); const A = focos[i], B = focos[Math.min(focos.length - 1, i + 1)];
    const meta = [0, 1, 2].map((n) => mezcla(A[n], B[n], e)); const base = movil ? (W / 1024) * (meta[2] < 1.3 ? (meta[2] < 1 ? 0.5 : 0.86) : meta[2] * 0.86) : (H / 1536) * meta[2];
    const v = quieto || !cam.listo ? 1 : 1 - Math.exp(-dt * 9); cam.listo = true; cam.x = mezcla(cam.x, meta[0], v); cam.y = mezcla(cam.y, movil && meta[2] < 1.3 ? 690 : meta[1], v); cam.k = mezcla(cam.k, base, v);
    const cx = movil ? W / 2 : W * mezcla(0.7, 0.68, Math.min(1, q)), cy = movil ? H * (meta[2] < 1 ? 0.25 : meta[2] < 1.3 ? 0.37 : 0.33) : H * 0.52;
    figura.style.transform = `translate(${(cx - cam.x * cam.k).toFixed(2)}px,${(cy - cam.y * cam.k).toFixed(2)}px) scale(${cam.k.toFixed(4)})`; figura.style.setProperty('--k', (1 / cam.k).toFixed(4));
    puntos.classList.toggle('fuera', q > 0.3);
    let mueve = Math.abs(meta[0] - cam.x) + Math.abs(meta[1] - cam.y) > 0.5 || Math.abs(base - cam.k) > 0.001; const orden = {};
    for (const c of cintas) {
      const n = paradas.findIndex((p) => p.dataset.parada === c.zona); const k = (orden[c.zona] = (orden[c.zona] || 0) + 1) - 1; const puesta = q > n - 0.42 || mirando === c.zona ? 1 : 0;
      c.e = limita((c.e ?? -k * 0.18) + (puesta ? dt * 1.5 : -dt * 3), -k * 0.18, 1); if (quieto) c.e = puesta; c.v = 1 - (1 - limita(c.e, 0, 1)) ** 3; dibuja(c); if ((puesta && c.e < 1) || (!puesta && c.e > -k * 0.18)) mueve = true;
    }
    const r = escena.getBoundingClientRect(); if (mueve && !document.hidden && r.bottom > 0) pide();
  }
  const pide = () => { if (!id) id = requestAnimationFrame(paso); };
  addEventListener('scroll', () => { if (!id) { antes = performance.now(); pide(); } }, { passive: true }); const ro = new ResizeObserver(() => { mide(); cam.listo = false; pide(); }); ro.observe(escena); ro.observe($('.paradas')); addEventListener('load', () => { mide(); pide(); }); mide(); pide();
  for (const p of $$('.punto')) { const pon = (z) => () => { mirando = z; antes = performance.now(); pide(); }; p.addEventListener('pointerenter', pon(p.dataset.ver)); p.addEventListener('pointerleave', pon('')); p.addEventListener('focus', pon(p.dataset.ver)); p.addEventListener('blur', pon('')); }
}
arranca();
// se vigila al padre: la cinta sin pegar está recortada y, para el navegador, «no se ve»
for (const p of new Set($$('.cinta, .tira').map((c) => c.parentElement))) alVer(p, () => { for (const c of p.children) c.classList.add('puesta'); }, 0.3);
