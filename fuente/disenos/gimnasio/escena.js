// Atalaya: una barra que se levanta de verdad (se dobla, se suelta y bota) y que se carga con la cuota que eliges.
import { BufferAttribute, BufferGeometry, CanvasTexture, Fog, Mesh, MeshStandardMaterial, PlaneGeometry, Points, PointsMaterial, RepeatWrapping, SRGBColorSpace, TextureLoader, Vector3 } from 'three';
import { escenario } from '../comun/tres.js';
import { $, $$, avance, encargo, limita, mezcla, quieto, suave } from '../comun/pieza.js';
import { DISCOS, TOPE, barra, disco } from './barra.js';

const NEGRO = '#0e0f10';
let carga = [25, 15], alCargar = () => {};

function gimnasio() {
  const sec = $('#barra'), caja = $('#hierro'); if (!sec) return; const pasos = $$('.paso'); let paso = -1; const q0 = () => avance(sec);
  const mira = () => { const i = q0() > 0.42 ? 1 : 0; if (i === paso) return; paso = i; pasos.forEach((p, k) => { p.classList.toggle('activa', k === i); p.inert = k !== i; }); pon(i ? carga : [25, 15]); }; let pon = () => {};
  for (const a of $$('[data-a-cuota]')) a.addEventListener('click', (e) => { e.preventDefault(); scrollTo({ top: sec.offsetTop + sec.offsetHeight - innerHeight - 2, behavior: quieto ? 'auto' : 'smooth' }); });

  let ancho = true, B = null, q = 0, h = 0, vh = 0, cuelga = 0, vc = 0, sujeta = false, golpe = 0, polvo = null, vg = 0, giro = 0; const puestos = [], ojo = new Vector3(), foco = new Vector3();
  // cámaras: [posición, a dónde mira] para ancho y para móvil, portada y cuota
  const C = { a0: [[7.2, 1.0, 4.9], [0.95, 1.12, 0]], a1: [[7.0, 1.45, 4.7], [2.62, 0.98, 0]], m0: [[8.6, 1.5, 7.4], [2.35, -0.1, 0]], m1: [[9.4, 2.0, 7.6], [3.2, -0.45, 0]] };
  const T = escenario(caja, {
    campo: 34, camara: C.a0[0], mira: C.a0[1], tono: 'cine', exposicion: 1.12,
    luz: { base: '#1d1f21', paneles: [[0, 9.5, 2, 16, 1.6, 14], [0, 9.5, -4, 16, 1.4, 9], [9.4, 3.5, 5, 7, 5, 3.4], [-9, 3, 5, 5, 6, 2], [3, 3, 9.5, 7, 3, 1.3]] }, sol: { pos: [4, 9, 6], fuerza: 3, color: '#fff4e4', alcance: 7.5, radio: 5, mapa: 2048 },
    alMedida: (w, hh) => { ancho = w / hh > 1.05; }, alPintar: (dt, t, E) => { if (B) pinta(dt, t, E); },
  }); if (!T) { mira(); addEventListener('scroll', mira, { passive: true }); return; }
  T.escena.fog = new Fog(NEGRO, 9, 24); const goma = new TextureLoader().load('goma.webp', () => T.pinta()); goma.wrapS = goma.wrapT = RepeatWrapping; goma.repeat.set(22, 22); goma.colorSpace = SRGBColorSpace; goma.anisotropy = 16; const suelo = new Mesh(new PlaneGeometry(90, 90), new MeshStandardMaterial({ map: goma, color: '#a2a2a2', roughness: 0.84, envMapIntensity: 0.4 })); suelo.rotation.x = -Math.PI / 2; suelo.receiveShadow = true; T.escena.add(suelo);
  B = barra(); T.escena.add(B.g);
  // los discos: por parejas, uno en cada lado, y siempre pegados al anterior
  pon = (kgs) => { const faltan = [...kgs]; for (const p of puestos) { const i = faltan.indexOf(p.kg); if (p.va !== 'fuera' && i >= 0) { faltan.splice(i, 1); } else if (p.va !== 'fuera') { p.va = 'fuera'; p.v = 0.2; } } for (const kg of faltan) { const d = B.lados.map(({ l }) => { const g = disco(kg); l.add(g); return g; }); puestos.push({ kg, d, x: TOPE + (h > 0.05 || puestos.length ? 3.4 : 3.4), v: 0, va: 'entra', espera: 0.08 * puestos.length }); } const orden = (p) => { const i = kgs.indexOf(p.kg); return i < 0 ? 9 : i; }; puestos.sort((a, b) => orden(a) - orden(b)); if (quieto) { for (const p of puestos) if (p.va === 'fuera') p.x = 99; } T.pinta(); };
  alCargar = () => { if (paso === 1) pon(carga); };

  { const n = 150, g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(n * 3).fill(-9), 3)); const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); const m = new PointsMaterial({ size: 0.42, map: new CanvasTexture(c), transparent: true, depthWrite: false, opacity: 0, color: '#d9d6cf' }); polvo = { p: new Points(g, m), n, v: new Float32Array(n * 3), t: 1 }; polvo.p.frustumCulled = false; T.escena.add(polvo.p); }
  function levantaPolvo(f) { const a = polvo.p.geometry.attributes.position.array; for (let i = 0; i < polvo.n; i++) { const s = i % 2 ? 1 : -1, r = Math.random() * 6.283; a[i * 3] = s * (TOPE + 0.3 + Math.random() * 0.5); a[i * 3 + 1] = 0.05 + Math.random() * 0.1; a[i * 3 + 2] = (Math.random() - 0.5) * 0.5; polvo.v[i * 3] = Math.cos(r) * f * 0.8; polvo.v[i * 3 + 1] = Math.random() * f * 0.5; polvo.v[i * 3 + 2] = Math.sin(r) * f; } polvo.t = 0; }

  function pinta(dt, t, E) {
    q = quieto ? q0() : mezcla(q, q0(), 1 - Math.exp(-dt * 7)); const e = suave(limita((q - 0.18) / 0.5, 0, 1));
    // levantar: la barra tira hacia arriba y los discos cuelgan; al soltar, cae y bota
    const kilos = puestos.reduce((s, p) => s + (p.va === 'fuera' ? 0 : p.kg), 0); if (sujeta) { vh += ((2.05 - h) * 26 - vh * 7.5) * dt; } else if (h > 0 || vh > 0) vh -= 24 * dt; const antes = vh; h += vh * dt; if (h < 0) { h = 0; if (vh < -1.2) { golpe = Math.min(1, -vh / 9); levantaPolvo(-vh * 0.32); vh = -vh * 0.34; vc += 1.6 * golpe; } else vh = 0; }
    const peso = h > 0.001 ? (kilos / 45) * 0.15 : 0, tira = sujeta ? limita((antes > 0 ? antes : 0) * 0.045, 0, 0.2) : 0; vc += ((peso + tira - cuelga) * 260 - vc * 7) * dt; cuelga += vc * dt; cuelga = limita(cuelga, -0.12, 0.42); if (quieto) { h = 0; cuelga = 0; } B.dobla(cuelga); B.g.position.y = 1 + h + (sujeta ? cuelga * 0.6 : 0);
    if (h > 0.02 && !sujeta) vg *= 0.995; vg *= Math.pow(0.35, dt); giro += vg * dt; if (h < 0.02 && Math.abs(vg) > 0.01) B.g.position.z = limita(B.g.position.z - vg * dt * -1, -0.7, 0.7); B.g.position.z = mezcla(B.g.position.z, 0, 1 - Math.exp(-dt * 1.2));
    // colocar los discos en la manga
    let x = TOPE + 0.005; for (let i = 0; i < puestos.length; i++) { const p = puestos[i], w = p.d[0].userData.w; if (p.va === 'fuera') { p.v += 20 * dt; p.x += p.v * dt; if (p.x > TOPE + 4.5) { p.d.forEach((g) => g.removeFromParent()); puestos.splice(i--, 1); continue; } } else { const sitio = x + w / 2; x += w + 0.008; if (quieto) p.x = sitio; else if (p.espera > 0) p.espera -= dt; else { p.v += ((sitio - p.x) * 90 - p.v * 13) * dt; p.x += p.v * dt; if (p.x < sitio) { p.x = sitio; if (p.v < -1.5) { vc += 0.35; } p.v = -p.v * 0.22; } } } p.d.forEach((g, k) => { const s = B.lados[k].s, r = g.userData.r; g.visible = p.x < TOPE + 3.3 || quieto; g.position.set(s * p.x, 0, 0); g.rotation.x = giro + 0.12; void r; }); } for (const { tope, s } of B.lados) tope.position.x = mezcla(tope.position.x, s * (Math.min(x, TOPE + 1.7) + 0.09), quieto ? 1 : 1 - Math.exp(-dt * 12));
    if (polvo.t < 1) { polvo.t += dt * 0.7; const a = polvo.p.geometry.attributes.position.array; for (let i = 0; i < a.length; i++) { a[i] += polvo.v[i] * dt; polvo.v[i] *= Math.pow(0.12, dt); } polvo.p.geometry.attributes.position.needsUpdate = true; polvo.p.material.opacity = 0.34 * Math.max(0, 1 - polvo.t); }
    const [p0, m0] = ancho ? C.a0 : C.m0, [p1, m1] = ancho ? C.a1 : C.m1; golpe *= Math.pow(0.004, dt); const tb = golpe * 0.06; ojo.set(mezcla(p0[0], p1[0], e), mezcla(p0[1], p1[1], e), mezcla(p0[2], p1[2], e)); foco.set(mezcla(m0[0], m1[0], e), mezcla(m0[1], m1[1], e) + h * 0.32, 0); E.cam.position.set(ojo.x + Math.sin(t * 90) * tb, ojo.y + Math.cos(t * 77) * tb + h * 0.12, ojo.z); E.cam.lookAt(foco);
  }
  mira(); addEventListener('scroll', () => { mira(); if (quieto) T.pinta(); }, { passive: true }); T.pinta();

  const boton = $('#levanta'); if (quieto) boton.hidden = true; const coge = (si) => () => { sujeta = si; boton.classList.toggle('pisado', si); }; for (const [n, si] of [['pointerdown', true], ['pointerup', false], ['pointerleave', false], ['pointercancel', false], ['blur', false], ['keyup', false]]) boton.addEventListener(n, coge(si)); boton.addEventListener('keydown', (ev) => { if (ev.key === ' ' || ev.key === 'Enter') { ev.preventDefault(); coge(true)(); } }); boton.addEventListener('contextmenu', (ev) => ev.preventDefault());
  // arrastrar hace girar los discos
  if (!quieto) { let ax = null; const z = $('.nave'); z.addEventListener('pointerdown', (ev) => { if (!ev.target.closest('a,button,label,input')) ax = ev.clientX; }); addEventListener('pointermove', (ev) => { if (ax === null) return; vg = limita(vg + (ev.clientX - ax) * -0.03, -14, 14); ax = ev.clientX; }, { passive: true }); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { ax = null; }); }
  void DISCOS;
}

function cuota() {
  const f = $('#cuota'); if (!f) return; const P = JSON.parse(f.dataset.cuotas), cifra = $('#cifra'), nota = $('#nota'), boton = $('#pedir-cuota'), ano = $('#op-anual'); const eur = (n) => n.toLocaleString('es-ES', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2 });
  const calcula = () => {
    const clases = f.elements.plan.value === 'medio'; ano.hidden = !clases; if (!clases && f.elements.pago.value === 'anual') f.elements.pago.value = 'trimestral'; const pago = f.elements.pago.value, p = P[clases ? 'medio' : 'basico'];
    const [n, cada, txt] = pago === 'mensual' ? [p.mes, 'al mes', `Y ${eur(P.matricula)}\u00a0€ de matrícula, una sola vez.`] : pago === 'trimestral' ? [p.trimestre, 'cada tres meses', 'Con la matrícula gratis.'] : [p.anual, 'al mes durante un año', 'Con la matrícula gratis.'];
    cifra.textContent = `${eur(n)}\u00a0€`; nota.textContent = `${cada[0].toUpperCase()}${cada.slice(1)}. ${txt}`; encargo(boton, 'Apuntarme así', `Quiero darme de alta con el ${p.nombre}, pago ${pago}`); carga = [25, ...(clases ? [20] : []), ...(pago !== 'mensual' ? [15] : []), ...(pago === 'anual' ? [10] : [])]; alCargar();
  };
  f.addEventListener('change', calcula); f.addEventListener('submit', (e) => e.preventDefault()); calcula();
}

function clases() {
  const dias = $$('[data-dia]'), tablas = $$('[data-clases]'); if (!dias.length) return; const ver = (d) => { dias.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.dia === d))); tablas.forEach((t) => { t.hidden = t.dataset.clases !== d; }); }; dias.forEach((b) => b.addEventListener('click', () => ver(b.dataset.dia))); const hoy = String(new Date().getDay()); ver(dias.some((b) => b.dataset.dia === hoy) ? hoy : dias[0].dataset.dia);
}

cuota(); clases(); document.fonts.load('900 100px "Sofia Sans Extra Condensed"').catch(() => {}).then(gimnasio);
