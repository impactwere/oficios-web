// Una barra olímpica y sus discos, a escala: 1 unidad = 22,5 cm (el radio de un disco grande). La barra va a lo largo de x.
import { CanvasTexture, CylinderGeometry, Group, LatheGeometry, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, RingGeometry, SRGBColorSpace, TorusGeometry, Vector2 } from 'three';

export const DISCOS = { 25: ['#d4231c', 1, 0.3], 20: ['#1763bd', 1, 0.26], 15: ['#f2b705', 1, 0.21], 10: ['#17824a', 1, 0.17], 5: ['#e9e7e0', 0.52, 0.13] };
export const TOPE = 2.91; // donde apoya el primer disco
const v = (a) => a.map(([x, y]) => new Vector2(x, y));

// El rótulo del disco, escrito en círculo
function rotulo(kg, tinta) {
  const N = 1024, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'); x.translate(N / 2, N / 2); x.fillStyle = tinta; x.textAlign = 'center'; x.textBaseline = 'middle';
  const arco = (t, r, a0, px, sep, dentro) => { x.font = `900 ${px}px "Sofia Sans Extra Condensed", Impact, sans-serif`; const w = [...t].map((q) => x.measureText(q).width + sep), tot = w.reduce((s, q) => s + q, 0); let a = a0 - ((tot / r) / 2) * (dentro ? -1 : 1); [...t].forEach((q, i) => { const d = (w[i] / r / 2) * (dentro ? -1 : 1); a += d; x.save(); x.rotate(a); x.translate(0, dentro ? r : -r); x.fillText(q, 0, 0); x.restore(); a += d; }); };
  const g = kg >= 10; arco('ATALAYA', N * 0.355, 0, g ? 150 : 170, 10, false); arco(`${kg} KG`, N * 0.355, 0, g ? 150 : 170, 8, true); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t;
}

const memo = {}; const cubo = new MeshStandardMaterial({ color: '#a9aeb1', metalness: 0.45, roughness: 0.42 }); const acero = new MeshStandardMaterial({ color: '#c3c7ca', metalness: 1, roughness: 0.24, envMapIntensity: 1.3 }), cromo = new MeshStandardMaterial({ color: '#e4e7e8', metalness: 1, roughness: 0.12, envMapIntensity: 1.4 });
export function disco(kg) {
  const [color, r, w] = DISCOS[kg]; const m = (memo[kg] ||= (() => { const h = w / 2; const perfil = v([[0.115, -h * 0.72], [0.115, -h * 0.8], [0.34 * r + 0.02, -h * 0.8], [0.36 * r + 0.02, -h * 0.5], [0.8 * r, -h * 0.5], [0.83 * r, -h * 0.92], [0.86 * r, -h], [0.965 * r, -h], [0.99 * r, -h * 0.86], [r, -h * 0.66], [r, h * 0.66], [0.99 * r, h * 0.86], [0.965 * r, h], [0.86 * r, h], [0.83 * r, h * 0.92], [0.8 * r, h * 0.5], [0.36 * r + 0.02, h * 0.5], [0.34 * r + 0.02, h * 0.8], [0.115, h * 0.8], [0.115, h * 0.72]]);
    const g = new LatheGeometry(perfil, 128); g.rotateZ(-Math.PI / 2); return { g, h, goma: new MeshPhysicalMaterial({ color, roughness: 0.5, clearcoat: 0.3, clearcoatRoughness: 0.35, envMapIntensity: 0.9 }), letra: new MeshStandardMaterial({ map: rotulo(kg, kg === 15 || kg === 5 ? '#17181a' : '#ffffff'), transparent: true, roughness: 0.55, depthWrite: false }), cara: new RingGeometry(0.4 * r, 0.8 * r, 96), aro: new RingGeometry(0.116, 0.3 * r + 0.02, 64) }; })());
  const g = new Group(), cu = new Mesh(m.g, m.goma); cu.castShadow = cu.receiveShadow = true; g.add(cu);
  for (const s of [-1, 1]) { const uv = m.cara; const l = new Mesh(uv, m.letra); l.position.x = s * (m.h * 0.5 + 0.004); l.rotation.y = (s * Math.PI) / 2; l.scale.setScalar(1); g.add(l); const a = new Mesh(m.aro, cubo); a.position.x = s * (m.h * 0.8 + 0.003); a.rotation.y = (s * Math.PI) / 2; g.add(a); }
  g.userData = { kg, w, r }; return g;
}
// El anillo usa las coordenadas de su propio cuadrado: el rótulo se dibuja a la misma escala que el radio 0,8 del disco

export function barra() {
  const g = new Group(), LARGO = TOPE * 2 - 0.1; const eje = new CylinderGeometry(0.063, 0.063, LARGO, 20, 48); eje.rotateZ(Math.PI / 2); const m = new Mesh(eje, acero); m.castShadow = true; g.add(m); const orig = eje.attributes.position.array.slice();
  // moleteado: dos zonas más mates donde se agarra
  const agarre = new MeshStandardMaterial({ color: '#8d9194', metalness: 0.9, roughness: 0.62 }); const zonas = []; for (const x of [-1.5, 1.5]) { const z = new CylinderGeometry(0.0655, 0.0655, 1.9, 20, 16); z.rotateZ(Math.PI / 2); z.translate(x, 0, 0); const q = new Mesh(z, agarre); g.add(q); zonas.push([z, z.attributes.position.array.slice()]); } const mallas = [[eje, orig], ...zonas];
  const lados = [-1, 1].map((s) => { const l = new Group(); const add = (geo, mat, x) => { const q = new Mesh(geo, mat); q.position.x = s * x; q.rotation.z = Math.PI / 2; q.castShadow = true; l.add(q); return q; }; add(new CylinderGeometry(0.17, 0.17, 0.12, 48), cromo, TOPE - 0.06); add(new CylinderGeometry(0.112, 0.112, 1.84, 40), cromo, TOPE + 0.92); add(new CylinderGeometry(0.1, 0.112, 0.03, 40), acero, TOPE + 1.85); const c = new Group(); const t = new Mesh(new TorusGeometry(0.15, 0.045, 14, 40), new MeshPhysicalMaterial({ color: '#17181a', roughness: 0.4, clearcoat: 0.4 })); t.rotation.y = Math.PI / 2; t.scale.z = 2; const p = new Mesh(new CylinderGeometry(0.03, 0.03, 0.26, 16), cromo); p.position.set(0, 0.2, 0.06); p.rotation.x = 0.5; c.add(t, p); l.add(c); g.add(l); return { l, s, tope: c }; });
  // k: cuánto cuelgan las puntas (la barra se dobla con el peso)
  function dobla(k) { for (const [geo, o] of mallas) { const a = geo.attributes.position.array; for (let i = 0; i < a.length; i += 3) { const u = o[i] / TOPE; a[i + 1] = o[i + 1] - k * u * u; } geo.attributes.position.needsUpdate = true; } const inc = Math.atan((2 * k) / TOPE); for (const { l, s } of lados) { l.rotation.z = -s * inc; l.position.set(s * TOPE * (1 - Math.cos(inc)), -k + Math.sin(inc) * TOPE, 0); } }
  return { g, lados, dobla };
}
