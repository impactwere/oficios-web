// La nave de Motor Henares: el motor gira al llegar, se despieza al bajar y deja paso a la rueda. Detrás, el precio gigante
// de cada trabajo. El botón de acelerar se mantiene pulsado.
import { Group } from 'three';
import { escenario } from '../comun/tres.js';
import { $, $$, avance, limita, mezcla, quieto, suave } from '../comun/pieza.js';
import { motor, rueda } from './motor.js';

// Por parada: despiece (0-1), giro del motor [x, y], tamaño, [x, y] de su sitio, presencia de la rueda y piezas que quedan en color
const TODO = null;
const PASOS = [
  { id: 'inicio', ex: 0, g: [0.16, -0.5], s: 1, p: [1.75, 0.1], r: 0, foco: TODO },
  { id: 'aceite', ex: 0.85, g: [-0.12, -0.42], s: 0.98, p: [2.5, 0.95], r: 0, foco: ['carter', 'filtro'] },
  { id: 'revision', ex: 1, g: [0.3, -0.75], s: 0.8, p: [2.35, -0.1], r: 0, foco: ['filtroaire', 'filtro', 'bujias', 'correa'] },
  { id: 'diagnosis', ex: 0.75, g: [0.42, 0.18], s: 1.06, p: [2.7, -1.5], r: 0, foco: ['bujias', 'valvulas'] },
  { id: 'aire', ex: 0.55, g: [0.14, 0.85], s: 1.14, p: [3.0, 0.1], r: 0, foco: ['compresor', 'correa'] },
  { id: 'frenos', ex: 0, g: [0.1, 0.9], s: 0.7, p: [-9, 0], r: 1, desnuda: 1, foco: ['pinza', 'disco'] },
  { id: 'neumaticos', ex: 0, g: [0.1, 0.9], s: 0.7, p: [-9, 0], r: 1, desnuda: 0, foco: ['neumatico', 'llanta'] },
  { id: 'preitv', ex: 0, g: [0.14, -0.55], s: 0.72, p: [0.95, 0.75], r: 0.62, desnuda: 0, foco: TODO },
];
// hacia dónde se separa cada pieza
const DESPIECE = { tapa: [0, 2.0, 0], bujias: [0, 1.35, 0.1], valvulas: [0, 1.0, 0], culata: [0, 0.62, 0], bloque: [0, 0, -1.3], carter: [0, -1.0, 0], filtro: [0, -0.25, 1.1], correa: [-1.1, 0, 0], compresor: [-0.75, -0.1, 0.8], alternador: [-0.75, 0.1, -0.7], volante: [1.2, 0, 0], admision: [0, 0.75, -1.2], filtroaire: [1.1, 0.9, -1.1] };

function arranca() {
  const sec = $('#obra'), caja = $('#motor'); if (!sec) return; const fichas = $$('.trabajo'), cifra = $('#cifra'), indice = $$('.indice a'); let paso = -1; const N = PASOS.length;
  function cambia(i) { if (i === paso) return; paso = i; fichas.forEach((f, k) => { f.classList.toggle('activa', k === i); f.inert = k !== i; }); indice.forEach((a, k) => { if (k === i - 1) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); const t = fichas[i].dataset.cifra || ''; cifra.classList.remove('entra'); void cifra.offsetWidth; cifra.textContent = t; cifra.dataset.n = t.length; cifra.classList.add('entra'); }
  const donde = () => avance(sec) * (N - 1); const mira = () => cambia(Math.round(donde())); addEventListener('scroll', mira, { passive: true }); mira();
  for (const a of $$('[data-paso]')) a.addEventListener('click', (e) => { e.preventDefault(); const largo = sec.offsetHeight - innerHeight; scrollTo({ top: sec.offsetTop + (largo * Number(a.dataset.paso)) / (N - 1), behavior: quieto ? 'auto' : 'smooth' }); });

  let m, r, giraMotor, w = quieto ? 0 : 5, wA = 5, ang = 0.6, q = 0; const px = { x: 0, y: 0, X: 0, Y: 0 }; const palido = '#c3c3bd';
  const T = escenario(caja, {
    campo: 24, camara: [0, 0.9, 17], mira: [0, 0.35, 0], tono: 'neutro', exposicion: 0.98,
    luz: { base: '#8d8f8c', paneles: [[-8, 7, 5, 9, 7, 6], [8, 3, 6, 3, 9, 4.5, '#fff4e8'], [0, 9.6, -1, 14, 7, 6], [0, 2, -9, 14, 5, 1.8], [2, -8, 3, 10, 5, 0.6]] }, sol: { pos: [-5, 9, 8], fuerza: 2, alcance: 7, radio: 5, mapa: 2048 },
    alMedida: (an, al, E) => { const f = an / al; E.cam.position.z = f > 1.05 ? 17 * Math.max(1, 1.6 / f) : 22.5; E.cam.lookAt(0, f > 1.05 ? 0.35 : -1.1, 0); },
    alPintar: (dt, t, E) => {
      if (!m) return; const v = quieto ? 1 : 1 - Math.exp(-dt * 7); q = mezcla(q, donde(), v); const i = limita(Math.floor(q), 0, N - 2), e = suave(limita((q - i - 0.15) / 0.7, 0, 1)), A = PASOS[i], B = PASOS[i + 1]; const ancho = E.ancho / E.alto > 1.05; const L = (a, b) => mezcla(a, b, e);
      w = mezcla(w, quieto ? 0 : wA, 1 - Math.exp(-dt * (wA > w ? 2.4 : 1.1))); ang += w * dt; m.mueve(ang); px.x = mezcla(px.x, px.X, v * 0.5); px.y = mezcla(px.y, px.Y, v * 0.5);
      const ex = L(A.ex, B.ex), tiembla = quieto ? 0 : limita((w - 6) / 24, 0, 1) * 0.02; for (const [n, d] of Object.entries(DESPIECE)) m.P[n].position.set(d[0] * ex, d[1] * ex, d[2] * ex);
      const mov = ancho ? 1 : 0.15; giraMotor.position.set(L(A.p[0], B.p[0]) * (L(A.p[0], B.p[0]) < -2 ? 1 : mov) + Math.sin(t * 61) * tiembla, L(A.p[1], B.p[1]) * (ancho ? 1 : 0.8) + Math.cos(t * 73) * tiembla, 0); giraMotor.rotation.set(L(A.g[0], B.g[0]) + px.y * 0.08, L(A.g[1], B.g[1]) + px.x * 0.16 + (quieto ? 0 : Math.sin(t * 0.35) * 0.05), 0); giraMotor.scale.setScalar(L(A.s, B.s) * (ancho ? 1 : 0.94));
      const pr = L(A.r, B.r), des = L(A.desnuda || 0, B.desnuda || 0); const fin = q > 6 ? suave(limita(q - 6, 0, 1)) : 0; r.grupo.visible = pr > 0.01; const llega = limita(pr * 1.6, 0, 1); const rx = mezcla(11, ancho ? mezcla(2.15, 4.15, fin) : mezcla(0, 1.6, fin), suave(llega)); r.grupo.position.set(rx, mezcla(0.35, -0.95, fin), mezcla(0, 1.2, fin)); r.grupo.scale.setScalar(mezcla(1.62, 0.82, fin) * (ancho ? 1 : 0.92)); r.grupo.rotation.set(0.1 + px.y * 0.06, mezcla(-0.62, -0.5, fin) + px.x * 0.14, 0);
      const rueda0 = -rx / 1.6 - (quieto ? 0 : t * 0.7 * (1 - des)); r.gira.rotation.z = rueda0; r.giraD.rotation.z = rueda0; const fuera = suave(des); r.gira.position.set(fuera * 6.4, 0, 0); r.gira.rotation.z = rueda0 - fuera * 4; const gr = 1 + fuera * 0.95; r.giraD.scale.setScalar(gr); r.P.pinza.scale.setScalar(gr);
      // las piezas que no tocan se quedan del color del hormigón
      const fa = A.foco, fb = B.foco; for (const g of [...Object.values(m.P), ...Object.values(r.P)]) { const c = L(!fa || fa.includes(g.name) ? 0 : 1, !fb || fb.includes(g.name) ? 0 : 1) * 0.92; if (Math.abs(c - (g.userData.c ?? -1)) < 0.004) continue; g.userData.c = c; for (const x of Object.values(g.userData.mats)) { x.color.copy(x.userData.base).lerp(gris, c); x.envMapIntensity = 1 - c * 0.35; } }
    },
  });
  if (!T) { cifra.classList.add('sin-motor'); return; }
  let gris; m = motor(); r = rueda(); gris = m.P.bloque.userData.mats.naranja.color.clone().set(palido); giraMotor = new Group(); m.grupo.position.y = -0.45; giraMotor.add(m.grupo); T.escena.add(giraMotor, r.grupo); T.pinta();
  sec.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; px.X = (e.clientX / innerWidth) * 2 - 1; px.Y = (e.clientY / innerHeight) * 2 - 1; }, { passive: true }); if (quieto) addEventListener('scroll', () => T.pinta(), { passive: true });
  const gas = $('#gas'); const pisa = (si) => () => { wA = si ? 34 : 5; gas.classList.toggle('pisado', si); }; for (const [n, si] of [['pointerdown', true], ['pointerup', false], ['pointerleave', false], ['pointercancel', false], ['blur', false]]) gas.addEventListener(n, pisa(si)); gas.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); pisa(true)(); } }); gas.addEventListener('keyup', pisa(false)); gas.addEventListener('contextmenu', (e) => e.preventDefault()); if (quieto) gas.hidden = true;
}
arranca();
