// El prado de Huellas: tres animales de barro pendientes de una pelota de tenis. Se mueve con el ratón y se lanza con un toque.
// Más abajo, el mismo perro crece con el deslizador de la edad.
import { CanvasTexture, Mesh, MeshPhysicalMaterial, Plane, Quaternion, Raycaster, SphereGeometry, SRGBColorSpace, Vector2, Vector3 } from 'three';
import { escenario } from '../comun/tres.js';
import { $, $$, alVer, encargo, limita, mezcla, quieto, suave } from '../comun/pieza.js';
import { conejo, gato, perro } from './animales.js';

const LUZ = { base: '#a8b89a', paneles: [[-7, 8, 6, 8, 8, 5.5, '#fff7e8'], [8, 4, 4, 3, 8, 2.4], [0, 9.5, -2, 12, 8, 3.6, '#eaf6ff'], [0, -9, 0, 18, 18, 0.5, '#5d8f4a']] };
const SOL = { pos: [-5, 9, 6], fuerza: 2.1, alcance: 7, radio: 7, mapa: 2048, color: '#fff2dc' };
function fieltro() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#d9ee3a'; g.fillRect(0, 0, 1024, 512); let s = 5; const az = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 5200; i++) { g.strokeStyle = az() > 0.5 ? '#ffffff1f' : '#7f9a001f'; g.beginPath(); const x = az() * 1024, y = az() * 512; g.moveTo(x, y); g.lineTo(x + az() * 9 - 4, y + az() * 9 - 4); g.stroke(); }
  g.fillStyle = '#fbfff0'; for (let i = 0; i < 2400; i++) { const t = (i / 2400) * Math.PI * 2, x = 0.75 * Math.cos(t) + 0.25 * Math.cos(3 * t), z = 0.75 * Math.sin(t) - 0.25 * Math.sin(3 * t), y = 0.866 * Math.sin(2 * t); const l = Math.hypot(x, y, z); g.beginPath(); g.ellipse((Math.atan2(z, x) / (2 * Math.PI) + 0.5) * 1024, (Math.acos(y / l) / Math.PI) * 512, 9 / Math.max(0.35, Math.hypot(x, z) / l), 9, 0, 0, 7); g.fill(); }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t;
}

function prado() {
  const caja = $('#prado'), sec = $('.prado'); if (!caja) return; const bichos = []; const R = 0.3, G = 14;
  const P = new Vector3(-3.2, 3.2, 2.2), V = new Vector3(2.4, 0, 0.6), meta = new Vector3(1.2, 0, 2.6); let sigue = 0, giraX = new Quaternion(), eje = new Vector3(), w = new Vector3(), centro = 0, tope = -6.5; // tope: en pantallas anchas la pelota no pasa por delante del texto
  const pelota = new Mesh(new SphereGeometry(R, 48, 32), new MeshPhysicalMaterial({ map: fieltro(), roughness: 1, sheen: 1, sheenRoughness: 0.4, sheenColor: '#f4ff9a' })); pelota.castShadow = true;
  function mira(b, dt, t, rapidez) {
    b.cabeza.getWorldPosition(w); const dx = P.x - w.x, dy = P.y - w.y, dz = P.z - w.z + 0.4; const gy = limita(Math.atan2(dx, dz) - b.grupo.rotation.y, -1.05, 1.05), gx = limita(-Math.atan2(dy, Math.hypot(dx, dz)), -0.6, 0.62);
    const v = quieto ? 1 : 1 - Math.exp(-dt * rapidez); const c = b.cabeza.rotation; const antes = c.y; c.y = mezcla(c.y, gy, v); c.x = mezcla(c.x, gx * 0.85, v); c.z = mezcla(c.z, gy * -0.12 + (b.ladea || 0), v); b.vy = mezcla(b.vy || 0, (c.y - antes) / Math.max(dt, 0.008), 0.2);
    const parpadea = (t + b.fase) % 4.3 < 0.13 ? 0.12 : 1; for (const o of b.ojos) o.scale.y = parpadea; const resp = 1 + Math.sin(t * 2.1 + b.fase) * 0.008; b.cuerpo.scale.set(resp, 1 + Math.sin(t * 2.1 + b.fase) * 0.012, resp);
    b.salto = Math.max(0, (b.salto || 0) - dt * 2.2); b.grupo.position.y = Math.sin((1 - b.salto) * Math.PI) * (b.salto > 0 ? 0.28 : 0);
  }
  const T = escenario(caja, {
    campo: 27, camara: [0, 4.9, 12.6], mira: [0, 1.15, 0], tono: 'neutro', luz: LUZ, sol: SOL, sombraSuelo: { fuerza: 0.4, color: '#0b2a14' },
    alMedida: (an, al, E) => { const ancho = an / al > 1.05; centro = ancho ? limita(2.25 * (an / al / 1.68), 1.5, 2.9) : 0; const lejos = ancho ? limita(1.68 / (an / al), 0.95, 1.25) : 1; E.cam.position.set(0, ancho ? 4.9 * lejos : 6.6, ancho ? 12.6 * lejos : 18.6); E.cam.lookAt(0, ancho ? 1.15 : 3.1, 0); tope = ancho ? centro - 2.9 : -6.5; colocar(ancho); },
    alPintar: (dt, t) => {
      // la pelota: bota, rueda, y si el ratón pasea por la hierba, le sigue
      if (P.y <= R + 0.01 && sigue > 0) { V.x += ((meta.x - P.x) * 9 - V.x * 3.2) * dt; V.z += ((meta.z - P.z) * 9 - V.z * 3.2) * dt; }
      V.y -= G * dt; P.addScaledVector(V, dt); if (P.y < R) { P.y = R; if (V.y < -1.2) { V.y *= -0.58; for (const b of bichos) if (Math.hypot(P.x - b.grupo.position.x, P.z - b.grupo.position.z) < 1.9 && b.salto <= 0 && !quieto) b.salto = 1; } else V.y = 0; const f = Math.exp(-dt * (sigue > 0 ? 0.2 : 1.1)); V.x *= f; V.z *= f; }
      for (const b of bichos) { const x = P.x - b.grupo.position.x, z = P.z - b.grupo.position.z, d = Math.hypot(x, z), r = b.radio + R; if (d < r && P.y < 1.6) { P.x += (x / d) * (r - d); P.z += (z / d) * (r - d); const vn = (V.x * x + V.z * z) / d; if (vn < 0) { V.x -= (1.5 * vn * x) / d; V.z -= (1.5 * vn * z) / d; } } }
      if (P.x < tope) { P.x = tope; V.x = Math.abs(V.x) * 0.5; } P.x = limita(P.x, -6.5, 6.5); P.z = limita(P.z, -3, 4.4); const vh = Math.hypot(V.x, V.z); if (vh > 0.02) { eje.set(V.z / vh, 0, -V.x / vh); giraX.setFromAxisAngle(eje, (vh * dt) / R); pelota.quaternion.premultiply(giraX); } pelota.position.copy(P);
      const [d, g, c] = bichos; mira(d, dt, t, 7); mira(g, dt, t, 3.2); mira(c, dt, t, 10);
      const alegria = 0.35 + limita(vh * 0.4 + Math.abs(V.y) * 0.2, 0, 1); d.cola.rotation.z = Math.sin(t * (6 + alegria * 12)) * 0.5 * alegria * (quieto ? 0 : 1); d.orejas.forEach((o, i) => { const s = i ? 1 : -1; o.rotation.z = mezcla(o.rotation.z, limita(-d.vy * 0.1, -0.4, 0.4) + s * d.salto * 0.9, 0.25); o.rotation.x = -d.cabeza.rotation.x * 0.7; });
      g.cola.rotation.y = Math.sin(t * 1.7) * 0.28 + Math.max(0, Math.sin(t * 0.6)) * Math.sin(t * 11) * 0.12; g.orejas[0].rotation.z = Math.max(0, Math.sin(t * 0.9 - 1) - 0.8) * 1.2; c.nariz.position.y = 0.13 + Math.sin(t * 17) * 0.006 * (Math.sin(t * 0.8) > -0.2 ? 1 : 0); c.orejas[0].rotation.z = 0.1 + Math.sin(t * 0.7) * 0.05; c.orejas[1].rotation.z = -0.12 - 0.3 * Math.max(0, Math.sin(t * 0.45)); c.orejas.forEach((o) => { o.rotation.x = -0.1 - c.vy * 0.03; });
    },
  });
  if (!T) return;
  function colocar(ancho) { if (!bichos.length) return; const [d, g, c] = bichos; if (ancho) { d.grupo.position.set(centro - 0.1, 0, -0.3); g.grupo.position.set(centro - 2.15, 0, 0.35); c.grupo.position.set(centro + 1.8, 0, 0.5); } else { d.grupo.position.set(0.1, 0, -0.6); g.grupo.position.set(-1.65, 0, 0.5); c.grupo.position.set(1.6, 0, 0.8); } }
  const hacer = [[perro, 0.95, 0, 0], [gato, 0.72, 1.3, 0.25], [conejo, 0.75, 2.6, -0.3]]; for (const [f, radio, fase, giro] of hacer) { const b = f(); b.radio = radio; b.fase = fase; b.grupo.rotation.y = giro; T.escena.add(b.grupo); bichos.push(b); } bichos[0].ladea = 0.07;
  T.escena.add(pelota); colocar(T.ancho / T.alto > 1.05); if (quieto) { P.set(centro - 0.9, R, 2.3); V.set(0, 0, 0); } else if (tope > -6) { P.set(centro + 3.4, 4.4, 2.5); V.set(-2.3, 0, 0.3); } T.pinta();
  const rayo = new Raycaster(), suelo = new Plane(new Vector3(0, 1, 0), 0), dd = new Vector2(); const donde = (e) => { const r = caja.getBoundingClientRect(); dd.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2); rayo.setFromCamera(dd, T.cam); const p = rayo.ray.intersectPlane(suelo, new Vector3()); if (p) { p.x = limita(p.x, -6.5, 6.5); p.z = limita(p.z, -3, 4.2); } return p; };
  sec.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; const p = donde(e); if (p) { meta.copy(p); sigue = 1; } }, { passive: true }); sec.addEventListener('pointerleave', () => { sigue = 0; });
  sec.addEventListener('click', (e) => { if (e.target.closest('a,button')) return; const p = donde(e); if (!p) return; if (quieto) { P.set(p.x, R, p.z); T.pinta(); return; } const d = Math.hypot(p.x - P.x, p.z - P.z), tv = 0.75 + d * 0.09; meta.copy(p); V.set((p.x - P.x) / tv, (G * tv) / 2, (p.z - P.z) / tv); });
}

// ---- la edad: de cachorro a abuelo
const ETAPAS = [
  { hasta: 1, titulo: 'Cachorro', texto: 'Primera consulta, desparasitación, plan de vacunas y microchip con su pasaporte.', pide: 'Pedir cita para mi cachorro', frase: 'Tengo un cachorro nuevo' },
  { hasta: 8, titulo: 'Adulto', texto: 'La rabia, una vez al año. La pastilla de los parásitos, cada tres meses. Te avisamos cuando toque.', pide: 'Pedir su vacuna', frase: 'Quiero cita para la vacuna de mi perro' },
  { hasta: 99, titulo: 'Mayor', texto: 'Desde los 8 años, una revisión completa con analítica. Tiene que venir en ayunas.', pide: 'Pedir la revisión geriátrica', frase: 'Quiero cita para una revisión geriátrica' },
];
function edad() {
  const caja = $('#abuelo'), r = $('#edad'); if (!r) return; const dice = $('#edadDice'), tit = $('#edadTitulo'), txt = $('#edadTexto'), bt = $('#edadPide'); let a = Number(r.value), va = a, T, d, joven, cano;
  const lee = () => { a = Number(r.value); const anos = Math.floor(a), e = ETAPAS.find((x) => a < x.hasta); const t = a < 1 ? `${Math.max(2, Math.round(a * 12))} meses` : anos === 1 ? '1 año' : `${anos} años`; dice.textContent = t; r.setAttribute('aria-valuetext', `${t}, ${e.titulo.toLowerCase()}`); r.style.setProperty('--p', `${(a / 15) * 100}%`); if (tit.textContent !== e.titulo) { tit.textContent = e.titulo; txt.textContent = e.texto; encargo(bt, e.pide, e.frase); } T?.pinta(); };
  r.addEventListener('input', lee); lee();
  alVer(caja, () => {
    T = escenario(caja, {
      campo: 26, camara: [0, 2.6, 9.4], mira: [0, 1.32, 0], luz: { ...LUZ, base: '#c4cd8a' }, sol: SOL, sombraSuelo: { fuerza: 0.3, color: '#4a5a00' }, alMedida: (w, h, E) => { E.cam.position.z = w / h < 0.9 ? 11.5 : 9.4; },
      alPintar: (dt, t) => {
        if (!d) return; va = mezcla(va, a, quieto ? 1 : 1 - Math.exp(-dt * 6)); const cre = suave(limita(va / 1.6, 0, 1)), v = suave(limita((va - 7.5) / 5, 0, 1)); const s = mezcla(0.5, 1, cre);
        d.grupo.scale.set(s, s * mezcla(0.9, 1, cre), s); d.cabeza.scale.setScalar(mezcla(1.42, 1, cre)); d.cabeza.position.y = mezcla(1.86, 2.0, cre) - v * 0.12; d.cabeza.position.z = 0.1 + v * 0.1; d.cabeza.rotation.set(v * 0.16 + Math.sin(t * 1.1) * 0.02, Math.sin(t * 0.6) * 0.18, Math.sin(t * 0.8) * mezcla(0.16, 0.03, cre)); for (const o of d.ojos) o.scale.set(mezcla(1.25, 1, cre), (t % 4.1 < 0.13 ? 0.1 : 1) * mezcla(mezcla(1.25, 1, cre), 0.62, v), 1);
        const k = mezcla(13, 5, cre) - v * 2; d.cola.rotation.z = Math.sin(t * k) * mezcla(0.6, 0.22, v) * (quieto ? 0 : 1); d.cuerpo.scale.setScalar(1 + Math.sin(t * 2) * 0.01); d.grupo.rotation.y = -0.42 + Math.sin(t * 0.3) * 0.08;
        if (Math.abs(v - (d.v ?? -1)) > 0.01) { d.v = v; const c = d.cabezaG.attributes.color; for (let i = 0; i < c.array.length; i++) c.array[i] = joven[i] + (cano[i] - joven[i]) * v; c.needsUpdate = true; }
      },
    });
    if (!T) return; d = perro(); joven = d.cabezaG.attributes.color.array.slice(); const p = d.cabezaG.attributes.position.array; cano = joven.slice();
    for (let i = 0; i < p.length; i += 3) { const x = p[i], y = p[i + 1], z = p[i + 2]; const f = limita(1.25 - Math.hypot(x / 0.5, (y - 0.12) / 0.42, (z - 0.6) / 0.42), 0, 1) + limita(1 - Math.hypot((Math.abs(x) - 0.2) / 0.2, (y - 0.42) / 0.2, (z - 0.45) / 0.25), 0, 1) * 0.8; const q = Math.min(1, f * 1.4); cano[i] = mezcla(joven[i], 0.83, q); cano[i + 1] = mezcla(joven[i + 1], 0.83, q); cano[i + 2] = mezcla(joven[i + 2], 0.82, q); }
    T.escena.add(d.grupo); T.pinta();
  }, 0.01);
}

// ---- a quién traes
const botones = $$('.quien-viene button'); for (const x of botones) x.addEventListener('click', () => { for (const y of botones) y.setAttribute('aria-pressed', String(y === x)); $('.lista').dataset.para = x.dataset.para; $('#quienNota').textContent = x.dataset.nota; for (const l of $$('.lista li')) l.hidden = !l.dataset.para.includes(x.dataset.para); });

// ---- las huellas cruzan la página según se baja
function huellas() {
  const cajas = $$('.rastro'); if (!cajas.length) return; const pasos = [];
  for (const c of cajas) { const n = Number(c.dataset.pasos || 12), alReves = c.dataset.dir === 'izq'; for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, x = alReves ? 1 - t : t, y = 0.5 + Math.sin(t * 5) * 0.24, inc = Math.atan2(Math.cos(t * 5) * 1.2 * c.clientHeight, c.clientWidth * (alReves ? -1 : 1)); const h = document.createElement('i'); h.style.left = `${x * 100}%`; h.style.top = `calc(${y * 100}% + ${i % 2 ? 17 : -17}px)`; h.style.rotate = `${inc + Math.PI / 2}rad`; c.append(h); pasos.push({ h, c, t }); } }
  const mira = () => { for (const p of pasos) { const r = p.c.getBoundingClientRect(); const v = limita((innerHeight * 0.96 - r.top) / (innerHeight * 0.62), 0, 1); p.h.classList.toggle('pisa', quieto || v > p.t); } }; addEventListener('scroll', mira, { passive: true }); mira();
}
prado(); edad(); huellas();
