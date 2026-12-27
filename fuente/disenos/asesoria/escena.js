// La caja de zapatos: tickets de papel con peso de verdad (matter.js) que se pueden coger y tirar. «Ordénalos» los reparte por trimestres.
import Matter from 'matter-js';
import { $, $$, alMedir, bucle, limita, mezcla, quieto, suave } from '../comun/pieza.js';
import { TICKETS, TRIMESTRES, trimestre } from './tickets.js';
const { Engine, Bodies, Body, Composite, Query, Constraint } = Matter;

const caja = $('#tickets'), boton = $('#ordena'), dice = $('#ordenaDice');
function arranca() {
  if (!caja) return; const L = document.createElement('canvas'); L.setAttribute('aria-hidden', 'true'); const g = L.getContext('2d'); if (!g) return; caja.append(L);
  const motor = Engine.create({ enableSleeping: true }); motor.gravity.y = 1.15; const azar = (i) => { const v = Math.sin(i * 127.1 + 3.7) * 43758.5; return v - Math.floor(v); };
  let W = 1, H = 1, S = 1, paredes = [], dpr = 1, orden = 0, metaO = 0, asa = null, lienzos = [];
  const euro = (n) => `${n.toFixed(2).replace('.', ',')} €`;
  // cada ticket se dibuja una vez, en su propio lienzo
  function papel(t, i) {
    const w = 118, h = 150 + Math.round(azar(i) * 46), k = Math.max(1.5, S * 1.4) * dpr, c = document.createElement('canvas'); c.width = (w + 12) * k; c.height = (h + 14) * k; const q = c.getContext('2d'); q.scale(k, k); q.translate(6, 6);
    q.beginPath(); q.moveTo(0, 0); for (let x = 0; x < w; x += 7.375) { q.lineTo(x + 3.69, -3); q.lineTo(x + 7.375, 0); } q.lineTo(w, h); for (let x = w; x > 0; x -= 7.375) { q.lineTo(x - 3.69, h + 3); q.lineTo(x - 7.375, h); } q.closePath();
    q.shadowColor = '#3a0f1e55'; q.shadowBlur = 5 * k; q.shadowOffsetY = 1.5 * k; q.fillStyle = ['#ffffff', '#fffdf6', '#fff6c9'][i % 5 === 3 ? 2 : i % 2]; q.fill(); q.shadowColor = 'transparent';
    q.fillStyle = '#2a2c3a'; q.textAlign = 'center'; q.font = '700 8.6px "Martian Mono",monospace'; const pal = t[0].split(' '); q.fillText(pal[0].toUpperCase(), w / 2, 18); q.fillText(pal.slice(1).join(' ').toUpperCase(), w / 2, 29); q.strokeStyle = '#2a2c3a77'; q.setLineDash([2, 2]); q.beginPath(); q.moveTo(9, 38); q.lineTo(w - 9, 38); q.stroke();
    q.textAlign = 'left'; q.font = '400 6.9px "Martian Mono",monospace'; q.fillText(t[3], 9, 51); let y = 65; let lin = ''; for (const p of t[1].split(' ')) { if ((lin + p).length > 17) { q.fillText(lin, 9, y); y += 10; lin = ''; } lin += `${p} `; } q.fillText(lin, 9, y); y += 12; q.fillText('IVA incl.', 9, y);
    q.beginPath(); q.moveTo(9, y + 7); q.lineTo(w - 9, y + 7); q.stroke(); q.font = '700 13px "Martian Mono",monospace'; q.textAlign = 'right'; q.fillText(euro(t[2]), w - 9, y + 25); q.setLineDash([]); q.fillStyle = '#2a2c3acc'; let x = 14; for (let j = 0; x < w - 14; j++) { const b = 1 + Math.floor(azar(i * 31 + j) * 3); q.fillRect(x, h - 25, b, 16); x += b + 1 + Math.floor(azar(i * 17 + j) * 2.4); }
    return { c, w: w + 12, h: h + 14, pw: w, ph: h };
  }
  const piezas = TICKETS.map((t, i) => ({ t, i, q: trimestre(t), b: null, de: null }));
  function monta() {
    Composite.clear(motor.world, false); S = limita(W / 1050, .62, 1.18); if (H < 330) S *= .82; lienzos = TICKETS.map(papel);
    const g2 = 200, st = { isStatic: true, friction: .9 }; paredes = [Bodies.rectangle(W / 2, H + g2 / 2 - 4, W * 3, g2, st), Bodies.rectangle(-g2 / 2, H / 2 - 600, g2, H * 2 + 2400, st), Bodies.rectangle(W + g2 / 2, H / 2 - 600, g2, H * 2 + 2400, st)]; Composite.add(motor.world, paredes);
    for (const p of piezas) { const l = lienzos[p.i]; p.b = Bodies.rectangle(W * (.12 + .76 * azar(p.i * 7 + 1)), -90 - p.i * 62 * S, l.pw * S * .94, l.ph * S * .94, { restitution: .12, friction: .55, frictionAir: .022 + .02 * azar(p.i), density: .0012, angle: (azar(p.i * 3) - .5) * 2.4, collisionFilter: { group: p.i % 3 === 0 ? 0 : -(p.i % 3) } }); Composite.add(motor.world, p.b); }
    if (quieto || metaO) for (let i = 0; i < 420; i++) Engine.update(motor, 1000 / 60);
  }
  const sitio = (p) => { const cols = 4, cw = W / cols, n = piezas.filter((o) => o.q === p.q && o.i < p.i).length, l = lienzos[p.i], alto = H / (4 / cols), cab = W < 620 ? 46 : 58, k = limita(Math.min((cw - (W < 620 ? 14 : 60)) / (l.pw + 82), (alto - cab - 14) / (l.ph + 30)), .3, 1.6); const x0 = cw * (p.q % cols) + cw / 2 - (38 * k), y0 = alto * Math.floor(p.q / cols) + cab + 104 * k; return { x: x0 + n * 19 * k, y: y0 + n * 4 * k, a: (n - 2) * .045, k }; };
  const B = bucle(caja, (dt) => {
    if (!lienzos.length) return; // todavía no ha llegado la letra de los tickets
    if (!orden && !metaO) { Engine.update(motor, 1000 / 60); }
    if (orden !== metaO) { orden = quieto ? metaO : limita(orden + (metaO > orden ? 1 : -1) * dt / 1.5, 0, 1); if (!orden) for (const p of piezas) { Body.setVelocity(p.b, { x: (azar(p.i) - .5) * 9, y: -5 * azar(p.i + 9) }); Body.setAngularVelocity(p.b, (azar(p.i + 4) - .5) * .2); } }
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    for (const p of piezas) { const l = lienzos[p.i], s = sitio(p), e = suave(limita(orden * 1.7 - p.i * .035, 0, 1)); const x = mezcla(p.b.position.x, s.x, e), y = mezcla(p.b.position.y, s.y, e) - Math.sin(e * Math.PI) * 60 * S, a = mezcla(p.b.angle % (Math.PI * 2), s.a, e), k = mezcla(S, s.k, e); g.save(); g.translate(x, y); g.rotate(a); g.drawImage(l.c, -l.w / 2 * k, -l.h / 2 * k, l.w * k, l.h * k); g.restore(); }
  });
  function pon(si) { metaO = si ? 1 : 0; caja.classList.toggle('ordenados', !!si); boton.setAttribute('aria-pressed', String(!!si)); boton.querySelector('[data-rotulo]').textContent = si ? 'Otra vez' : 'Ordénalos'; dice.textContent = si ? 'Cuatro montones, cada uno con su fecha. Eso es lo que hacemos con los tuyos.' : 'Cógelos, muévelos. O dale al botón.'; for (const p of piezas) if (p.b.isSleeping) Matter.Sleeping.set(p.b, false); B.pinta(); }
  boton.addEventListener('click', () => pon(!metaO)); boton.hidden = false;
  document.fonts.load('700 13px "Martian Mono"').catch(() => 0).then(() => alMedir(caja, (w, h) => { if (Math.abs(w - W) < 2 && Math.abs(h - H) < 90) return; W = w; H = h; dpr = Math.min(devicePixelRatio || 1, 2); L.width = W * dpr; L.height = H * dpr; monta(); caja.classList.add('viva'); B.pinta(); }));
  const donde = (e) => { const r = L.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  L.addEventListener('pointerdown', (e) => { if (orden) return; const p = donde(e), b = Query.point(piezas.map((q) => q.b), p).at(-1); if (!b) return; Matter.Sleeping.set(b, false); const d = { x: p.x - b.position.x, y: p.y - b.position.y }; asa = Constraint.create({ pointA: p, bodyB: b, pointB: d, stiffness: .12, damping: .12, length: 0 }); Composite.add(motor.world, asa); L.setPointerCapture(e.pointerId); const o = piezas.findIndex((q) => q.b === b); piezas.push(...piezas.splice(o, 1)); caja.classList.add('coge'); });
  L.addEventListener('pointermove', (e) => { if (asa) asa.pointA = donde(e); }); for (const ev of ['pointerup', 'pointercancel']) L.addEventListener(ev, () => { if (asa) Composite.remove(motor.world, asa); asa = null; caja.classList.remove('coge'); });
}
arranca();

// el calendario: quién eres cambia lo que se marca
for (const b of $$('[data-quien]')) b.addEventListener('click', () => { for (const o of $$('[data-quien]')) o.setAttribute('aria-pressed', String(o === b)); $('#calendario').dataset.de = b.dataset.quien; for (const l of $$('#calendario [data-para]')) l.hidden = !l.dataset.para.includes(b.dataset.quien); });
