// Un mantel de cuadros visto desde arriba. La tela es una malla de puntos unidos por hilos (integración de Verlet): si tiras de
// ella se amontona, hace arrugas de verdad y poco a poco se alisa. Lo que hay encima la sujeta y le da sombra.
// Unidades: el alto de la caja mide «alto»; x a la derecha, y arriba, z hacia quien mira.
import { BufferAttribute, BufferGeometry, CanvasTexture, CircleGeometry, CylinderGeometry, ExtrudeGeometry, Group, LatheGeometry, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, PlaneGeometry, RepeatWrapping, RingGeometry, Shape, SRGBColorSpace, TextureLoader, Vector2 } from 'three';
import { escenario } from '../comun/tres.js';
import { limita, quieto } from '../comun/pieza.js';

const VERDE = '#1f5540', CRUDO = '#faf6ea';

// un período del tejido: raya verde a lo ancho y a lo alto; donde se cruzan, verde entero
function cuadros() {
  const N = 512, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'); x.fillStyle = CRUDO; x.fillRect(0, 0, N, N); const h = N / 2;
  // media tinta hecha con hilos, no con transparencia: así de cerca se ve la trama
  for (let i = 0; i < N; i += 4) { x.fillStyle = VERDE; x.globalAlpha = 0.62; x.fillRect(0, i, h, 2.4); x.fillRect(i, 0, 2.4, h); } x.globalAlpha = 1; x.fillStyle = VERDE; x.fillRect(0, 0, h, h);
  x.globalAlpha = 0.09; for (let i = 0; i < N; i += 4) { x.fillStyle = i % 8 ? '#000' : '#fff'; x.fillRect(0, i, N, 1.4); x.fillRect(i, 0, 1.4, N); }
  const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t;
}

function tela(ancho, alto, paso) {
  const C = Math.ceil(ancho / paso) + 1, F = Math.ceil(alto / paso) + 1, n = C * F, sx = ancho / (C - 1), sy = alto / (F - 1); const X = new Float32Array(n), Y = new Float32Array(n), Z = new Float32Array(n), px = new Float32Array(n), py = new Float32Array(n), pz = new Float32Array(n), x0 = new Float32Array(n), y0 = new Float32Array(n), base = new Float32Array(n), fijo = new Uint8Array(n); const pos = new Float32Array(n * 3), uv = new Float32Array(n * 2);
  let s = 11; const az = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let j = 0; j < F; j++) for (let i = 0; i < C; i++) { const k = j * C + i; X[k] = px[k] = x0[k] = -ancho / 2 + i * sx; Y[k] = py[k] = y0[k] = -alto / 2 + j * sy; base[k] = 0.006 + 0.012 * az() + 0.012 * Math.sin(x0[k] * 1.9 + y0[k] * 1.1) * Math.sin(y0[k] * 2.3 - x0[k] * 0.7); Z[k] = pz[k] = base[k]; uv[k * 2] = x0[k]; uv[k * 2 + 1] = y0[k]; }
  const idx = []; for (let j = 0; j < F - 1; j++) for (let i = 0; i < C - 1; i++) { const a = j * C + i; if ((i + j) % 2) idx.push(a, a + 1, a + C, a + 1, a + C + 1, a + C); else idx.push(a, a + 1, a + C + 1, a, a + C + 1, a + C); }
  const geo = new BufferGeometry(); geo.setAttribute('position', new BufferAttribute(pos, 3)); geo.setAttribute('uv', new BufferAttribute(uv, 2)); geo.setIndex(idx); const diag = Math.hypot(sx, sy); let vivo = 1;
  function hilo(a, b, r, f) { const dx = X[b] - X[a], dy = Y[b] - Y[a], dz = Z[b] - Z[a], d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6; const wa = fijo[a] ? 0 : 1, wb = fijo[b] ? 0 : 1, w = wa + wb; if (!w) return; const k = ((d - r) / d / w) * f; X[a] += dx * k * wa; Y[a] += dy * k * wa; Z[a] += dz * k * wa; X[b] -= dx * k * wb; Y[b] -= dy * k * wb; Z[b] -= dz * k * wb; }
  return {
    geo, C, F, fijo, despierta() { vivo = 1; }, get vivo() { return vivo > 0.00002; },
    // tira de la tela alrededor de un punto
    arrastra(x, y, dx, dy, r, sube = 0.12) { const i0 = Math.max(0, Math.floor((x - r + ancho / 2) / sx)), i1 = Math.min(C - 1, Math.ceil((x + r + ancho / 2) / sx)), j0 = Math.max(0, Math.floor((y - r + alto / 2) / sy)), j1 = Math.min(F - 1, Math.ceil((y + r + alto / 2) / sy)); const m = Math.hypot(dx, dy); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const k = j * C + i; if (fijo[k]) continue; const q = 1 - ((X[k] - x) ** 2 + (Y[k] - y) ** 2) / (r * r); if (q <= 0) continue; const w = q * q; X[k] += dx * w; Y[k] += dy * w; px[k] += dx * w * 0.8; py[k] += dy * w * 0.8; Z[k] += m * w * sube; } vivo = 1; },
    // sujeta la tela bajo los objetos: [[x, y, radio], …]
    pisa(lista) { for (let k = 0; k < n; k++) { fijo[k] = 0; for (const [x, y, r] of lista) if ((x0[k] - x) ** 2 + (y0[k] - y) ** 2 < r * r) { fijo[k] = 1; break; } } vivo = 1; },
    // amontonada, como recién echada sobre la mesa
    arruga(f) { for (let k = 0; k < n; k++) { X[k] = px[k] = x0[k] * (1 - f) + Math.sin(y0[k] * 1.3 + 1) * f * 1.1; Y[k] = py[k] = y0[k] * (1 - f * 0.7) + Math.sin(x0[k] * 1.1) * f * 0.9; Z[k] = pz[k] = base[k] + f * 2.2 * (0.5 + 0.5 * Math.sin(x0[k] * 3.1 + Math.sin(y0[k] * 1.7) * 1.6)); } vivo = 1; },
    paso(casa) {
      let mov = 0; for (let k = 0; k < n; k++) { if (fijo[k]) { Z[k] += (0.004 - Z[k]) * 0.4; px[k] = X[k]; py[k] = Y[k]; pz[k] = Z[k]; X[k] += (x0[k] - X[k]) * casa * 2; Y[k] += (y0[k] - Y[k]) * casa * 2; continue; } const suelo = Z[k] < base[k] + 0.012, r = suelo ? 0.62 : 0.93; const vx = (X[k] - px[k]) * r, vy = (Y[k] - py[k]) * r, vz = (Z[k] - pz[k]) * 0.88; px[k] = X[k]; py[k] = Y[k]; pz[k] = Z[k]; X[k] += vx + (x0[k] - X[k]) * casa; Y[k] += vy + (y0[k] - Y[k]) * casa; Z[k] += vz - 0.0042; mov += vx * vx + vy * vy + vz * vz; }
      for (let v = 0; v < 5; v++) { for (let j = 0; j < F; j++) for (let i = 0; i < C; i++) { const k = j * C + i; if (i < C - 1) hilo(k, k + 1, sx, 0.9); if (j < F - 1) hilo(k, k + C, sy, 0.9); if (v % 2 === 0) { if (i < C - 1 && j < F - 1) hilo(k, k + C + 1, diag, 0.35); if (i > 0 && j < F - 1) hilo(k, k + C - 1, diag, 0.35); if (i < C - 2) hilo(k, k + 2, sx * 2, 0.22); if (j < F - 2) hilo(k, k + 2 * C, sy * 2, 0.22); } } for (let k = 0; k < n; k++) if (Z[k] < base[k]) Z[k] = base[k]; }
      vivo = Math.max(mov / n, vivo * 0.94);
    },
    vuelca() { for (let k = 0; k < n; k++) { pos[k * 3] = X[k]; pos[k * 3 + 1] = Y[k]; pos[k * 3 + 2] = Z[k]; } geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere(); },
  };
}

export function mantel(caja, { alto = 8, cuadro = 0.86, alMedida, alPintar, entra = 0.16 } = {}) {
  let M = null, m = null, deuda = 0, casa = 0.012, visto = false; const tex = cuadros(); tex.repeat.set(1 / cuadro, 1 / cuadro); const mat = new MeshStandardMaterial({ map: tex, roughness: 0.96, envMapIntensity: 0.62, side: 2 }); const encima = new Group(); let peso = [];
  const API = { T: null, encima, W: 1, H: alto, pisa(l) { peso = l; M?.pisa(l); API.T?.pinta(); }, arrastra: (...a) => M?.arrastra(...a), despierta: () => M?.despierta(), punto(e) { const r = caja.getBoundingClientRect(); return [((e.clientX - r.left) / r.width - 0.5) * API.W, (0.5 - (e.clientY - r.top) / r.height) * alto]; } };
  const T = escenario(caja, {
    campo: 20, camara: [0, 0, alto / 2 / Math.tan((10 * Math.PI) / 180)], mira: [0, 0, 0], tono: 'neutro', exposicion: 1,
    luz: { base: '#a9a69d', paneles: [[-8, 6, 5, 7, 8, 4.4], [8, -2, 6, 4, 9, 1.4, '#fff0d8'], [0, 0, 9.8, 7, 6, 1.9], [2, 9, 2, 10, 4, 2.6]] }, sol: { pos: [-7.5, 6.5, 8.5], fuerza: 2.5, color: '#fff3df', alcance: 8.5, radio: 5, mapa: 2048 },
    alMedida: (w, h, E) => { const W = (alto * w) / h; if (Math.abs(W - API.W) > 0.05 || !M) { API.W = W; if (m) { m.geometry.dispose(); E.escena.remove(m); } M = tela(W + 1.6, alto + 1.6, limita(Math.sqrt((W * alto) / 6200), 0.105, 0.2)); m = new Mesh(M.geo, mat); m.receiveShadow = m.castShadow = true; E.escena.add(m); if (!visto && !quieto && entra) M.arruga(entra); M.pisa(peso); M.vuelca(); alMedida?.(API, W); } },
    alPintar: (dt, t, E) => { visto = true; alPintar?.(dt, t, API, E); if (M.vivo && !quieto) { deuda = Math.min(0.034, deuda + dt); while (deuda >= 1 / 60) { M.paso(casa); deuda -= 1 / 60; } M.vuelca(); } },
  });
  if (!T) return null; API.T = T; T.escena.add(encima);
  // la mano: con el ratón basta con pasar por encima; pulsando, se agarra
  if (!quieto) { let a = null, cogido = false; const zona = caja.closest('section') || caja; zona.addEventListener('pointerdown', (e) => { if (e.target.closest('a,button,input,label')) return; cogido = true; a = API.punto(e); }); addEventListener('pointerup', () => { cogido = false; }); addEventListener('pointercancel', () => { cogido = false; a = null; }); zona.addEventListener('pointermove', (e) => { const p = API.punto(e); if (a) { const dx = limita(p[0] - a[0], -0.6, 0.6), dy = limita(p[1] - a[1], -0.6, 0.6), f = cogido ? 0.95 : 0.24; M.arrastra(p[0], p[1], dx * f, dy * f, cogido ? 1.5 : 0.95, cogido ? 0.3 : 0.1); } a = p; }, { passive: true }); zona.addEventListener('pointerleave', () => { a = null; }); }
  return API;
}

// ---- lo que se pone encima
const loza = () => new MeshPhysicalMaterial({ color: '#fffdf8', roughness: 0.3, clearcoat: 0.5, clearcoatRoughness: 0.15, envMapIntensity: 1.05, emissive: '#fff8ea', emissiveIntensity: 0.1 });
export function plato(r, filo = true) { const g = new Group(), p = [[0, 0.03], [0.62, 0.03], [0.66, 0.045], [0.7, 0.085], [0.74, 0.105], [0.97, 0.135], [0.99, 0.15], [1, 0.14], [0.98, 0.11], [0.7, 0.02], [0.6, 0], [0, 0]].map(([x, y]) => new Vector2(x * r, y * Math.min(r, 1.6))); const m = new Mesh(new LatheGeometry(p, 160), loza()); m.rotation.x = Math.PI / 2; m.castShadow = m.receiveShadow = true; g.add(m); if (filo) { const z = Math.min(r, 1.6); const a = new Mesh(new RingGeometry(r * 0.945, r * 0.962, 160), new MeshStandardMaterial({ color: VERDE, roughness: 0.35 })); a.position.z = z * 0.1335 + 0.004; g.add(a); } return g; }
const metal = () => new MeshStandardMaterial({ color: '#cfd2d1', metalness: 1, roughness: 0.2, envMapIntensity: 1.5 }); const saca = (s, h) => { const m = new Mesh(new ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.018, bevelSegments: 3, curveSegments: 14 }), metal()); m.castShadow = true; m.position.z = 0.02; return m; };
export function cuchillo() { const s = new Shape(); s.moveTo(-0.055, -1); s.quadraticCurveTo(0, -1.07, 0.055, -1); s.lineTo(0.043, -0.05); s.quadraticCurveTo(0.05, 0.01, 0.06, 0.08); s.lineTo(0.062, 0.7); s.quadraticCurveTo(0.05, 0.98, -0.015, 1.06); s.quadraticCurveTo(-0.1, 0.74, -0.084, 0.12); s.quadraticCurveTo(-0.07, 0.02, -0.043, -0.05); s.closePath(); return saca(s, 0.02); }
export function tenedor() { const s = new Shape(); s.moveTo(-0.05, -1); s.quadraticCurveTo(0, -1.06, 0.05, -1); s.lineTo(0.024, 0.26); s.quadraticCurveTo(0.03, 0.36, 0.115, 0.44); s.lineTo(0.12, 1); s.lineTo(0.082, 1.02); s.lineTo(0.074, 0.58); s.lineTo(0.05, 0.58); s.lineTo(0.044, 1.03); s.lineTo(0.014, 1.03); s.lineTo(0.012, 0.58); s.lineTo(-0.012, 0.58); s.lineTo(-0.014, 1.03); s.lineTo(-0.044, 1.03); s.lineTo(-0.05, 0.58); s.lineTo(-0.074, 0.58); s.lineTo(-0.082, 1.02); s.lineTo(-0.12, 1); s.lineTo(-0.115, 0.44); s.quadraticCurveTo(-0.03, 0.36, -0.024, 0.26); s.closePath(); return saca(s, 0.02); }
// el vino visto desde arriba: hondo en el centro, rubí en el borde (donde hay poco) y el reflejo de una ventana
let superficie = null; function vinoTinto() { if (superficie) return superficie; const N = 256, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), h = N / 2;
  const f = x.createRadialGradient(h * 0.94, h * 1.06, 0, h, h, h); f.addColorStop(0, '#25040b'); f.addColorStop(0.55, '#430814'); f.addColorStop(0.84, '#6d1022'); f.addColorStop(0.95, '#a52c3f'); f.addColorStop(1, '#c9606a'); x.fillStyle = f; x.beginPath(); x.arc(h, h, h, 0, 7); x.fill();
  x.save(); x.translate(h, h); x.rotate(-0.62); x.fillStyle = '#ffe9df'; for (const [a, b, k] of [[-0.36, -0.03, 0.5], [0.03, 0.36, 0.38]]) { x.globalAlpha = k; x.beginPath(); x.arc(0, 0, h * 0.8, a - Math.PI / 2, b - Math.PI / 2); x.arc(0, 0, h * 0.55, b - Math.PI / 2, a - Math.PI / 2, true); x.closePath(); x.fill(); }
  x.globalAlpha = 0.16; x.lineWidth = h * 0.05; x.strokeStyle = '#ffb8b0'; x.beginPath(); x.arc(0, 0, h * 0.8, 1.0, 2.3); x.stroke(); x.restore(); superficie = new CanvasTexture(c); superficie.colorSpace = SRGBColorSpace; superficie.anisotropy = 8; return superficie; }
export function copa(r = 0.27) { const g = new Group(); const v = new Mesh(new LatheGeometry([[0, 0.02], [0.95, 0.02], [1, 0.05], [0.4, 0.1], [0.16, 0.5], [0.16, 1.1], [0.7, 1.45], [1.02, 2.1], [0.94, 2.9], [0.9, 2.9], [0.97, 2.1]].map(([x, y]) => new Vector2(x * r, y * r * 0.6)), 60), new MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.03, transparent: true, opacity: 0.32, envMapIntensity: 2.2, side: 2, depthWrite: false })); v.rotation.x = Math.PI / 2; v.castShadow = true; const vino = new Mesh(new CylinderGeometry(r * 0.96, r * 0.6, r * 0.3, 48), new MeshPhysicalMaterial({ color: '#5a0a1a', roughness: 0.16, envMapIntensity: 0.4 })); vino.rotation.x = Math.PI / 2; vino.position.z = r * 1.12; const cara = new Mesh(new CircleGeometry(r * 0.955, 60), new MeshBasicMaterial({ map: vinoTinto(), toneMapped: false })); cara.position.z = r * 1.275; const b = new Mesh(new RingGeometry(r * 0.9, r * 0.955, 60), new MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.8 })); b.position.z = r * 1.75; g.add(vino, cara, v, b); return g; }
// una foto de plato visto desde arriba, recortada; debajo, un disco que solo sirve para dar sombra
const carga = new TextureLoader();
export function racion(url, d, alCargar) { const g = new Group(); const t = carga.load(url, () => alCargar?.()); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; const m = new Mesh(new PlaneGeometry(d, d), new MeshBasicMaterial({ map: t, transparent: true, toneMapped: false })); m.position.z = 0.2; const s = new Mesh(new CylinderGeometry(d * 0.47, d * 0.36, 0.16, 64), new MeshBasicMaterial({ colorWrite: false, depthWrite: false })); s.rotation.x = Math.PI / 2; s.position.z = 0.09; s.castShadow = true; g.add(s, m); g.userData.foto = m; return g; }
