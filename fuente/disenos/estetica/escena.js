// El lirio de Lirio: seis tépalos calculados punto a punto. Llega casi cerrado, se abre al bajar y, abierto, gira hasta
// apuntar con un pétalo al tratamiento que miras.
import { BufferGeometry, BufferAttribute, CanvasTexture, CapsuleGeometry, CatmullRomCurve3, DoubleSide, Group, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, SphereGeometry, SRGBColorSpace, TubeGeometry, Vector3 } from 'three';
import { escenario } from '../comun/tres.js';
import { $, $$, avance, limita, mezcla, quieto, suave } from '../comun/pieza.js';

const U = 44, V = 18; // puntos a lo largo y a lo ancho de cada pétalo

// La piel del pétalo: garganta verdosa, nervio rosado, pecas junto a la base y venas finas
function piel(interior) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 1024; const g = c.getContext('2d');
  const d = g.createLinearGradient(0, 1024, 0, 0); d.addColorStop(0, '#b9c27a'); d.addColorStop(0.14, '#e9e6bf'); d.addColorStop(0.34, '#fdf6ee'); d.addColorStop(1, '#fffaf6'); g.fillStyle = d; g.fillRect(0, 0, 512, 1024);
  const n = g.createLinearGradient(0, 0, 512, 0); const r = interior ? 0.6 : 0.42;
  n.addColorStop(0, 'rgba(232,134,150,0)'); n.addColorStop(0.36, `rgba(232,134,150,${0.16 * r})`); n.addColorStop(0.5, `rgba(214,86,116,${r})`); n.addColorStop(0.64, `rgba(232,134,150,${0.16 * r})`); n.addColorStop(1, 'rgba(232,134,150,0)'); g.fillStyle = n; g.fillRect(0, 60, 512, 900);
  g.strokeStyle = 'rgba(190,110,120,.10)'; g.lineWidth = 2; for (let i = -9; i <= 9; i++) { g.beginPath(); g.moveTo(256 + i * 9, 1024); g.bezierCurveTo(256 + i * 26, 700, 256 + i * 27, 300, 256 + i * 6, 0); g.stroke(); }
  let s = 11; const az = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  if (interior) for (let i = 0; i < 95; i++) { const y = 1000 - az() ** 1.2 * 520, x = 256 + (az() - 0.5) * 320 * (0.5 + (1000 - y) / 900); g.fillStyle = `rgba(168,42,72,${0.35 + az() * 0.4})`; g.beginPath(); g.ellipse(x, y, 3 + az() * 4, 4 + az() * 7, 0, 0, 7); g.fill(); }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t;
}

function petalo(interior, i) {
  const n = (U + 1) * (V + 1); const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(n * 3), 3)); const uv = new Float32Array(n * 2); const idx = [];
  for (let a = 0; a <= U; a++) for (let b = 0; b <= V; b++) { const k = a * (V + 1) + b; uv.set([b / V, a / U], k * 2); if (a < U && b < V) idx.push(k, k + 1, k + V + 1, k + 1, k + V + 2, k + V + 1); }
  g.setAttribute('uv', new BufferAttribute(uv, 2)); g.setIndex(idx);
  const m = new Mesh(g, new MeshPhysicalMaterial({ map: PIEL[interior ? 1 : 0], side: DoubleSide, roughness: 0.52, sheen: 0.7, sheenRoughness: 0.5, sheenColor: '#ffe6ea', emissive: '#ffd9cf', emissiveIntensity: 0.1, envMapIntensity: 0.62 }));
  m.castShadow = m.receiveShadow = true; m.userData = { interior, giro: i * (Math.PI / 3), azar: i * 1.7 }; return m;
}
const PIEL = [];

// Coloca los puntos del pétalo para una apertura «a» (0 capullo, 1 abierto del todo)
function abre(m, a) {
  const { interior, azar } = m.userData; const p = m.geometry.attributes.position; const L = 3.15 * (interior ? 1 : 0.98), ancho = interior ? 0.86 : 0.6;
  const e = suave(limita(a * 1.12 - (interior ? 0.06 : 0), 0, 1)); let r = 0.1, y = 0; const dl = L / U;
  for (let i = 0; i <= U; i++) {
    const u = i / U;
    const cerrado = mezcla(0.32, -0.3, suave(u)); const abierto = 0.3 + 1.42 * suave(limita(u * 1.15, 0, 1)) + 0.95 * u ** 5;
    const f = mezcla(cerrado, abierto, e); if (i) { r += Math.sin(f) * dl; y += Math.cos(f) * dl; }
    const w = ancho * Math.sin(Math.PI * limita(u, 0, 1) ** 0.72) ** 0.82 * (1 - 0.12 * u) + 0.075 * (1 - u);
    const R = mezcla(Math.max(0.3, r + 0.12), 2.1, e); // el radio al que se abraza: cerrado envuelve, abierto se aplana
    for (let j = 0; j <= V; j++) {
      const v = (j / V) * 2 - 1; const ang = (w * v) / R; const lado = Math.sin(ang) * R, hunde = (1 - Math.cos(ang)) * R;
      const onda = (Math.sin(u * 15 + azar + v * 1.4) * 0.055 + Math.sin(u * 27 + azar * 2) * 0.02) * Math.abs(v) ** 3 * e * Math.sin(Math.PI * u);
      const canal = -0.05 * Math.exp(-v * v * 30) * Math.sin(Math.PI * u) - (interior ? 0 : 0.03);
      const nx = Math.cos(f), ny = -Math.sin(f); // normal hacia fuera en el plano del pétalo
      const d = canal + onda - hunde; p.setXYZ(i * (V + 1) + j, lado, y + ny * d, r + nx * d);
    }
  }
  p.needsUpdate = true; m.geometry.computeVertexNormals();
}

function arranca() {
  const caja = $('#lirio'); const sec = $('#flor'); if (!caja) return;
  PIEL.push(piel(false), piel(true));
  const flor = new Group(), eje = new Group(); const petalos = [];
  for (let i = 0; i < 6; i++) { const m = petalo(i % 2 === 0, i); m.rotation.y = m.userData.giro; if (i % 2) m.position.y = -0.03; petalos.push(m); eje.add(m); }
  // estambres y pistilo
  const verde = new MeshStandardMaterial({ color: '#c3cf8f', roughness: 0.5 }), polen = new MeshStandardMaterial({ color: '#c23f0d', roughness: 0.95 });
  const estambres = [];
  for (let i = 0; i < 6; i++) { const g = new Group(); g.rotation.y = i * (Math.PI / 3) + Math.PI / 6; const an = new Mesh(new CapsuleGeometry(0.062, 0.34, 6, 14), polen); an.castShadow = true; const hilo = new Mesh(new BufferGeometry(), verde); hilo.castShadow = true; g.add(hilo, an); estambres.push({ hilo, an }); eje.add(g); }
  const pistilo = new Mesh(new TubeGeometry(new CatmullRomCurve3([new Vector3(0, 0, 0), new Vector3(0.02, 1.1, 0.02), new Vector3(0.1, 2.15, 0.06)]), 24, 0.045, 10), verde); const cabeza = new Mesh(new SphereGeometry(0.1, 20, 14), new MeshStandardMaterial({ color: '#8f7a35', roughness: 0.6 })); cabeza.scale.y = 0.7; cabeza.position.set(0.1, 2.17, 0.06); eje.add(pistilo, cabeza);
  // tallo y hojas
  const hojaM = new MeshPhysicalMaterial({ color: '#4c7a4a', roughness: 0.45, side: DoubleSide, clearcoat: 0.25, clearcoatRoughness: 0.5 });
  const tallo = new Mesh(new TubeGeometry(new CatmullRomCurve3([new Vector3(0, 0.08, 0), new Vector3(0, -0.7, 0), new Vector3(-0.25, -2.4, -0.5), new Vector3(-0.2, -7, -1.6)]), 60, 0.1, 14), hojaM); const verdes = new Group(); verdes.rotation.y = 0.5; verdes.add(tallo); flor.add(verdes);
  const hojas = [];
  for (const [y, gy, L, cae] of [[-1.7, 0.6, 3.2, 0.95], [-2.3, 3.5, 3.4, 1.05], [-3, 2.0, 3, 0.9]]) {
    const g = new BufferGeometry(), P = [], I = []; for (let i = 0; i <= 24; i++) { const u = i / 24, w = 0.36 * Math.sin(Math.PI * u ** 0.7), a = 0.5 + cae * u * 1.2; for (const s of [-1, 0, 1]) P.push(s * w, Math.cos(a) * u * L + Math.abs(s) * 0.08, Math.sin(a) * u * L); if (i < 24) for (const k of [0, 1]) { const q = i * 3 + k; I.push(q, q + 1, q + 3, q + 1, q + 4, q + 3); } }
    g.setAttribute('position', new BufferAttribute(new Float32Array(P), 3)); g.setIndex(I); g.computeVertexNormals(); const m = new Mesh(g, hojaM); m.position.set(-0.12, y, -0.35); m.rotation.y = gy; m.castShadow = true; verdes.add(m); hojas.push(m);
  }
  flor.add(eje);

  function estambra(a) {
    const e = suave(a);
    for (const { hilo, an } of estambres) {
      const sx = mezcla(0.12, 1.12, e), sy = mezcla(1.7, 1.75, e); const c = new CatmullRomCurve3([new Vector3(0, 0, 0.05), new Vector3(0, sy * 0.45, sx * 0.18), new Vector3(0, sy * 0.86, sx * 0.62), new Vector3(0, sy, sx)]);
      hilo.geometry.dispose(); hilo.geometry = new TubeGeometry(c, 18, 0.024, 7); an.position.set(0, sy, sx); an.rotation.set(mezcla(0.1, 1.15, e), 0, 0.25);
    }
  }
  let apertura = -1, llegada = 0, giro = 0, giroA = 0, mira = 0; let px = 0, py = 0, qx = 0, qy = 0;
  const T = escenario(caja, {
    campo: 26, camara: [0, 0, 15], tono: 'neutro', exposicion: 1.02,
    luz: { base: '#a9b5a6', paneles: [[-8, 6, 5, 7, 8, 5.2], [8, 2, 5, 3, 8, 2.2, '#fff1e6'], [0, 9.5, 0, 12, 8, 3.4], [2, -8, 4, 10, 5, 0.7, '#cfe0c4']] },
    sol: { pos: [-5, 7, 9], fuerza: 1.5, alcance: 5.5, radio: 9, mapa: 2048, color: '#fff6ea' },
    alMedida: (w, h, E) => { E.cam.position.z = w / h < 0.8 ? 19 : w / h < 1.2 ? 16.5 : 15; },
    alPintar: (dt, t, E) => {
      const s = avance(sec); llegada = quieto ? 1 : Math.min(1, llegada + dt / 2.2); const ancho = E.ancho / E.alto > 1.05;
      const a = mezcla(0.42 * suave(llegada), 1, suave(limita(s * 1.5, 0, 1)));
      if (Math.abs(a - apertura) > 0.0015) { for (const m of petalos) abre(m, a); estambra(a); apertura = a; }
      const k = suave(limita(s * 1.45, 0, 1)); const v = quieto ? 1 : 1 - Math.exp(-dt * 5); mira = k;
      qx = mezcla(qx, px, v); qy = mezcla(qy, py, v); giro = mezcla(giro, giroA, quieto ? 1 : 1 - Math.exp(-dt * 3.4));
      const brisa = quieto ? 0 : 1;
      flor.position.set(ancho ? mezcla(2.55, 0, k) : 0, mezcla(ancho ? -1.15 : 0.1, -0.05, k), 0);
      flor.rotation.set(mezcla(0.62, 1.47, k) + qy * 0.1, 0, mezcla(ancho ? -0.2 : -0.1, 0, k) + Math.sin(t * 0.7) * 0.014 * brisa + qx * -0.05);
      eje.rotation.y = mezcla(0.5, 0, k) + giro + qx * 0.12 + (1 - llegada) * -0.7;
      for (const m of hojas) m.scale.setScalar(mezcla(ancho ? 0.72 : 1, 0.42, k)); // abierta la flor, las hojas se recogen y no pisan los nombres
      const esc = mezcla(1, ancho ? 0.94 : 0.92, k); flor.scale.setScalar(esc);
    },
  });
  if (!T) return;
  T.escena.add(flor); if (new URLSearchParams(location.search).has('prueba')) window.FLOR = { T, mira: () => mira };
  sec.addEventListener('pointermove', (e) => { px = (e.clientX / innerWidth) * 2 - 1; py = (e.clientY / innerHeight) * 2 - 1; }, { passive: true });

  // el pétalo más cercano gira hasta el tratamiento que miras
  const apunta = (el) => { const r = caja.getBoundingClientRect(), q = el.getBoundingClientRect(); const ang = Math.atan2(q.top + q.height / 2 - (r.top + r.height / 2), q.left + q.width / 2 - (r.left + r.width / 2)); const paso = Math.PI / 3; let d = (Math.PI / 2 - ang - giroA) % paso; if (d > paso / 2) d -= paso; if (d < -paso / 2) d += paso; giroA += d; T.pinta(); };
  for (const x of $$('.cuidado button')) { x.addEventListener('pointerenter', () => apunta(x)); x.addEventListener('focus', () => apunta(x)); }
  const pinta = () => { sec.classList.toggle('abierta', avance(sec) > 0.42); if (quieto) T.pinta(); };
  addEventListener('scroll', pinta, { passive: true }); pinta();
}
arranca();
