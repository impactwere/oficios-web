// Las cuatro viviendas de ejemplo, en metros. x crece hacia el este y z hacia el sur. De aquí salen el plano (SVG) y la maqueta (3D).
// huecos: [x, z, ancho, tipo] sobre un muro · p puerta, v ventana, b balconera
export const PISOS = [
  { id: 'atico', serv: 'atico', corto: 'Ático', cartel: 'Se vende ático con terraza', calle: 'calle del Olmo', precio: '189.000 €', m2: 74, dice: '2 dormitorios, un baño y 22 m² de terraza al sur', letra: 'D', hora: 17,
    salas: [['Dormitorio', 0, 0, 3.7, 3.4, 'cama'], ['Baño', 3.7, 0, 2.3, 3.4, 'bano'], ['Dormitorio pequeño', 6, 0, 4, 3.4, 'cama'], ['Salón', 0, 3.4, 7, 4, 'salon'], ['Cocina', 7, 3.4, 3, 4, 'cocina'], ['Terraza', 0, 7.4, 7, 3.15, 'terraza']],
    huecos: [[1.8, 0, 1.4, 'v'], [8, 0, 1.4, 'v'], [4.85, 0, .7, 'v'], [2.9, 3.4, .85, 'p'], [4.85, 3.4, .8, 'p'], [6.5, 3.4, .8, 'p'], [7, 5.4, 1.6, 'p'], [0, 5.4, 2, 'v'], [3.5, 7.4, 3.2, 'b'], [8.6, 7.4, 1.5, 'v'], [10, 5.6, 1, 'p'], [10, 1.6, 1.2, 'v']] },
  { id: 'rio', serv: 'rio', corto: 'Piso', cartel: 'Se vende piso de tres dormitorios', calle: 'calle del Río', precio: '164.000 €', m2: 96, dice: '3 dormitorios, dos baños y salón al sur', letra: 'E', hora: 12,
    salas: [['Dormitorio', 0, 0, 3.6, 3.6, 'cama'], ['Dormitorio', 3.6, 0, 3.4, 3.6, 'cama'], ['Baño', 7, 0, 2.2, 3.6, 'bano'], ['Dormitorio', 9.2, 0, 2.8, 3.6, 'cama'], ['Pasillo', 0, 3.6, 12, 1.1, ''], ['Salón', 0, 4.7, 6, 3.3, 'salon'], ['Cocina', 6, 4.7, 3.4, 3.3, 'cocina'], ['Baño', 9.4, 4.7, 2.6, 3.3, 'bano']],
    huecos: [[1.8, 0, 1.4, 'v'], [5.3, 0, 1.4, 'v'], [10.6, 0, 1.3, 'v'], [8.1, 0, .7, 'v'], [2.8, 3.6, .8, 'p'], [6.2, 3.6, .8, 'p'], [8.1, 3.6, .8, 'p'], [10, 3.6, .8, 'p'], [3, 4.7, 1.5, 'p'], [7.6, 4.7, .85, 'p'], [10.6, 4.7, .8, 'p'], [12, 4.15, .9, 'p'], [3, 8, 2.6, 'b'], [7.7, 8, 1.4, 'v'], [10.8, 8, .7, 'v'], [0, 6.4, 1.6, 'v']] },
  { id: 'molino', serv: 'molino', corto: 'Casa', cartel: 'Se vende casa con patio', calle: 'calle del Molino', precio: '236.000 €', m2: 142, dice: '4 dormitorios alrededor de un patio, en una sola planta', letra: 'E', hora: 13,
    salas: [['Dormitorio', 0, 0, 4.2, 4, 'cama'], ['Dormitorio', 4.2, 0, 4.2, 4, 'cama'], ['Dormitorio', 8.4, 0, 4.6, 4, 'cama'], ['Pasillo', 0, 4, 13, 1.2, ''], ['Cocina', 0, 5.2, 4.4, 3.4, 'cocina'], ['Patio', 4.4, 5.2, 4, 3.4, 'patio'], ['Dormitorio', 8.4, 5.2, 4.6, 3.4, 'cama'], ['Salón', 0, 8.6, 8.4, 3.4, 'salon'], ['Baño', 8.4, 8.6, 2.4, 3.4, 'bano'], ['Entrada', 10.8, 8.6, 2.2, 3.4, '']],
    huecos: [[2.1, 0, 1.5, 'v'], [6.3, 0, 1.5, 'v'], [10.7, 0, 1.5, 'v'], [3.2, 4, .85, 'p'], [6.3, 4, .85, 'p'], [9.6, 4, .85, 'p'], [2.2, 5.2, .9, 'p'], [6.4, 5.2, 2.4, 'b'], [9.6, 5.2, .85, 'p'], [4.4, 6.9, 1.4, 'v'], [2.4, 8.6, 1.4, 'p'], [6.4, 8.6, 2.6, 'b'], [13, 7, 1.5, 'v'], [3.2, 12, 2.2, 'v'], [6.8, 12, 1.4, 'v'], [0, 10.3, 1.4, 'v'], [8.4, 10.6, .8, 'p'], [10.8, 10.6, .8, 'p'], [12, 8.6, .85, 'p'], [11.9, 12, 1, 'p'], [0, 6.9, 1.3, 'v']] },
  { id: 'estudio', serv: 'estudio', corto: 'Estudio', cartel: 'Se alquila estudio luminoso', calle: 'calle del Teatro', precio: '480 €/mes', m2: 38, dice: 'Una habitación, cocina aparte y amueblado', letra: 'D', hora: 9,
    salas: [['Baño', 0, 0, 2.6, 2.3, 'bano'], ['Cocina', 0, 2.3, 2.6, 2.7, 'cocina'], ['Habitación', 2.6, 0, 5, 5, 'estudio']],
    huecos: [[1.3, 2.3, .75, 'p'], [2.6, 3.9, .9, 'p'], [7.6, 1.5, 1.5, 'v'], [7.6, 3.6, 1.5, 'v'], [5.2, 5, 1.6, 'v'], [0, 4, .9, 'p'], [0, 1.1, .6, 'v']] },
];
const FUERA = new Set(['Terraza', 'Patio']);
const cerca = (a, b) => Math.abs(a - b) < 1e-3;
// los muros salen de los bordes de las salas: un tramo es de fachada si solo tiene interior a un lado
export function muros(p) {
  const lineas = new Map(); const mete = (eje, c, a, b, s, lado) => { const k = `${eje}:${c.toFixed(2)}`; if (!lineas.has(k)) lineas.set(k, { eje, c, t: [] }); lineas.get(k).t.push([a, b, s, lado]); };
  for (const s of p.salas) { const [, x, z, w, d] = s; mete('x', z, x, x + w, s, 1); mete('x', z + d, x, x + w, s, -1); mete('z', x, z, z + d, s, 1); mete('z', x + w, z, z + d, s, -1); }
  const out = [];
  for (const { eje, c, t } of lineas.values()) {
    const q = [...new Set(t.flatMap(([a, b]) => [a, b]).map((v) => +v.toFixed(3)))].sort((a, b) => a - b); let ult = null;
    for (let i = 0; i < q.length - 1; i++) {
      const m = (q[i] + q[i + 1]) / 2; const l = t.filter(([a, b]) => m > a && m < b); if (!l.length) { ult = null; continue; }
      const mas = l.find((e) => e[3] === 1)?.[2], men = l.find((e) => e[3] === -1)?.[2]; const din = (s) => s && !FUERA.has(s[0]);
      if (!din(mas) && !din(men) && mas && men) { ult = null; continue; }
      const tipo = !din(mas) && !din(men) ? 'pretil' : din(mas) && din(men) ? 'tabique' : 'fachada'; const sale = tipo === 'fachada' ? (din(mas) ? -1 : 1) : 0; // hacia qué lado queda la calle
      if (ult && ult.tipo === tipo && ult.sale === sale) ult.b = q[i + 1]; else { ult = { eje, c, a: q[i], b: q[i + 1], tipo, sale, h: [], }; out.push(ult); }
    }
  }
  for (const [x, z, w, tipo] of p.huecos) { const m = out.find((o) => (o.eje === 'x' ? cerca(o.c, z) && x > o.a && x < o.b : cerca(o.c, x) && z > o.a && z < o.b)); if (!m) throw new Error(`${p.id}: hueco sin muro en ${x},${z}`); const k = m.eje === 'x' ? x : z; m.h.push({ a: k - w / 2, b: k + w / 2, tipo }); }
  for (const m of out) m.h.sort((a, b) => a.a - b.a);
  return out;
}
// el sol de un 15 de mayo en Guadalajara (40,6° norte): de dónde viene a cada hora de reloj
export function sol(hora) {
  const r = Math.PI / 180, fi = 40.6 * r, de = 18.8 * r, H = (hora - 14.2) * 15 * r;
  const alto = Math.asin(Math.sin(fi) * Math.sin(de) + Math.cos(fi) * Math.cos(de) * Math.cos(H));
  const x = -Math.cos(de) * Math.sin(H), z = -(Math.cos(fi) * Math.sin(de) - Math.sin(fi) * Math.cos(de) * Math.cos(H)); // este y sur
  return { x, y: Math.sin(alto), z, alto };
}
// en qué salas entra el sol por una ventana a esa hora
export function conSol(p, ms, hora) {
  const s = sol(hora); if (s.alto < 0.05) return []; const si = new Set();
  for (const m of ms) if (m.tipo === 'fachada') for (const h of m.h) { if (h.tipo === 'p') continue; const cara = (m.eje === 'x' ? s.z : s.x) * m.sale; if (cara < 0.28) continue;
    const k = (h.a + h.b) / 2, x = m.eje === 'x' ? k : m.c - m.sale * .1, z = m.eje === 'x' ? m.c - m.sale * .1 : k; const sala = p.salas.find(([, a, b, w, d]) => x > a && x < a + w && z > b && z < b + d); if (sala && !FUERA.has(sala[0]) && sala[0] !== 'Pasillo') si.add(sala); }
  return [...si];
}
