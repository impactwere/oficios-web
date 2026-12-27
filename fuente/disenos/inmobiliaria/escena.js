// La maqueta: la casa elegida, sin techo, con el sol de la hora que marques. Se gira arrastrando.
import { Group, Mesh, MeshStandardMaterial, BoxGeometry, CylinderGeometry, SphereGeometry, IcosahedronGeometry, HemisphereLight, Vector3, Color } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { escenario } from '../comun/tres.js';
import { $, $$, limita, mezcla, quieto, suave } from '../comun/pieza.js';
import { PISOS, muros, sol, conSol } from './pisos.js';

const ALTO = 2.5, caja = $('#maqueta'), rango = $('#hora');
const MAT = {}; const mat = (n, color, rough = .85, op = {}) => (MAT[n] ||= new MeshStandardMaterial({ color, roughness: rough, ...op }));
const M = () => ({ muro: mat('muro', '#f4f1ea'), canto: mat('canto', '#171611', .7), suelo: mat('suelo', '#d9b98c', .6), losa: mat('losa', '#e8e4da', .7), blanco: mat('blanco', '#ffffff', .6), gris: mat('gris', '#b9b6ae', .8), negro: mat('negro', '#26241d', .55), tela: mat('tela', '#ffd400', .9), verde: mat('verde', '#4f7d45', .85), madera: mat('madera', '#a8794c', .7), vidrio: mat('vidrio', '#cfe6ee', .08, { transparent: true, opacity: .28, depthWrite: false }), cromo: mat('cromo', '#d8dadc', .2, { metalness: .9 }), azul: mat('azul', '#7fa6b8', .9) });

function casa(p) {
  const g = new Group(), partes = {}; const pon = (m, geo, x, y, z, ry = 0) => { const q = geo.index ? geo.toNonIndexed() : geo; q.deleteAttribute('uv'); if (ry) q.rotateY(ry); q.translate(x, y, z); (partes[m] ||= []).push(q); };
  const c = (m, w, h, d, x, y, z, ry) => pon(m, new BoxGeometry(w, h, d), x, y + h / 2, z, ry), r = (m, w, h, d, x, y, z, ra = .06, ry = 0) => pon(m, new RoundedBoxGeometry(w, h, d, 3, Math.min(ra, h / 2.01, w / 2.01, d / 2.01)), x, y + h / 2, z, ry), t = (m, a, b, h, x, y, z) => pon(m, new CylinderGeometry(a, b, h, 24), x, y + h / 2, z), b = (m, ra, x, y, z) => pon(m, new IcosahedronGeometry(ra, 2), x, y, z);
  const ms = muros(p), W = Math.max(...p.salas.map((s) => s[1] + s[3])), D = Math.max(...p.salas.map((s) => s[2] + s[4]));
  for (const [, x, z, w, d] of p.salas) c('canto', w + .5, .22, d + .5, x + w / 2, -.285, z + d / 2);
  for (const [n, x, z, w, d] of p.salas) { const losa = /Baño|Cocina|Terraza|Patio/.test(n); c(losa ? 'losa' : 'suelo', w, .06, d, x + w / 2, -.06, z + d / 2); if (losa) { for (let i = x + .6; i < x + w - .05; i += .6) c('gris', .012, .004, d, i, 0, z + d / 2); for (let i = z + .6; i < z + d - .05; i += .6) c('gris', w, .004, .012, x + w / 2, 0, i); } else for (let i = z + .22; i < z + d - .05; i += .22) c('madera', w, .003, .01, x + w / 2, 0, i); }
  for (const m of ms) {
    const g2 = m.tipo === 'fachada' ? .24 : m.tipo === 'tabique' ? .1 : .1, H = m.tipo === 'pretil' ? .95 : ALTO; const e = m.tipo === 'fachada' ? .12 : .05; const tramo = (mm, a, z, y, h, gr = g2) => { if (z - a < .005) return; const k = (a + z) / 2, l = z - a; m.eje === 'x' ? c(mm, l, h, gr, k, y, m.c) : c(mm, gr, h, l, m.c, y, k); };
    let a = m.a - e; for (const h of m.h) { tramo('muro', a, h.a, 0, H); if (H === ALTO) { const y0 = h.tipo === 'v' ? 1 : 0; if (y0) tramo('muro', h.a, h.b, 0, y0); tramo('muro', h.a, h.b, 2.12, H - 2.12); if (h.tipo !== 'p') { tramo('vidrio', h.a, h.b, y0, 2.12 - y0, .02); for (const k of [h.a + .025, h.b - .025, (h.a + h.b) / 2]) tramo('blanco', k - .025, k + .025, y0, 2.12 - y0, .08); tramo('blanco', h.a, h.b, y0, .05, .1); tramo('blanco', h.a, h.b, 2.07, .05, .1); } } a = h.b; } tramo('muro', a, m.b + e, 0, H); tramo('canto', m.a - e, m.b + e, H, .035, g2 + .004);
  }
  const planta = (x, z, k = 1) => { t('blanco', .17 * k, .13 * k, .34 * k, x, 0, z); for (let i = 0; i < 7; i++) b('verde', (.16 + .05 * (i % 3)) * k, x + Math.cos(i * 2.4) * .16 * k, (.55 + .11 * i) * k, z + Math.sin(i * 2.4) * .16 * k); };
  const silla = (x, z, ry) => { const q = (dx, dz) => [x + dx * Math.cos(ry) + dz * Math.sin(ry), z - dx * Math.sin(ry) + dz * Math.cos(ry)]; const [bx, bz] = q(0, -.2); r('madera', .42, .05, .42, x, .43, z, .02, ry); r('madera', .42, .42, .04, bx, .5, bz, .02, ry); for (const i of [-1, 1]) for (const j of [-1, 1]) { const [a, d] = q(i * .17, j * .17); t('negro', .016, .016, .43, a, 0, d); } };
  for (const [, x, z, w, d, tipo] of p.salas) {
    const cx = x + w / 2, cz = z + d / 2;
    if (tipo === 'cama') { const an = w > 3.5 ? 1.5 : 1.2, k = x + w - .3 - an / 2 - (w > 3.5 ? .5 : .1); r('madera', an + .12, .3, 2.05, k, 0, z + 1.32, .04); r('blanco', an, .24, 1.95, k, .26, z + 1.34, .1); r('tela', an + .04, .1, 1.25, k, .46, z + 1.72, .05); r('madera', an + .2, .95, .07, k, 0, z + .26, .03); for (const s of an > 1.3 ? [-1, 1] : [0]) r('blanco', .56, .13, .36, k + s * .36, .5, z + .6, .06); r('blanco', .4, .42, .36, k - an / 2 - .32, 0, z + .42, .03); t('tela', .07, .12, .16, k - an / 2 - .32, .55, z + .42); t('negro', .012, .012, .15, k - an / 2 - .32, .42, z + .42); r('blanco', .55, 2.05, Math.min(1.5, d - 1.6), x + .42, 0, z + d - .95 - .1, .02); c('gris', .005, 1.9, .01, x + .7, .08, z + d - 1.05); }
    if (tipo === 'salon') { r('tela', 2.4, .02, 1.7, x + 2, 0, cz, .01); r('negro', .86, .4, 2.1, x + .72, .06, cz, .1); r('negro', .24, .78, 2.1, x + .36, .06, cz, .1); for (const s of [-1, 1]) { r('negro', .86, .56, .2, x + .72, .06, cz + s * 1.0, .08); r('gris', .14, .4, .5, x + .58, .5, cz + s * .55, .06); } r('madera', .6, .06, 1, x + 1.95, .34, cz, .03); for (const i of [-1, 1]) for (const j of [-1, 1]) t('negro', .018, .018, .34, x + 1.95 + i * .24, 0, cz + j * .42); r('blanco', .36, .42, 1.6, x + 3.3, 0, cz + .2, .02); r('negro', .04, .62, 1.1, x + 3.3, .5, cz + .2, .01);
      const mx = x + w - 1.35; r('madera', 1.1, .05, 1.5, mx, .72, cz, .02); for (const i of [-1, 1]) for (const j of [-1, 1]) t('madera', .03, .025, .72, mx + i * .45, 0, cz + j * .64); for (const j of [-.36, .36]) { silla(mx - .78, cz + j, -Math.PI / 2 + Math.PI); silla(mx + .78, cz + j, -Math.PI / 2); } t('blanco', .13, .07, .09, mx, .77, cz); planta(x + .42, z + d - .5, 1.15); }
    if (tipo === 'cocina') { r('blanco', .62, .86, d - .5, x + w - .45, 0, cz, .02); c('negro', .66, .04, d - .46, x + w - .45, .86, cz); r('cromo', .42, .01, .5, x + w - .45, .9, cz + .5, .004); c('gris', .5, .008, .56, x + w - .45, .902, cz - .5); for (const i of [-1, 1]) for (const j of [-1, 1]) t('negro', .08, .08, .006, x + w - .45 + i * .12, .91, cz - .5 + j * .14); r('cromo', .62, 1.85, .62, x + w - .45, 0, z + .48, .03); if (w > 2.9) { t('madera', .42, .42, .04, x + 1.0, .72, cz + .4); t('negro', .04, .04, .72, x + 1.0, 0, cz + .4); silla(x + 1.0, cz + 1.1, Math.PI); silla(x + 1.0, cz - .3, 0); } }
    if (tipo === 'bano') { const lar = Math.min(1.6, d - 1.2); r('blanco', .72, .52, lar, x + w - .5, 0, z + d - lar / 2 - .2, .09); r('azul', .54, .01, lar - .2, x + w - .5, .49, z + d - lar / 2 - .2, .005); r('blanco', .38, .4, .52, x + .42, 0, z + .5, .12); r('blanco', .4, .36, .16, x + .42, .38, z + .28, .04); r('madera', .8, .5, .44, x + Math.min(1.35, w - .6), .3, z + .4, .02); r('blanco', .6, .1, .38, x + Math.min(1.35, w - .6), .8, z + .4, .05); }
    if (tipo === 'terraza') { r('madera', 1.5, .05, .8, cx + .6, .66, cz, .02); t('negro', .05, .05, .66, cx + .6, 0, cz); silla(cx + .2, cz + .75, Math.PI); silla(cx + 1, cz - .75, 0); r('blanco', 1.8, .3, .66, cx - 1.7, .06, cz + .3, .06); r('tela', 1.76, .12, .62, cx - 1.7, .34, cz + .3, .05); planta(x + .5, z + d - .5, 1.25); planta(x + 1.15, z + d - .45, .9); planta(x + w - .5, z + d - .5, 1.4); }
    if (tipo === 'patio') { t('madera', .09, .14, 1.7, cx + .5, 0, cz); for (let i = 0; i < 16; i++) b('verde', .42 + .12 * (i % 3), cx + .5 + Math.cos(i * 2.4) * .62, 1.9 + (i % 4) * .28, cz + Math.sin(i * 2.4) * .62); t('gris', .62, .62, .12, cx + .5, 0, cz); r('madera', .4, .42, 1.6, x + .6, 0, cz, .03); planta(x + w - .45, z + .5); planta(x + .5, z + d - .45, .8); }
    if (tipo === 'estudio') { r('madera', 1.5, .3, 2.05, x + 1.05, 0, z + 1.3, .04); r('blanco', 1.4, .24, 1.95, x + 1.05, .26, z + 1.3, .1); r('tela', 1.44, .1, 1.25, x + 1.05, .46, z + 1.68, .05); for (const s of [-1, 1]) r('blanco', .56, .13, .36, x + 1.05 + s * .34, .5, z + .58, .06); r('madera', 1.6, .95, .07, x + 1.05, 0, z + .24, .03); r('negro', 1.7, .4, .8, x + 3.2, .06, z + d - .75, .1); r('negro', 1.7, .76, .22, x + 3.2, .06, z + d - .42, .1); r('tela', 1.7, .02, 1.3, x + 3.2, 0, z + 3.1, .01); r('madera', 1.3, .05, .6, x + w - .95, .72, z + .5, .02); for (const i of [-1, 1]) t('madera', .025, .025, .72, x + w - .95 + i * .55, 0, z + .7); silla(x + w - .95, z + 1.1, Math.PI); planta(x + w - .5, z + d - .5, 1.2); }
  }
  const mm = M(); for (const [n, l] of Object.entries(partes)) { const o = new Mesh(mergeGeometries(l), mm[n]); o.castShadow = n !== 'vidrio'; o.receiveShadow = n !== 'vidrio'; g.add(o); }
  g.children.forEach((o) => o.geometry.translate(-W / 2, 0, -D / 2)); g.userData = { ms, W, D }; return g;
}

function arranca() {
  if (!caja || !rango) return; const hechas = {}; let piso = PISOS[0], sale = null, cambio = 1, hora = piso.hora, meta = hora, giro = 0, giroM = 0, tocado = false, luz = null, cielo;
  const base = -.62; let dist = 20; const mira = new Vector3(0, .2, 0);
  const E = escenario(caja, { campo: 24, exposicion: 1.02, tono: 'neutro', luz: { base: '#6e6a60', paneles: [[-7, 7, 5, 7, 7, 2.2], [8, 5, 5, 4, 8, 1.4], [0, 9.5, -2, 12, 6, 1.6]] }, sol: { fuerza: 4, pos: [6, 9, 6], alcance: 11, mapa: 2048, radio: 2.4 },
    alMedida(w, h) { const f = w / h; dist = f > 1.32 ? 35 : 45 / Math.max(.7, f); },
    alPintar(dt) {
      if (Math.abs(meta - hora) > .002) hora = quieto ? meta : mezcla(hora, meta, 1 - Math.exp(-dt * 7)); giro = quieto ? giroM : mezcla(giro, giroM, 1 - Math.exp(-dt * 8));
      if (cambio < 1) { cambio = quieto ? 1 : Math.min(1, cambio + dt * 1.7); const s = suave(limita(cambio * 1.5 - .5, 0, 1)), v = suave(limita(cambio * 2.2, 0, 1)); hechas[piso.id].scale.set(1, Math.max(.001, s), 1); hechas[piso.id].visible = cambio > .3; if (sale) { sale.scale.set(1, Math.max(.001, 1 - v), 1); if (cambio > .45) { sale.visible = false; sale = null; } } }
      const { W, D } = hechas[piso.id].userData, k = Math.max(W, D * 1.05) / 12, a = base + giro, di = dist * (k > 1 ? k * 1.1 - .1 : .36 + .64 * k), el = .92;
      E.cam.position.set(Math.sin(-a) * Math.cos(el) * di, Math.sin(el) * di, Math.cos(-a) * Math.cos(el) * di).add(mira); E.cam.lookAt(mira); pinta();
    } });
  if (!E) return; E.escena.children.forEach((o) => { if (o.isDirectionalLight) luz = o; }); cielo = new HemisphereLight('#dfe9ff', '#c9a86a', .9); E.escena.add(cielo); const blanco = new Color('#fff4df'), oro = new Color('#ff9a45');
  function pinta() { const s = sol(hora), b = limita(s.alto / .5, 0, 1); luz.position.set(s.x * 16, Math.max(.4, s.y * 16), s.z * 16); luz.intensity = limita(s.alto * 9, 0, 1) * mezcla(3.4, 4.6, b); luz.color.lerpColors(oro, blanco, b); cielo.intensity = mezcla(.5, 1.0, b); E.escena.environmentIntensity = mezcla(.45, .8, b); }
  const horaTxt = (h) => `${Math.floor(h)}:${String(Math.round((h % 1) * 60)).padStart(2, '0')}`;
  const lista = (l) => (l.length < 2 ? l[0] : `${l.slice(0, -1).join(', ')} y ${l.at(-1)}`);
  function cuenta() {
    const h = +rango.value; $('#fHora').textContent = horaTxt(h); rango.setAttribute('aria-valuetext', `las ${horaTxt(h)}`); rango.style.setProperty('--v', `${((h - 7) / 14) * 100}%`);
    const n = new Map(); for (const s of conSol(piso, hechas[piso.id].userData.ms, h)) { const k = s[0].toLowerCase().replace(' pequeño', ''); n.set(k, (n.get(k) || 0) + 1); }
    const l = [...n].map(([k, v]) => (v > 1 ? `${v} ${k === 'salón' ? 'salones' : `${k}s`}` : `${k === 'cocina' || k === 'habitación' ? 'la' : k === 'dormitorio' ? 'un' : 'el'} ${k}`)); const fuera = piso.salas.some((s) => s[0] === 'Terraza') && h > 9 && h < 20.5;
    $('#fSol').textContent = l.length || fuera ? `Entra por ${l.length ? lista(l) : 'ninguna ventana'}${fuera ? `${l.length ? ', y da' : ', pero da'} en la terraza` : ''}.` : sol(h).alto < .05 ? 'Ya se ha puesto, o está a punto de salir.' : 'A esta hora no entra directo: queda a la sombra.';
  }
  function pon(id, rueda) {
    const p = PISOS.find((x) => x.id === id); if (!p) return; if (!hechas[id]) { hechas[id] = casa(p); E.escena.add(hechas[id]); } if (p !== piso) { for (const o of Object.values(hechas)) o.visible = false; sale = hechas[piso.id]; sale.visible = true; cambio = 0; hechas[id].visible = false; } piso = p;
    for (const b of $$('[data-piso]')) b.setAttribute('aria-pressed', String(b.dataset.piso === id)); $('#titular').textContent = p.cartel; $('#fPrecio').textContent = p.precio; $('#fDatos').textContent = `${p.m2} m² en la ${p.calle}. ${p.dice}.`;
    $('#verlo').dataset.texto = `Quiero ver ${({ atico: 'el ático del Olmo', rio: 'el piso del Río', molino: 'la casa del Molino', estudio: 'el estudio del Teatro' })[id]}`;
    if (rueda !== false) { rango.value = p.hora; meta = p.hora; } cuenta(); E.pinta();
  }
  pon(piso.id); hechas[piso.id].visible = true;
  rango.addEventListener('input', () => { tocado = true; meta = +rango.value; cuenta(); E.pinta(); });
  for (const b of $$('[data-piso]')) b.addEventListener('click', () => pon(b.dataset.piso));
  for (const b of $$('[data-ir]')) b.addEventListener('click', () => { pon(b.dataset.ir); $('#cartel').scrollIntoView({ behavior: quieto ? 'auto' : 'smooth' }); });
  let ag = null; const L = E.lienzo; L.addEventListener('pointerdown', (e) => { ag = [e.clientX, giroM]; L.setPointerCapture(e.pointerId); }); L.addEventListener('pointermove', (e) => { if (!ag) return; giroM = ag[1] - (e.clientX - ag[0]) * .008; E.pinta(); }); for (const ev of ['pointerup', 'pointercancel']) L.addEventListener(ev, () => { ag = null; });
}
arranca();
