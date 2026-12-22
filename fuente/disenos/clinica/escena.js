// La línea: 1.400 puntos que forman un solo hilo y se recolocan para dibujar cada figura. Entre figura y figura el hilo se
// estira y se enreda; parado, respira. Más abajo, cada consulta lleva su signo, que se dibuja al llegar.
import { FORMAS } from './formas.js';
import { $, $$, alMedir, alVer, bucle, limita, mezcla, quieto } from '../comun/pieza.js';

const N = 1400; const NS = 'http://www.w3.org/2000/svg';
// Reparte los puntos por los trazos de la figura; entre trazo y trazo el hilo salta con «pluma» arriba (0)
function puntos(d) {
  const partes = d.split(/(?=M)/).map((t) => { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', t); return { p, l: p.getTotalLength() }; }); const total = partes.reduce((s, x) => s + x.l, 0); const out = new Float32Array(N * 3); let i = 0;
  partes.forEach((x, k) => { const n = k === partes.length - 1 ? N - i : Math.round((x.l / total) * N); for (let j = 0; j < n && i < N; j++, i++) { const q = x.p.getPointAtLength((x.l * j) / Math.max(1, n - 1)); out[i * 3] = q.x; out[i * 3 + 1] = q.y; out[i * 3 + 2] = j === 0 && k ? 0 : 1; } }); return out;
}
function arranca() {
  const caja = $('#trazo'), cv = $('canvas', caja), c = cv.getContext('2d'); const F = Object.fromEntries(Object.entries(FORMAS).map(([k, d]) => [k, puntos(d)])); const enlaces = $$('.linea h1 a');
  let W = 1, H = 1, dpr = 1, de = F.pie, a = F.pie, v = 1, dibujado = quieto ? 1 : 0, auto = 0, turno = 0; const X = new Float32Array(N), Y = new Float32Array(N), P = new Float32Array(N); const raton = { x: -999, y: -999 };
  const color = getComputedStyle(document.documentElement).getPropertyValue('--bermellon').trim();
  const B = bucle(caja, (dt, t) => {
    v = quieto ? 1 : Math.min(1, v + dt / 0.95); dibujado = Math.min(1, dibujado + dt / 1.5); if (!quieto) { auto += dt; if (auto > 4.2) { turno = (turno + 1) % enlaces.length; elige(enlaces[turno], true); } }
    const s = Math.min(W / 430, H / 420), ox = (W - 400 * s) / 2, oy = (H - 400 * s) / 2; const grueso = Math.max(7, 15 * s);
    for (let i = 0; i < N; i++) {
      const u = i / N, k = limita(v * 1.5 - u * 0.5, 0, 1), e = k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2, lio = Math.sin(Math.PI * e);
      let x = mezcla(de[i * 3], a[i * 3], e) + Math.sin(u * 17 + t * 2.2) * 46 * lio + (quieto ? 0 : Math.sin(u * 9 + t * 1.1) * 1.6), y = mezcla(de[i * 3 + 1], a[i * 3 + 1], e) + Math.cos(u * 13 + t * 1.8) * 46 * lio + (quieto ? 0 : Math.cos(u * 11 + t * 0.9) * 1.6);
      x = ox + x * s; y = oy + y * s; const dx = x - raton.x, dy = y - raton.y, d = Math.hypot(dx, dy); if (d < 90) { const f = (1 - d / 90) ** 2 * 26; x += (dx / (d || 1)) * f; y += (dy / (d || 1)) * f; }
      X[i] = x; Y[i] = y; P[i] = e < 0.04 ? de[i * 3 + 2] : e > 0.96 ? a[i * 3 + 2] : 1;
    }
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H); c.strokeStyle = color; c.lineWidth = grueso; c.lineCap = c.lineJoin = 'round'; c.beginPath(); const fin = Math.floor(N * (1 - (1 - dibujado) ** 3));
    for (let i = 0; i < fin; i++) { if (i === 0 || !P[i]) c.moveTo(X[i], Y[i]); else c.lineTo(X[i], Y[i]); } c.stroke(); caja.classList.add('viva');
  });
  alMedir(caja, (w, h) => { W = w; H = h; dpr = Math.min(devicePixelRatio || 1, 2); cv.width = w * dpr; cv.height = h * dpr; B.pinta(); });
  function elige(el, solo) { const f = F[el.dataset.forma]; for (const x of enlaces) x.classList.toggle('mira', x === el); auto = solo ? 0 : -6; turno = enlaces.indexOf(el); if (f === a) return; if (v < 0.5) { a = f; v = 0; } else { de = a; a = f; v = 0; } B.pinta(); }
  for (const x of enlaces) { x.addEventListener('pointerenter', () => elige(x)); x.addEventListener('focus', () => elige(x)); }
  $('.linea').addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; const r = caja.getBoundingClientRect(); raton.x = e.clientX - r.left; raton.y = e.clientY - r.top; }, { passive: true }); $('.linea').addEventListener('pointerleave', () => { raton.x = -999; });
}
arranca();
for (const s of $$('.signo')) { const p = $('path', s); p.setAttribute('d', FORMAS[s.dataset.signo]); p.setAttribute('pathLength', '1'); alVer(s, () => s.classList.add('dibuja'), 0.3); }
