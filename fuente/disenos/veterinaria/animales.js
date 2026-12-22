// Perro, gato y conejo de barro. Cada uno devuelve su grupo y las partes que se mueven (cabeza, orejas, cola, ojos).
import { Group, Mesh, MeshPhysicalMaterial, SphereGeometry, CylinderGeometry, TubeGeometry, CatmullRomCurve3, Vector3 } from 'three';
import { barro, bola, rulo } from '../comun/barro.js';

const mate = new MeshPhysicalMaterial({ vertexColors: true, roughness: 0.78, sheen: 0.5, sheenRoughness: 0.6, sheenColor: '#fff3e0', envMapIntensity: 0.75 });
const brilla = (color) => new MeshPhysicalMaterial({ color, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05 });
const liso = (color, r = 0.7) => new MeshPhysicalMaterial({ color, roughness: r });
const malla = (g, m = mate) => { const x = new Mesh(g, m); x.castShadow = x.receiveShadow = true; return x; };
const esfera = (r, m, [x, y, z], e = [1, 1, 1]) => { const s = new Mesh(new SphereGeometry(r, 28, 20), m); s.position.set(x, y, z); s.scale.set(...e); return s; };
const hilo = (pts, r, m) => new Mesh(new TubeGeometry(new CatmullRomCurve3(pts.map((p) => new Vector3(...p))), 20, r, 8), m);
const pivote = (pos, ...hijos) => { const g = new Group(); g.position.set(...pos); g.add(...hijos); return g; };
function ojo(r, pos, iris) {
  const g = pivote(pos, esfera(r, brilla(iris || '#14100e'), [0, 0, 0]), esfera(r * 0.26, liso('#ffffff', 0.3), [r * 0.34, r * 0.4, r * 0.8]));
  if (iris) g.add(esfera(r * 0.62, brilla('#0d0c10'), [0, 0, r * 0.52], [0.5, 1, 1])); return g;
}

export function perro({ blanco = '#f5e8d0', canela = '#b0602b', viejo = false } = {}) {
  const cuerpo = malla(barro([
    bola([0, 1.0, 0.08], [0.5, 0.7, 0.46], blanco), bola([0, 0.55, -0.28], [0.62, 0.55, 0.62], blanco, { k: 0.25 }),
    bola([-0.48, 0.42, -0.02], [0.27, 0.42, 0.45], blanco), bola([0.48, 0.42, -0.02], [0.27, 0.42, 0.45], canela),
    rulo([-0.26, 0.95, 0.34], [-0.28, 0.14, 0.5], 0.18, 0.15, blanco), rulo([0.26, 0.95, 0.34], [0.28, 0.14, 0.5], 0.18, 0.15, blanco),
    bola([-0.28, 0.11, 0.6], [0.18, 0.13, 0.25], blanco, { k: 0.08 }), bola([0.28, 0.11, 0.6], [0.18, 0.13, 0.25], blanco, { k: 0.08 }),
    bola([-0.58, 0.11, 0.4], [0.18, 0.13, 0.28], blanco, { k: 0.08 }), bola([0.58, 0.11, 0.4], [0.18, 0.13, 0.28], blanco, { k: 0.08 }),
    rulo([0, 1.4, 0.08], [0, 1.95, 0.12], 0.36, 0.33, blanco, { k: 0.2 }), bola([0.25, 1.15, -0.5], [0.52, 0.62, 0.45], canela, { pinta: true, borde: 0.03 }),
  ]));
  const caras = [canela, viejo ? '#efe6da' : canela]; const cabezaG = barro([
    bola([0, 0.3, 0.02], [0.53, 0.47, 0.5], blanco), bola([-0.22, 0.12, 0.28], [0.26, 0.23, 0.27], blanco), bola([0.22, 0.12, 0.28], [0.26, 0.23, 0.27], blanco),
    bola([0, 0.13, 0.56], [0.27, 0.2, 0.33], blanco, { k: 0.16 }), bola([0, -0.05, 0.5], [0.18, 0.1, 0.24], blanco, { k: 0.08 }),
    bola([0.27, 0.42, 0.34], [0.23, 0.27, 0.24], caras[1], { pinta: true, borde: 0.03 }), bola([0.2, 0.75, -0.1], [0.5, 0.3, 0.5], caras[0], { pinta: true, borde: 0.03 }),
  ]);
  const boca = liso('#3a2018'); const oreja = (s, c) => { const o = pivote([0.43 * s, 0.6, -0.02], malla(barro([rulo([0, 0, 0], [0.13 * s, -0.42, 0.06], 0.13, 0.17, c), bola([0.16 * s, -0.5, 0.08], [0.11, 0.18, 0.17], c)], { res: 0.04 }))); return o; };
  const ojos = [ojo(0.078, [-0.2, 0.36, 0.475]), ojo(0.078, [0.2, 0.36, 0.475])]; const orejas = [oreja(-1, canela), oreja(1, canela)]; const lengua = esfera(0.1, liso('#e8788a', 0.4), [0, -0.13, 0.68], [0.8, 0.35, 1.2]);
  const cabeza = pivote([0, 2.0, 0.1], malla(cabezaG), esfera(0.1, brilla('#1b1412'), [0, 0.23, 0.86], [1.15, 0.85, 0.8]), hilo([[0, 0.14, 0.885], [0, 0.03, 0.87]], 0.012, boca), hilo([[-0.17, -0.005, 0.71], [-0.09, -0.03, 0.81], [0, 0.03, 0.87], [0.09, -0.03, 0.81], [0.17, -0.005, 0.71]], 0.013, boca), lengua, ...ojos, ...orejas);
  const cola = pivote([0, 0.38, -0.82], malla(barro([rulo([0, 0, 0], [0, 0.42, -0.34], 0.13, 0.11, blanco), rulo([0, 0.42, -0.34], [0, 0.8, -0.3], 0.11, 0.07, canela)], { res: 0.04 })));
  const grupo = new Group(); grupo.add(cuerpo, cabeza, cola); return { grupo, cuerpo, cabeza, cabezaG, orejas, ojos, cola, alto: 2.0 };
}

export function gato({ negro = '#2a2830', claro = '#f4efe6' } = {}) {
  const cuerpo = malla(barro([
    bola([0, 0.82, 0.06], [0.36, 0.56, 0.34], negro), bola([0, 0.42, -0.2], [0.48, 0.42, 0.48], negro, { k: 0.22 }), bola([-0.34, 0.32, 0], [0.2, 0.32, 0.36], negro), bola([0.34, 0.32, 0], [0.2, 0.32, 0.36], negro),
    rulo([-0.13, 0.75, 0.26], [-0.13, 0.1, 0.38], 0.12, 0.1, negro), rulo([0.13, 0.75, 0.26], [0.13, 0.1, 0.38], 0.12, 0.1, negro), bola([-0.13, 0.08, 0.44], [0.12, 0.09, 0.16], claro, { k: 0.05 }), bola([0.13, 0.08, 0.44], [0.12, 0.09, 0.16], claro, { k: 0.05 }),
    rulo([0, 1.15, 0.06], [0, 1.5, 0.08], 0.24, 0.22, negro, { k: 0.16 }), bola([0, 0.98, 0.36], [0.17, 0.3, 0.16], claro, { pinta: true, borde: 0.03 }),
  ], { res: 0.04 }));
  const oreja = (s) => pivote([0.25 * s, 0.48, 0.02], malla(barro([rulo([0, 0, 0], [0.08 * s, 0.32, -0.02], 0.15, 0.03, negro), rulo([0.01 * s, 0.03, 0.1], [0.07 * s, 0.24, 0.06], 0.08, 0.02, '#d98b8f', { pinta: true, borde: 0.03 })], { res: 0.03 })));
  const cabG = malla(barro([bola([0, 0.24, 0.03], [0.44, 0.37, 0.38], negro), bola([-0.13, 0.08, 0.3], [0.15, 0.12, 0.13], claro, { k: 0.07 }), bola([0.13, 0.08, 0.3], [0.15, 0.12, 0.13], claro, { k: 0.07 }), bola([0, 0.0, 0.29], [0.11, 0.08, 0.1], claro, { k: 0.05 })], { res: 0.036 }));
  const bigote = liso('#ffffff', 0.5); const bigotes = []; for (const s of [-1, 1]) for (const a of [-0.16, 0, 0.16]) { const b = new Mesh(new CylinderGeometry(0.005, 0.003, 0.42, 5), bigote); b.position.set(0.4 * s, 0.09 + a * 0.35, 0.36); b.rotation.z = Math.PI / 2 + a * s; b.rotation.y = -0.35 * s; bigotes.push(b); }
  const ojos = [ojo(0.092, [-0.17, 0.28, 0.335], '#cfe04c'), ojo(0.092, [0.17, 0.28, 0.335], '#cfe04c')]; const orejas = [oreja(-1), oreja(1)];
  const cabeza = pivote([0, 1.45, 0.08], cabG, esfera(0.042, liso('#e0868d', 0.35), [0, 0.155, 0.43], [1.2, 0.8, 0.8]), hilo([[-0.1, 0.05, 0.415], [-0.04, 0.045, 0.435], [0, 0.09, 0.44], [0.04, 0.045, 0.435], [0.1, 0.05, 0.415]], 0.008, liso('#5b3a3a')), ...ojos, ...orejas, ...bigotes);
  const punta = pivote([0.62, 0.13, 0.12], malla(barro([rulo([0, 0, 0], [0.02, 0.02, 0.3], 0.095, 0.09, negro), rulo([0.02, 0.02, 0.3], [-0.12, 0.08, 0.52], 0.09, 0.07, claro)], { res: 0.036 }))); const cola = pivote([0, 0.13, -0.52], malla(barro([rulo([0, 0, 0], [0.38, 0, 0.08], 0.11, 0.1, negro), rulo([0.38, 0, 0.08], [0.62, 0, 0.64], 0.1, 0.095, negro)], { res: 0.036 })));
  const grupo = new Group(); grupo.add(cuerpo, cabeza, cola, punta); return { grupo, cuerpo, cabeza, orejas, ojos, cola: punta, alto: 1.45 };
}

export function conejo({ pelo = '#c9a98a', claro = '#fbf4ea' } = {}) {
  const cuerpo = malla(barro([
    bola([0, 0.46, -0.28], [0.46, 0.46, 0.6], pelo), bola([0, 0.46, 0.2], [0.33, 0.36, 0.34], pelo, { k: 0.2 }), bola([-0.33, 0.3, -0.2], [0.2, 0.3, 0.38], pelo), bola([0.33, 0.3, -0.2], [0.2, 0.3, 0.38], pelo),
    bola([-0.34, 0.07, 0.08], [0.12, 0.08, 0.3], claro, { k: 0.06 }), bola([0.34, 0.07, 0.08], [0.12, 0.08, 0.3], claro, { k: 0.06 }), bola([-0.13, 0.08, 0.5], [0.1, 0.09, 0.17], claro, { k: 0.06 }), bola([0.13, 0.08, 0.5], [0.1, 0.09, 0.17], claro, { k: 0.06 }), bola([0, 0.3, 0.46], [0.22, 0.28, 0.16], claro, { pinta: true, borde: 0.04 }), bola([0, 0.45, -0.9], [0.18, 0.18, 0.16], claro, { k: 0.04 }),
  ], { res: 0.04 }));
  const oreja = (s) => pivote([0.13 * s, 0.38, -0.08], malla(barro([rulo([0, 0, 0], [0.07 * s, 0.62, -0.1], 0.085, 0.1, pelo), bola([0.08 * s, 0.72, -0.12], [0.08, 0.14, 0.07], pelo, { k: 0.08 }), rulo([0.02 * s, 0.12, 0.09], [0.07 * s, 0.66, 0.0], 0.05, 0.06, '#eab0ac', { pinta: true, borde: 0.03 })], { res: 0.032 })));
  const nariz = esfera(0.035, liso('#d9808a', 0.4), [0, 0.13, 0.41], [1.3, 0.8, 0.7]); const ojos = [ojo(0.066, [-0.235, 0.2, 0.2]), ojo(0.066, [0.235, 0.2, 0.2])]; const orejas = [oreja(-1), oreja(1)];
  const cabeza = pivote([0, 0.78, 0.38], malla(barro([bola([0, 0.16, 0], [0.31, 0.3, 0.35], pelo), bola([-0.1, 0.06, 0.27], [0.12, 0.11, 0.12], claro, { k: 0.06 }), bola([0.1, 0.06, 0.27], [0.12, 0.11, 0.12], claro, { k: 0.06 }), bola([0, 0.3, 0.34], [0.07, 0.3, 0.2], claro, { pinta: true, borde: 0.03 })], { res: 0.034 })), nariz, ...ojos, ...orejas);
  const grupo = new Group(); grupo.add(cuerpo, cabeza); return { grupo, cuerpo, cabeza, orejas, ojos, nariz, alto: 0.78 };
}
