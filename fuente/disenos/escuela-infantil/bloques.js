// El juego de bloques: 22 piezas de madera pintada y las seis cosas que se montan con ellas.
import { CanvasTexture, ExtrudeGeometry, Group, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, PlaneGeometry, RepeatWrapping, Shape, SRGBColorSpace } from 'three';

const PINTURA = { tomate: '#e23d24', sol: '#ffae00', cielo: '#2a8fca', hoja: '#26894b', crema: '#fff3dc', madera: '#dba86c' };
// forma, color, letra
export const JUEGO = {
  A1: ['arco', 'tomate'], A2: ['arco', 'cielo'], P1: ['tabla', 'madera'], P2: ['tabla', 'madera'], P3: ['tabla', 'hoja'], C1: ['pilar', 'sol'], C2: ['pilar', 'sol'], C3: ['pilar', 'madera'], C4: ['pilar', 'madera'],
  Q1: ['cubo', 'tomate', 'a'], Q2: ['cubo', 'cielo', 'b'], Q3: ['cubo', 'hoja', 'c'], Q4: ['cubo', 'sol', 'ñ'], T1: ['tejado', 'cielo'], T2: ['pico', 'hoja'], T3: ['pico', 'tomate'], H1: ['media', 'cielo'], H2: ['media', 'hoja'],
  R1: ['disco', 'crema'], R2: ['disco', 'tomate'], R3: ['disco', 'crema'], R4: ['disco', 'sol'],
};
// pieza: [x, y, giro en grados, z]
export const MONTAJES = [
  { A1: [0, 0.75], C1: [-2.6, 0.75], C2: [2.6, 0.75], P1: [-1.5, 1.75], P2: [1.5, 1.75], A2: [0, 2.75], Q1: [-2.3, 2.5], Q3: [2.3, 2.5], T2: [-2.3, 3.375], T3: [2.3, 3.375], P3: [0, 3.75], T1: [0, 4.75], R1: [0, 2.45], R2: [0, 4.55, 0, 0.75], C3: [-3.75, 0.75, 0, -0.6], H1: [-3.75, 1.875, 0, -0.6], C4: [3.75, 0.75, 0, -0.6], H2: [3.75, 1.875, 0, -0.6], Q2: [-1.5, 0.5, 6, 1.25], Q4: [1.75, 0.5, 0, 1.25], R3: [2.95, 0.45, 0, 1.4], R4: [0.05, 0.45, 0, 0.2] },
  { A1: [-1.55, 0.75], A2: [1.55, 0.75], P1: [-1.62, 2.65], P2: [1.62, 2.65], R1: [-2.6, 1.95], R2: [-0.7, 1.95], R3: [0.7, 1.95], R4: [2.6, 1.95], C1: [-2.35, 3.275, 90], T2: [-2.65, 4.025, 180], C2: [-0.95, 3.65], H1: [-0.95, 4.775], Q1: [0.62, 3.4], Q2: [1.64, 3.4], Q3: [2.66, 3.4], Q4: [1.64, 4.4, -5], C3: [-3.75, 0.75], H2: [-3.75, 1.875], C4: [3.75, 0.75], T3: [3.75, 1.875], T1: [0, 0.75, 0, -1.5], P3: [0.2, 0.25, 0, 1.4] },
  { A1: [-1.95, 0.75], P1: [-1.95, 1.75], C1: [-0.85, 2.75], Q4: [-0.85, 4.0], C2: [-0.5, 4.875, 90], T2: [-0.95, 5.625], T3: [-3.72, 1.7, 90], A2: [2.05, 0.75], P2: [2.05, 1.75], Q3: [3.05, 2.5], H1: [3.05, 3.375], H2: [0.75, 2.375], R1: [-0.4, 4.9, 0, 0.62], R2: [-2.9, 1.75, 0, 0.62], R3: [-1.95, 1.75, 0, 0.62], R4: [-1.0, 1.75, 0, 0.62], T1: [0.2, 0.75, 0, -1.6], C3: [-3.9, 0.75, 0, -1.5], C4: [3.95, 0.75, 0, -1.5], Q1: [0.05, 0.5, 8, 1.2], Q2: [1.35, 0.5, -4, 1.3], P3: [0.2, 1.75, 0, -1.6] },
  { C1: [-2.5, 0.75], C2: [2.5, 0.75], A2: [0, 0.75], P1: [-1.5, 1.75], P2: [1.5, 1.75], A1: [-0.9, 2.75, 180], R1: [-1.35, 3.42], R2: [-0.45, 3.42], R4: [-0.9, 4.2], H1: [1.45, 2.375, 180], R3: [1.45, 3.2], C3: [2.5, 2.75], T3: [2.5, 3.875], Q1: [-3.62, 0.5], Q2: [-3.62, 1.5], H2: [-3.62, 2.375], Q3: [3.62, 0.5], Q4: [3.62, 1.5], T2: [3.62, 2.375], T1: [0.2, 5.7], C4: [2.2, 0.375, 90, 1.5], P3: [-0.6, 0.25, 0, 1.5] },
  { A1: [-3.05, 1.5, 90], Q1: [-1.75, 0.5], Q2: [0.3, 0.5], Q3: [2.9, 0.5], P1: [-0.8, 1.25], P2: [2.2, 1.25], C1: [-1.5, 1.875, 90], R1: [-1.45, 2.7], P3: [1.6, 1.75], H1: [0.9, 2.375], H2: [2.42, 2.375], Q4: [-3.3, 0.5, 9, 1.4], T2: [-0.9, 4.5, 8], R2: [0.15, 5.0], T3: [1.2, 4.35, -8], R3: [2.2, 5.05], R4: [2.95, 0.45, 0, 1.4], A2: [2.2, 0.75, 0, -1.6], T1: [2.2, 2.25, 0, -1.6], C2: [-0.6, 0.375, 90, -1.6], C3: [0.95, 0.375, 90, -1.6], C4: [0.1, 1.125, 90, -1.6] },
  { P1: [-1.6, 1.15], P2: [1.4, 1.15], R1: [-2.35, 0.45], R3: [1.95, 0.45], A1: [-0.85, 2.15], R2: [-1.3, 1.85], R4: [-0.4, 1.85], C1: [1.5, 1.775, 90], H1: [-2.72, 1.775], P3: [-0.85, 3.15], Q1: [-1.75, 3.9], Q3: [-0.65, 3.9, 3], T2: [0.25, 3.775], A2: [2.4, 0.75, 0, -1.7], T1: [2.4, 2.25, 0, -1.7], C2: [3.3, 2.9, 0, -1.9], C3: [-3.8, 0.75, 0, -1], H2: [-3.8, 1.875, 0, -1], C4: [3.95, 0.75, 0, 0.2], T3: [3.95, 1.875, 0, 0.2], Q2: [0.2, 0.5, 0, -1.7], Q4: [3.0, 0.5, -7, 1.4] },
];

const contorno = {
  arco: () => { const s = new Shape(); s.moveTo(-1.5, -0.75); s.lineTo(-0.9, -0.75); s.absarc(0, -0.75, 0.9, Math.PI, 0, true); s.lineTo(1.5, -0.75); s.lineTo(1.5, 0.75); s.lineTo(-1.5, 0.75); s.closePath(); return s; },
  tabla: () => rect(3, 0.5), pilar: () => rect(0.75, 1.5), cubo: () => rect(1, 1),
  tejado: () => tri(3, 1.5), pico: () => tri(1.5, 0.75),
  media: () => { const s = new Shape(); s.moveTo(-0.75, -0.375); s.lineTo(0.75, -0.375); s.absarc(0, -0.375, 0.75, 0, Math.PI, false); s.closePath(); return s; },
  disco: () => { const s = new Shape(); s.absarc(0, 0, 0.45, 0, Math.PI * 2, false); return s; }, sol: () => { const s = new Shape(); s.absarc(0, 0, 0.85, 0, Math.PI * 2, false); return s; },
};
function rect(w, h) { const s = new Shape(); s.moveTo(-w / 2, -h / 2); s.lineTo(w / 2, -h / 2); s.lineTo(w / 2, h / 2); s.lineTo(-w / 2, h / 2); s.closePath(); return s; }
function tri(w, h) { const s = new Shape(); s.moveTo(-w / 2, -h / 2); s.lineTo(w / 2, -h / 2); s.lineTo(0, h / 2); s.closePath(); return s; }

// Los puntos del contorno, para la física (convexos; el arco se compone de tres piezas)
export const PUNTOS = { tejado: [[-1.5, -0.75], [1.5, -0.75], [0, 0.75]], pico: [[-0.75, -0.375], [0.75, -0.375], [0, 0.375]], media: [[-0.75, -0.375], [0.75, -0.375], ...Array.from({ length: 9 }, (_, i) => { const a = ((i + 1) / 10) * Math.PI; return [Math.cos(a) * 0.75, -0.375 + Math.sin(a) * 0.75]; })] };
export const CAJAS = { tabla: [3, 0.5], pilar: [0.75, 1.5], cubo: [1, 1] };

const FONDO = 0.95, BISEL = 0.05;
function veta() { const c = document.createElement('canvas'); c.width = 512; c.height = 512; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 512, 512); let s = 7; const az = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 150; i++) { const y = az() * 512, g = 4 + az() * 10, f = az() * 6; x.strokeStyle = `rgba(110,70,30,${0.03 + az() * 0.09})`; x.lineWidth = 0.6 + az() * 2.2; x.beginPath(); for (let k = 0; k <= 512; k += 16) x.lineTo(k, y + Math.sin(k / 82 + f) * g * 0.5 + Math.sin(k / 41 + f) * g * 0.12); x.stroke(); } const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(0.3, 0.3); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t; }
function rotulo(letra) { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#fff8ea'; x.font = '800 210px "Shantell Sans", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; const m = x.measureText(letra); x.fillText(letra, 128, 128 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t; }

export function fabrica() {
  const v = veta(), geos = {}, mats = {}; const G = (f) => (geos[f] ||= new ExtrudeGeometry(contorno[f](), { depth: FONDO - BISEL * 2, bevelEnabled: true, bevelSize: BISEL, bevelOffset: -BISEL, bevelThickness: BISEL, bevelSegments: 5, curveSegments: 40 }).translate(0, 0, -FONDO / 2 + BISEL));
  const M = (c) => (mats[c] ||= new MeshPhysicalMaterial({ color: PINTURA[c], map: v, roughness: 0.52, clearcoat: 0.25, clearcoatRoughness: 0.45, envMapIntensity: 0.85 })); const piezas = {};
  for (const [id, [forma, color, letra]] of Object.entries(JUEGO)) { const g = new Group(); const m = new Mesh(G(forma), M(color)); m.castShadow = m.receiveShadow = true; m.userData.id = id; g.add(m); if (letra) { const p = new Mesh(new PlaneGeometry(0.8, 0.8), new MeshBasicMaterial({ map: rotulo(letra), transparent: true, toneMapped: false })); p.position.z = FONDO / 2 + 0.004; g.add(p); } piezas[id] = { g, m, forma }; }
  const sol = new Mesh(G('sol'), new MeshPhysicalMaterial({ color: '#ffb400', emissive: '#ff9d00', emissiveIntensity: 0.35, roughness: 0.5, map: v })); sol.scale.z = 0.4; sol.castShadow = true;
  return { piezas, sol };
}
