// Casa Encina: tres manteles. En la portada se arruga al tocarlo; en la carta trae a la mesa el plato que miras; en la reserva
// pone tantos cubiertos como seáis.
import { Group } from 'three';
import { $, $$, encargo, limita, mezcla, quieto, suave } from '../comun/pieza.js';
import { copa, cuchillo, mantel, plato, racion, tenedor } from './mantel.js';

const url = (n) => `platos/${n}.webp`;
const cae = (t) => { const k = limita(t, 0, 1); return 1 - Math.pow(1 - k, 3); };

function portada() {
  const caja = $('#mantel'); if (!caja) return; const P = []; let t0 = null;
  const pon = (o, espera) => { P.push({ o, espera, x: 0, y: 0, r: 0 }); return P[P.length - 1]; };
  // el plato grande está puesto desde el primer fotograma: encima va el titular
  const grande = pon(plato(1), -1), cr = pon(racion(url('croquetas'), 1, () => M?.T.pinta()), 0.5), ba = pon(racion(url('bacalao'), 1, () => M?.T.pinta()), 0.65), te = pon(tenedor(), 0.25), cu = pon(cuchillo(), 0.32), co = pon(copa(0.42), 0.8);
  let M = null; M = mantel(caja, {
    cuadro: 0.92,
    alMedida: (A, W) => {
      const ancho = W > 9.5; const s = (p, x, y, e, r = 0) => { Object.assign(p, { x, y }); p.o.scale.setScalar(e); p.o.rotation.z = r; };
      if (ancho) { const cx = -W / 2 + 4.45; s(grande, cx, -0.2, 3.4); s(te, cx - 3.82, -0.3, 1.7, 0.04); s(cu, cx + 3.8, -0.6, 1.75, -0.05); s(cr, Math.min(W / 2 - 1.55, cx + 6.35), 1.75, 3.5, -0.3); s(ba, Math.min(W / 2 - 1.1, cx + 6.9), -2.45, 3.9, 0.25); s(co, cx + 4.15, 2.9, 1.35); }
      else { const R = Math.min(W * 0.6, 3.3); s(grande, 0, -0.62, R); s(te, -9, 0, 1); s(cu, 9, 0, 1); s(cr, W * 0.27, R - 0.62 + W * 0.2, W * 0.5, -0.3); s(ba, -W * 0.36, -R - 0.75 - W * 0.12, W * 0.56, 0.3); s(co, -W * 0.33, R - 0.2 + W * 0.12, W / 4.6); }
      A.pisa(P.map((p) => [p.x, p.y, p.o.scale.x * (p === te || p === cu ? 0.12 : p === grande ? 0.97 : p === co ? 0.25 : 0.46)]));
    },
    alPintar: (dt) => { t0 = (t0 ?? 0) + dt; for (const p of P) { const k = quieto ? 1 : cae((t0 - p.espera) / 0.55); p.o.visible = k > 0; p.o.position.set(p.x, p.y, 0.1 + (1 - k) * 4.2); } },
  });
  if (!M) return; for (const p of P) M.encima.add(p.o); M.T.pinta();
}

function carta() {
  const caja = $('#fuente'), filas = $$('[data-plato]'); if (!caja || !filas.length) return; const D = {}; let actual = null, turno = 0, W = 8, enEspera = null; const tam = () => Math.min(W * 0.86, 6.6);
  const M = mantel(caja, { cuadro: 1.05, entra: 0, alMedida: (A, w) => { W = w; if (actual) A.pisa([[0, 0, tam() * 0.45]]); }, alPintar: (dt, t, A) => {
    for (const d of Object.values(D)) { if (d.t >= 1 && d.va !== 'sale') continue; if (!d.g.visible) continue; const ax = d.g.position.x, ay = d.g.position.y; d.t = quieto ? 1 : Math.min(1, d.t + dt / (d.va === 'sale' ? 0.5 : 0.85)); const L = W / 2 + tam() * 0.6; if (d.va === 'entra') { const k = cae(d.t); d.g.position.set(mezcla(L * d.lado, 0, k), mezcla(-1.3, 0, k), 0.03); d.g.rotation.z = mezcla(d.lado * -2.2, d.giro, k); if (d.t >= 1) { d.va = ''; A.pisa([[0, 0, tam() * 0.45]]); } } else { const k = suave(d.t); d.g.position.set(-L * d.lado * k * 1.05, 1.6 * k, 0.03 + Math.sin(k * 3.1) * 0.3); d.g.rotation.z = d.giro + d.lado * 1.6 * k; if (d.t >= 1) { d.g.visible = false; d.va = ''; } } if (!quieto) A.arrastra(d.g.position.x, d.g.position.y, (d.g.position.x - ax) * 0.34, (d.g.position.y - ay) * 0.34, tam() * 0.62, 0.05); d.g.scale.setScalar(tam()); }
  } });
  if (!M) return;
  function trae(n) { if (n === actual) return; if (!D[n]) { const g = racion(url(n), 1, () => { D[n].lista = true; if (enEspera === n) { enEspera = null; trae(n); } }); g.visible = false; D[n] = { g, t: 1, va: '', giro: -0.12, lado: 1, lista: false }; M.encima.add(g); } if (!D[n].lista) { enEspera = n; return; } enEspera = null; const lado = turno++ % 2 ? -1 : 1; M.pisa([]); if (actual) { const v = D[actual]; v.va = 'sale'; v.t = 0; } actual = n; const d = D[n]; Object.assign(d, { va: 'entra', t: 0, lado, giro: lado * -0.14 }); d.g.visible = true; M.T.pinta(); }
  let encimaDe = null; const marca = (f) => { for (const x of filas) x.classList.toggle('mirada', x === f); trae(f.dataset.plato); };
  const raton = matchMedia('(hover:hover) and (min-width:961px)'); for (const f of filas) f.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && raton.matches) { encimaDe = scrollY; marca(f); } });
  const elige = () => { if (encimaDe !== null && Math.abs(scrollY - encimaDe) < 90) return; encimaDe = null; const y = raton.matches ? innerHeight * 0.46 : caja.getBoundingClientRect().bottom + 70; let m = null, d = 1e9; for (const f of filas) { const r = f.getBoundingClientRect(), q = Math.abs((r.top + r.bottom) / 2 - y); if (q < d) { d = q; m = f; } } if (m) marca(m); };
  let id = 0; addEventListener('scroll', () => { id ||= requestAnimationFrame(() => { id = 0; const r = caja.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) elige(); }); }, { passive: true }); new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); elige(); } }, { rootMargin: '300px' }).observe(caja);
}

// dónde se sienta cada uno: [x, y, giro]
const B = (x) => [x, -2.55, 0], A = (x) => [x, 2.55, Math.PI], DE = [3.05, 0, Math.PI / 2], IZ = [-3.05, 0, -Math.PI / 2];
const SITIOS = [[], [B(0)], [B(0), A(0)], [B(-1.35), B(1.35), A(0)], [B(-1.35), B(1.35), A(1.35), A(-1.35)], [B(-1.35), B(1.35), A(1.35), A(-1.35), DE], [B(-2.45), B(0), B(2.45), A(2.45), A(0), A(-2.45)], [B(-2.45), B(0), B(2.45), A(2.45), A(0), A(-2.45), DE], [B(-2.45), B(0), B(2.45), A(2.45), A(0), A(-2.45), DE, IZ]];
function reserva() {
  const f = $('#reserva'); if (!f) return; const caja = $('#mesa'), num = $('#cuantos'), boton = $('#pedir-mesa'), H = JSON.parse(f.dataset.horas), menos = $('#menos'), mas = $('#mas'); let n = 4, hora = '21:00', dia = 5;
  const NOMBRE = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']; const lista = $('#horas');
  const cub = []; let M = null, escala = 1;
  if (caja) { M = mantel(caja, { alto: 7.5, cuadro: 0.86, entra: 0, alMedida: (_, w) => { M && (M.encima.scale.setScalar(Math.min(1, w / 7.9))); escala = Math.min(1, w / 7.9); coloca(); }, alPintar: (dt) => { for (const c of cub) { const v = quieto ? 1 : 1 - Math.exp(-dt * 8); if (c.espera > 0 && !quieto) { c.espera -= dt; continue; } c.p = mezcla(c.p, c.quiere, c.quiere ? v : v * 1.3); c.x = mezcla(c.x, c.X, v); c.y = mezcla(c.y, c.Y, v); c.a = mezcla(c.a, c.A, v); c.g.visible = c.p > 0.02; c.g.position.set(c.x * escala, c.y * escala, 0.07 + (1 - c.p) * 2.6); c.g.rotation.z = c.a; c.g.scale.setScalar(escala * (c.d || 1) * mezcla(0.75, 1, c.p)); } } }); }
  if (M) {
    M.encima.scale.setScalar(1); for (let i = 0; i < 8; i++) { const g = new Group(), pl = plato(0.74), te = tenedor(), cu = cuchillo(), co = copa(0.22); te.scale.setScalar(0.66); cu.scale.setScalar(0.66); te.position.x = -0.96; cu.position.x = 0.94; co.position.set(0.78, 1.0, 0.02); g.add(pl, te, cu, co); cub.push({ g, x: 0, y: 0, a: 0, X: 0, Y: 0, A: 0, p: 0, quiere: 0, espera: 0 }); }
    for (const [id, d] of [['croquetas', 1.75], ['bacalao', 1.95]]) cub.push({ g: racion(url(id), 1, () => M.T.pinta()), d, plato: id, x: 0, y: 0, a: 0.2, X: 0, Y: 0, A: 0.2, p: 0, quiere: 0, espera: 0 }); for (const c of cub) { c.g.visible = false; M.encima.add(c.g); }
  }
  function coloca() { if (!cub.length) return; const S = SITIOS[n]; cub.forEach((c, i) => { if (c.plato) { const uno = n < 3; c.quiere = c.plato === 'croquetas' || !uno ? 1 : 0; c.X = uno ? 0 : c.plato === 'croquetas' ? -1.12 : 1.0; c.Y = 0; return; } const s = S[i], antes = c.quiere; c.quiere = s ? 1 : 0; if (s) { if (!antes) { c.x = s[0]; c.y = s[1]; c.a = s[2]; c.espera = c.p < 0.05 ? i * 0.05 : 0; } [c.X, c.Y, c.A] = s; } }); M?.pisa([...S.map(([x, y]) => [x * escala, y * escala, 0.7 * escala]), [n < 3 ? 0 : -1.12 * escala, 0, 0.8 * escala], ...(n < 3 ? [] : [[1.0 * escala, 0, 0.85 * escala]])]); }
  function horas() { const co = H.comida.dias.includes(dia) ? H.comida.horas : [], ce = H.cena.dias.includes(dia) ? H.cena.horas : []; if (![...co, ...ce].includes(hora)) hora = '14:00'; lista.replaceChildren(...[['Comida', co], ['Cena', ce]].filter(([, l]) => l.length).map(([r, l]) => { const g = document.createElement('div'); g.className = 'tanda'; g.setAttribute('role', 'group'); g.setAttribute('aria-label', r); g.append(...l.map((h) => { const e = document.createElement('label'), i = document.createElement('input'), s = document.createElement('span'); i.type = 'radio'; i.name = 'hora'; i.value = h; i.checked = h === hora; s.textContent = h; e.append(i, s); return e; })); return g; })); }
  function dilo() { num.textContent = n; num.nextElementSibling.textContent = n === 1 ? 'persona' : 'personas'; menos.disabled = n <= 1; mas.disabled = n >= SITIOS.length - 1; encargo(boton, `Mesa para ${n} el ${NOMBRE[dia]} a las ${hora}`, `Mesa para ${n} el ${NOMBRE[dia]} a las ${hora}`); }
  for (const [b, d] of [[menos, -1], [mas, 1]]) b.addEventListener('click', () => { n = limita(n + d, 1, SITIOS.length - 1); dilo(); coloca(); M?.T.pinta(); }); f.addEventListener('submit', (e) => e.preventDefault()); f.addEventListener('change', (e) => { if (e.target.name === 'dia') { dia = Number(e.target.value); horas(); } if (e.target.name === 'hora') hora = e.target.value; dilo(); });
  horas(); dilo(); if (!M) return; new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); coloca(); M.T.pinta(); } }, { threshold: 0.3 }).observe(caja);
}

portada(); carta(); reserva();
