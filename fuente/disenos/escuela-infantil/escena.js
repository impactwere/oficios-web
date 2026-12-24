// Un día en Pequeñines: al bajar, el sol cruza la pared y los mismos bloques montan otra cosa. Se cogen, se tiran y se caen de
// verdad (matter-js); al cambiar de momento se vuelven a colocar solos.
import Matter from 'matter-js';
import { CanvasTexture, Color, Group, Mesh, MeshBasicMaterial, Plane, PlaneGeometry, Raycaster, ShadowMaterial, SRGBColorSpace, Vector2, Vector3 } from 'three';
import { escenario } from '../comun/tres.js';
import { $, $$, avance, encargo, limita, mezcla, quieto, suave } from '../comun/pieza.js';
import { CAJAS, MONTAJES, PUNTOS, fabrica } from './bloques.js';

const PARED = ['#ffc7ae', '#ffdf9c', '#a5dbee', '#ffcf4a', '#2c4b7c', '#ff9c66'].map((c) => new Color(c)), SUELO = ['#fff0e4', '#fff6de', '#e9f6f6', '#fff1c4', '#3a5c91', '#ffcfab'].map((c) => new Color(c));
const N = MONTAJES.length, K = 60, Z_PARED = -2.5, RAD = Math.PI / 180, TAN = Math.tan(12 * RAD);
const { Engine, Bodies, Body, Composite, Constraint, Vertices } = Matter;

function dia() {
  const sec = $('#dia'), caja = $('#aula'); if (!sec) return; const fichas = $$('.momento'), indice = $$('.indice a'), nave = $('.nave'); let paso = -1; const donde = () => avance(sec) * (N - 1); let alCambiar = () => {};
  function cambia(i) { if (i === paso) return; paso = i; fichas.forEach((f, k) => { f.classList.toggle('activa', k === i); f.inert = k !== i; }); indice.forEach((a, k) => { if (k === i - 1) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); nave.dataset.paso = i; alCambiar(i); }
  const mira = () => cambia(Math.round(donde())); addEventListener('scroll', mira, { passive: true }); mira();
  for (const a of $$('[data-paso-a]')) a.addEventListener('click', (e) => { e.preventDefault(); scrollTo({ top: sec.offsetTop + ((sec.offsetHeight - innerHeight) * Number(a.dataset.pasoA)) / (N - 1), behavior: quieto ? 'auto' : 'smooth' }); });

  // ---- la sala
  const mundo = new Group(); let ancho = true, listo = false, q = 0, suelto = false, paredes = []; const motor = Engine.create({ gravity: { x: 0, y: -1, scale: 0.0022 }, positionIterations: 10, velocityIterations: 8 }); motor.enableSleeping = false;
  const suelo = Bodies.rectangle(0, -K, 60 * K, 2 * K, { isStatic: true, friction: 0.9 }); Composite.add(motor.world, suelo);
  function bordes(a, b) { for (const p of paredes) Composite.remove(motor.world, p); paredes = [a - 1, b + 1].map((x) => Bodies.rectangle(x * K, 10 * K, 2 * K, 60 * K, { isStatic: true })); Composite.add(motor.world, paredes); }
  const plano = (w, h, mat) => new Mesh(new PlaneGeometry(w, h), mat); const mPared = new MeshBasicMaterial({ color: PARED[0], toneMapped: false }), mSuelo = new MeshBasicMaterial({ color: SUELO[0], toneMapped: false }), sPared = new ShadowMaterial({ opacity: 0.17, color: '#5a1f10' }), sSuelo = new ShadowMaterial({ opacity: 0.2, color: '#5a1f10' });
  const luz = new Mesh(new PlaneGeometry(6.4, 7.4), new MeshBasicMaterial({ map: ventana(), transparent: true, toneMapped: false, depthWrite: false }));
  const T = escenario(caja, {
    campo: 24, camara: [0, 4.4, 19], mira: [0, 2.5, 0], tono: 'neutro', exposicion: 1.02,
    luz: { base: '#c4c1bb', paneles: [[-7, 7, 6, 8, 7, 3.2], [7, 4, 6, 5, 9, 1.8, '#fff1dd'], [0, 9.6, 0, 14, 10, 3]] }, sol: { pos: [-6, 9, 10], fuerza: 1.6, alcance: 9, radio: 7, mapa: 2048 },
    alMedida: (w, h, E) => { const a = w / h; ancho = a > 1.05; const bajo = ancho ? 0 : Math.min(1, Math.max(0, (a - 0.5) / 0.06));   /* pantallas bajas: el castillo, más pequeño y más arriba, para que el titular no lo pise */
      const d = ancho ? 20.6 * Math.max(1, 1.52 / a) : (8.7 + 3 * bajo) / (2 * TAN * a), alto = 2 * d * TAN, medio = (alto * a) / 2; E.cam.position.set(0, ancho ? 4.4 : 9, d); E.cam.lookAt(0, ancho ? 2.6 : alto * (-0.03 - 0.07 * bajo), 0); mundo.position.x = ancho ? Math.min(2.65, medio - 4.3) : 0; bordes(ancho ? -4.7 : -4.25, ancho ? Math.max(4.4, medio - mundo.position.x) : 4.25); },
    alPintar: (dt, t, E) => { if (listo) pinta(dt, t, E); },
  });
  if (!T) return; T.escena.add(mundo); { const p = plano(120, 80, mPared), s = plano(120, 80, sPared), f = plano(120, 80, mSuelo), g = plano(120, 80, sSuelo); p.position.z = Z_PARED - 0.02; s.position.z = Z_PARED + 0.02; luz.position.set(0, 3, Z_PARED); for (const x of [f, g]) { x.rotation.x = -Math.PI / 2; } f.position.set(0, -0.01, 40 + Z_PARED); g.position.set(0, 0.004, 40 + Z_PARED); s.receiveShadow = g.receiveShadow = true; T.escena.add(p, luz, s, f, g); }
  const { piezas, sol } = fabrica(); mundo.add(sol); let farol; T.escena.traverse((o) => { if (o.isDirectionalLight) farol = o; });

  // ---- cuerpos: «des» es la distancia del centro de masas al centro del dibujo
  const R = []; for (const [id, p] of Object.entries(piezas)) {
    const op = { friction: 0.7, frictionStatic: 1.2, restitution: 0.08, density: 0.0012, slop: 0.02 }; let b, des = [0, 0];
    if (p.forma === 'arco') { b = Body.create({ ...op, parts: [Bodies.rectangle(-1.2 * K, -0.3 * K, 0.6 * K, 0.9 * K), Bodies.rectangle(1.2 * K, -0.3 * K, 0.6 * K, 0.9 * K), Bodies.rectangle(0, 0.45 * K, 3 * K, 0.6 * K)] }); des = [b.position.x / K, b.position.y / K]; }
    else if (p.forma === 'disco') b = Bodies.circle(0, 0, 0.45 * K, { ...op, friction: 0.4 }, 32);
    else if (PUNTOS[p.forma]) { const v = PUNTOS[p.forma].map(([x, y]) => ({ x: x * K, y: y * K })), c = Vertices.centre(v); des = [c.x / K, c.y / K]; b = Bodies.fromVertices(0, 0, [v], op); } else { const [w, h] = CAJAS[p.forma]; b = Bodies.rectangle(0, 0, w * K, h * K, op); }
    mundo.add(p.g); p.m.userData.pieza = R.length; R.push({ id, g: p.g, b, des, x: 0, y: 0, a: 0, z: 0, de: null, a_: null, t: 1, espera: 0 });
  }
  const capa = (z) => (z < -0.4 ? 2 : z > 0.7 ? 4 : 8);
  function monta(i, golpe) {
    if (suelto) { Composite.remove(motor.world, R.map((r) => r.b)); suelto = false; sueltaMano(); } rotula();
    for (const r of R) { const [x, y, g = 0, z = 0] = MONTAJES[i][r.id]; let a = g * RAD; while (a - r.a > Math.PI) a -= Math.PI * 2; while (a - r.a < -Math.PI) a += Math.PI * 2; r.a_ = { x, y, a, z }; r.de = { x: r.x, y: r.y, a: r.a, z: r.z }; r.t = golpe || quieto ? 1 : 0; r.espera = y * 0.075 + Math.abs(x) * 0.02; if (r.t === 1) Object.assign(r, r.a_); }
    T.pinta();
  }
  function suelta() { if (suelto || quieto) return; suelto = true; rotula(); for (const r of R) { const c = Math.cos(r.a), s = Math.sin(r.a); Body.setAngle(r.b, r.a); Body.setPosition(r.b, { x: (r.x + r.des[0] * c - r.des[1] * s) * K, y: (r.y + r.des[0] * s + r.des[1] * c) * K }); Body.setVelocity(r.b, { x: 0, y: 0 }); Body.setAngularVelocity(r.b, 0); const m = capa(r.z), f = { group: 0, category: m, mask: 1 | m }; for (const p of r.b.parts) p.collisionFilter = f; r.t = 1; } Composite.add(motor.world, R.map((r) => r.b)); }
  const boton = $('#tirar'); function rotula() { if (boton) boton.textContent = suelto ? 'Volver a montarlo' : 'Tirar los bloques'; }
  boton?.addEventListener('click', () => { if (suelto) { monta(paso); return; } suelta(); for (const r of R) { const f = 0.35 + r.y * 0.16; Body.setVelocity(r.b, { x: (4 + r.y * 2.6) * (0.7 + ((r.b.id * 37) % 10) / 16), y: 3 * f }); Body.setAngularVelocity(r.b, -0.05 * f * (1 + ((r.b.id * 13) % 7) / 7)); } }); if (quieto && boton) boton.hidden = true;

  // ---- la mano: coger y lanzar
  const rayo = new Raycaster(), ndc = new Vector2(), frente = new Plane(new Vector3(0, 0, 1), -0.4), P = new Vector3(); let mano = null; const mallas = Object.values(piezas).map((p) => p.m);
  const apunta = (e) => { const r = caja.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2); rayo.setFromCamera(ndc, T.cam); return rayo.intersectObjects(mallas, false)[0]; }; const enPlano = () => (rayo.ray.intersectPlane(frente, P) ? { x: (P.x - mundo.position.x) * K, y: Math.max(0.1, P.y) * K } : null);
  function sueltaMano() { if (mano) Composite.remove(motor.world, mano.c); mano = null; caja.classList.remove('cogido'); }
  function coge(e) { if (quieto || e.button > 0) return false; const h = apunta(e); if (!h) return false; const r = R[h.object.userData.pieza]; suelta(); const p = enPlano(); if (!p) return false; const d = { x: p.x - r.b.position.x, y: p.y - r.b.position.y }; mano = { r, c: Constraint.create({ pointA: p, bodyB: r.b, pointB: d, stiffness: 0.12, damping: 0.12, length: 0 }) }; Composite.add(motor.world, mano.c); caja.classList.add('cogido'); return true; }
  caja.addEventListener('touchstart', (e) => { const t = e.touches[0]; if (e.touches.length === 1 && !quieto && apunta(t)) e.preventDefault(); }, { passive: false });
  caja.addEventListener('pointerdown', (e) => { if (coge(e)) { try { caja.setPointerCapture(e.pointerId); } catch { /* el puntero ya no está */ } } });
  caja.addEventListener('pointermove', (e) => { if (mano) { apunta(e); const p = enPlano(); if (p) mano.c.pointA = p; } else if (e.pointerType === 'mouse') caja.classList.toggle('sobre', !quieto && !!apunta(e)); });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) caja.addEventListener(n, sueltaMano);

  // ---- cada fotograma
  let deuda = 0, noche = 0; const cSol = new Color('#ffae00'), cLuna = new Color('#fff1d0');
  function pinta(dt, t) {
    q = quieto ? donde() : mezcla(q, donde(), 1 - Math.exp(-dt * 6)); const u = q / (N - 1);
    const va = quieto ? 1 : 1 - Math.exp(-dt * 9), k = Math.max(0, paso); mPared.color.lerp(PARED[k], va); mSuelo.color.lerp(SUELO[k], va); noche = mezcla(noche, k === 4 ? 1 : 0, va); sol.material.color.copy(cSol).lerp(cLuna, noche); sol.material.emissive.copy(cSol).lerp(cLuna, noche); luz.material.opacity = 0.34 * (1 - noche * 0.86); sPared.opacity = mezcla(0.17, 0.34, noche); sSuelo.opacity = mezcla(0.2, 0.36, noche); farol.intensity = mezcla(1.6, 0.85, noche);
    // el sol sale por la izquierda y se pone por la derecha; la luz de la ventana cruza la pared al revés
    const am = ancho ? 1 : 0.82; sol.position.set(mezcla(-4.4, 4.5, u) * am, 3.9 + Math.sin(u * Math.PI) * 2.5, Z_PARED + 0.35); sol.rotation.z = -u * 5 + (quieto ? 0 : Math.sin(t * 0.6) * 0.05); farol.position.set(mezcla(-7, 7, u), 8.5 + Math.sin(u * Math.PI) * 3, 10); luz.position.x = mundo.position.x + mezcla(3.4, -3.6, u); luz.position.y = mezcla(3.6, 3.1, Math.sin(u * Math.PI)); luz.rotation.z = mezcla(-0.2, 0.2, u);
    if (suelto) { deuda = Math.min(0.05, deuda + dt); while (deuda >= 1 / 120) { Engine.update(motor, 1000 / 120); deuda -= 1 / 120; } for (const r of R) { const c = Math.cos(r.b.angle), s = Math.sin(r.b.angle); r.a = r.b.angle; r.x = r.b.position.x / K - (r.des[0] * c - r.des[1] * s); r.y = r.b.position.y / K - (r.des[0] * s + r.des[1] * c); } }
    else for (const r of R) { if (r.t >= 1) continue; r.espera -= dt; if (r.espera > 0) continue; r.t = Math.min(1, r.t + dt / 0.72); const k = r.t < 1 ? 1 - Math.pow(1 - r.t, 3) * Math.cos(r.t * 1.6) : 1, s = Math.sin(r.t * Math.PI), h = r.t; r.x = mezcla(r.de.x, r.a_.x, k); r.y = mezcla(r.de.y, r.a_.y, k) + s * 0.55; r.a = mezcla(r.de.a, r.a_.a, k); r.z = mezcla(r.de.z, r.a_.z, suave(h)) + s * (0.7 + (r.b.id % 5) * 0.42); }
    for (const r of R) { r.g.position.set(r.x, r.y, r.z); r.g.rotation.z = r.a; }
  }
  alCambiar = (i) => monta(i); if (quieto) addEventListener('scroll', () => T.pinta(), { passive: true });
  // entran cayendo, de abajo arriba
  for (const r of R) { const [x, y] = MONTAJES[Math.max(0, paso)][r.id]; r.x = x * 1.15; r.y = y + 7.5; r.a = ((r.b.id * 29) % 11) / 11 - 0.5; } listo = true; monta(Math.max(0, paso)); if (new URLSearchParams(location.search).has('prueba')) window.AULA = { R, T, monta, motor };
}

// La luz de una ventana de cuatro cristales, con el borde blando
function ventana() { const c = document.createElement('canvas'); c.width = 384; c.height = 448; const x = c.getContext('2d'); x.filter = 'blur(7px)'; x.fillStyle = '#fff'; for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) x.fillRect(46 + i * 152, 40 + j * 126, 138, 112); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t; }

function cuota() {
  const f = $('#cuota'); if (!f) return; const cifra = $('#total'), boton = $('#pedir-cuota'), C = JSON.parse(f.dataset.precios); let ve = 0, id = 0;
  const calcula = () => { const j = f.elements.jornada.value, com = f.elements.comedor.checked, n = C[j] + (com ? C.comedor : 0); encargo(boton, 'Preguntar por esta plaza', `Me interesa la ${j === 'completa' ? 'jornada completa' : 'media jornada'} ${com ? 'con' : 'sin'} comedor, ¿quedan plazas?`); if (quieto || !ve) { ve = n; cifra.textContent = n; return; } const de = ve, t0 = performance.now(); cancelAnimationFrame(id); const pasoN = (t) => { const k = limita((t - t0) / 420, 0, 1); ve = Math.round(mezcla(de, n, suave(k))); cifra.textContent = ve; if (k < 1) id = requestAnimationFrame(pasoN); }; id = requestAnimationFrame(pasoN); };
  f.addEventListener('change', calcula); f.addEventListener('submit', (e) => e.preventDefault()); calcula();
}

cuota(); document.fonts.load('800 100px "Shantell Sans"').catch(() => {}).then(dia);
