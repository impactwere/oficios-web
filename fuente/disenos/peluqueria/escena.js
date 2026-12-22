// La melena de Malva: 7.000 pelos dibujados en la tarjeta gráfica (WebGL2 a pelo, sin librerías) que cuelgan de unos
// 90 mechones con física. Se peina con el puntero, se corta donde se toca y cada servicio la cambia de verdad.
import { $, $$, alMedir, bucle, encargo, limita, mezcla, quieto } from '../comun/pieza.js';

const TONOS = { // raíz, medio, brillo
  castano: ['#24110a', '#5b3018', '#c08a5a'], cobre: ['#4a1505', '#b2430f', '#ffb36b'], rubio: ['#6b4215', '#d09a45', '#fff0b8'],
  negro: ['#07060a', '#1d1a22', '#8d8ba6'], malva: ['#3d0f2e', '#9a3472', '#ffb0dc'],
};
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const GUIAS = 90, NODOS = 24, TRAMOS = 30;

const VS = `#version 300 es
precision highp float; precision highp sampler2D;
layout(location=0) in vec2 forma;      // t a lo largo, lado (-1, 1)
layout(location=1) in vec4 pelo;       // centro del mechón (0-1), posición dentro del mechón (-1,1), azar, fase
layout(location=2) in vec4 pelo2;      // ancho del mechón, largo propio, capa (0 atrás, 1 delante), azar 2
uniform sampler2D guias; uniform vec2 lienzo; uniform float dpr, onda, largo, corte, grosor, caida, recogido; uniform bool cae;
out float vs; out float vlado; out vec3 vaz; out float vcapa; out vec2 vtan; out float vu; out float valfa;
vec2 nodo(float g, float s){ float a=clamp(s,0.,1.)*${NODOS - 1}.0; float i=min(floor(a),${NODOS - 2}.0); float f=a-i;
  float gg=clamp(g,0.,1.)*${GUIAS - 1}.0; float j=min(floor(gg),${GUIAS - 2}.0); float k=gg-j;
  vec2 p0=mix(texelFetch(guias,ivec2(int(i),int(j)),0).xy, texelFetch(guias,ivec2(int(i),int(j)+1),0).xy,k);
  vec2 p1=mix(texelFetch(guias,ivec2(int(i)+1,int(j)),0).xy, texelFetch(guias,ivec2(int(i)+1,int(j)+1),0).xy,k);
  return mix(p0,p1,f); }
vec2 punto(float s){
  vec2 p=nodo(pelo.x,s); float u=pelo.y;
  float abre=pelo2.x*(1.-.62*pow(s,1.6))*(1.-.78*recogido*smoothstep(.1,.42,s));
  float a=onda*(6.+22.*s)*smoothstep(.03,.5,s)*(1.-.7*recogido)*min(1.,lienzo.x/1100.+.18);
  p.x+=u*abre + a*sin(s*13.+pelo.w*6.283+u*.7) + a*.35*sin(s*29.+pelo.w*17.+pelo.z*4.);
  p.x+=(pelo.z-.5)*5.*s*(.35+onda);
  return p; }
void main(){
  float fin=min(pelo2.y*largo, corte + (pelo.z-.5)*.006);
  float ini=0.;
  if(cae){ ini=corte+(pelo.z-.5)*.006; fin=pelo2.y; }
  float s=mix(ini,max(ini,fin),forma.x);
  vec2 p=punto(s), q=punto(s+.012); vec2 t=normalize(q-p+vec2(0.,1e-4));
  if(cae){ float v=caida; p.y+=v*v*lienzo.y*(.55+.8*pelo2.w); p.x+=v*(pelo.z-.5)*120.; valfa=1.-smoothstep(.75,1.25,v); } else valfa=1.;
  float w=grosor*(.7+.6*pelo2.w)*mix(1.,.35,smoothstep(.72,1.,forma.x)*(corte<.98&&!cae?0.:1.));
  p+=vec2(-t.y,t.x)*forma.y*w*.5;
  vs=s; vlado=forma.y; vaz=vec3(pelo.z,pelo2.w,pelo.w); vcapa=pelo2.z; vtan=t; vu=pelo.y;
  gl_Position=vec4(p.x/lienzo.x*2.-1., 1.-p.y/lienzo.y*2.,0.,1.);
}`;
const FS = `#version 300 es
precision highp float;
in float vs; in float vlado; in vec3 vaz; in float vcapa; in vec2 vtan; in float vu; in float valfa;
uniform vec3 a0,a1,a2,b0,b1,b2,m1; uniform float tinte, mechas, liso; out vec4 o;
void main(){
  float frente=smoothstep(-.04,.04, tinte*1.25-vs-(vaz.x-.5)*.16);
  vec3 r=mix(a0,b0,frente), md=mix(a1,b1,frente), br=mix(a2,b2,frente);
  float es=step(.6,fract(vaz.z*7.3))*smoothstep(.12,.62,vs+(vaz.x-.5)*.2)*mechas;
  md=mix(md,m1,es); br=mix(br,vec3(1.,.95,.82),es*.7); r=mix(r,m1*.55,es*.8);
  float vol=1.-vu*vu;                                       // el mechón es redondo: claro en el centro, oscuro en los bordes
  vec3 c=mix(r,md,clamp(.18+.62*vol+.35*(vaz.x-.5)+.12*vs,0.,1.));
  c*=mix(.42,1.,vcapa);
  float incl=vtan.x;                                        // bandas de brillo: dependen de hacia dónde cae el pelo
  float h1=exp(-pow((vs-.27+incl*.55+(vaz.x-.5)*.06)*mix(9.,13.,liso),2.));
  float h2=exp(-pow((vs-.63+incl*.5+(vaz.y-.5)*.09)*8.,2.))*.5;
  c+=br*(h1+h2)*(.25+.75*vol)*mix(.42,.72,liso)*mix(.15,1.,vcapa)*(.55+.9*vaz.y);
  float borde=1.-smoothstep(.45,1.,abs(vlado));
  float al=borde*valfa; o=vec4(c*al,al);
}`;

function arranca() {
  const caja = $('#lienzoPelo'); const seccion = $('#melena'); if (!caja) return;
  const cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true');
  const gl = cv.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true }); if (!gl) return;
  const compila = (tipo, src) => { const s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const pr = gl.createProgram(); gl.attachShader(pr, compila(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, compila(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
  gl.useProgram(pr); const U = (n) => gl.getUniformLocation(pr, n);
  const u = Object.fromEntries(['guias', 'lienzo', 'dpr', 'onda', 'largo', 'corte', 'grosor', 'caida', 'recogido', 'cae', 'a0', 'a1', 'a2', 'b0', 'b1', 'b2', 'm1', 'tinte', 'mechas', 'liso'].map((n) => [n, U(n)]));
  caja.append(cv);

  // ---- los pelos: primero la capa de atrás, luego la de delante
  let semilla = 7; const azar = () => { semilla = (semilla * 16807) % 2147483647; return semilla / 2147483647; };
  const movil = innerWidth < 720; const MECH = movil ? 78 : 150; const POR = movil ? 44 : 52; const N = MECH * POR;
  const d1 = new Float32Array(N * 4), d2 = new Float32Array(N * 4); let k = 0;
  const orden = [...Array(MECH).keys()].map((i) => ({ i, capa: i % 3 === 0 ? 0 : i % 3 === 1 ? 0.62 : 1 })).sort((a, b) => a.capa - b.capa);
  let anchoMech = [];
  for (const { i, capa } of orden) {
    const centro = (i + 0.5 + (azar() - 0.5) * 0.9) / MECH, fase = azar(), ancho = 1.1 + azar() * 1.5, largo = 0.84 + azar() * 0.16;
    for (let j = 0; j < POR; j++, k++) {
      const lado = limita((azar() + azar() + azar()) / 1.5 - 1, -1, 1);
      d1.set([centro, lado, azar(), fase], k * 4); d2.set([ancho, largo - azar() * 0.05, capa, azar()], k * 4);
    }
    anchoMech.push(ancho);
  }
  const tira = new Float32Array((TRAMOS + 1) * 4); for (let i = 0; i <= TRAMOS; i++) tira.set([i / TRAMOS, -1, i / TRAMOS, 1], i * 4);
  const buf = (datos, loc, tam, div) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, datos, gl.STATIC_DRAW); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, tam, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(loc, div); return b; };
  buf(tira, 0, 2, 0); buf(d1, 1, 4, 1); const b2 = buf(d2, 2, 4, 1);

  // ---- la física: cada guía es una cuerda de nudos colgada del techo
  const pos = new Float32Array(GUIAS * NODOS * 4), ant = new Float32Array(GUIAS * NODOS * 2), raiz = new Float32Array(GUIAS);
  const textura = (n) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, t); for (const [p, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, p, v); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, NODOS, GUIAS, 0, gl.RGBA, gl.FLOAT, pos); return t; };
  textura(0); textura(1);
  let W = 1, H = 1, dpr = 1, alto = 1;
  const medir = (w, h) => {
    const x0 = w < 720 ? -0.04 * w : w * 0.36, x1 = w < 720 ? w * 1.04 : w * 1.015; const nuevoAlto = h * (w < 720 ? 0.62 : 0.86);
    const fx = w / W, fy = nuevoAlto / alto, primera = W === 1; W = w; H = h; alto = nuevoAlto;
    dpr = Math.min(devicePixelRatio || 1, 2); cv.width = w * dpr; cv.height = h * dpr; gl.viewport(0, 0, cv.width, cv.height);
    for (let g = 0; g < GUIAS; g++) {
      raiz[g] = mezcla(x0, x1, g / (GUIAS - 1));
      for (let n = 0; n < NODOS; n++) { const i = g * NODOS + n; if (primera) { pos[i * 4] = raiz[g]; pos[i * 4 + 1] = -24 + n / (NODOS - 1) * alto; } else { pos[i * 4] *= fx; pos[i * 4 + 1] = -24 + (pos[i * 4 + 1] + 24) * fy; } ant[i * 2] = pos[i * 4]; ant[i * 2 + 1] = pos[i * 4 + 1]; }
    }
    // el ancho de los mechones va con el hueco entre ellos
    const base = (x1 - x0) / MECH; for (let i = 0; i < N; i++) d2[i * 4] = anchoMech[(i / POR) | 0] * base; gl.bindBuffer(gl.ARRAY_BUFFER, b2); gl.bufferData(gl.ARRAY_BUFFER, d2, gl.STATIC_DRAW);
  };

  const dedo = { x: -9999, y: 0, vx: 0, vy: 0, vivo: 0 };
  const E = { onda: 1, ondaA: 1, corte: 1, corteA: 1, tinte: 1, mechas: 0, mechasA: 0, liso: 0, lisoA: 0, recogido: 0, recogidoA: 0, caida: 9, corteCaida: 1, de: 'cobre', a: 'cobre' };
  function fisica(dt, t) {
    const seg = alto / (NODOS - 1); const R = W < 720 ? 74 : 104; const viento = quieto ? 0 : 1;
    const cx = (raiz[0] + raiz[GUIAS - 1]) / 2;
    for (let g = 0; g < GUIAS; g++) {
      const f = g * NODOS;
      for (let n = 1; n < NODOS; n++) {
        const i = f + n, x = pos[i * 4], y = pos[i * 4 + 1], s = n / (NODOS - 1);
        let vx = (x - ant[i * 2]) * 0.955, vy = (y - ant[i * 2 + 1]) * 0.955;
        // vuelve a su sitio poco a poco, con una brisa que recorre la melena
        const des = raiz[g] + Math.sin(t * 0.5 + g * 0.05) * 9 * s * viento;
        const junta = E.recogido * Math.min(1, s * 2.6); const meta = mezcla(des, cx + (raiz[g] - cx) * 0.1, junta);
        vx += (meta - x) * (0.0016 + 0.02 * junta);
        const dx = x - dedo.x, dy = y - dedo.y, d2q = dx * dx + dy * dy;
        if (d2q < R * R * 2.2) { const q = 1 - Math.sqrt(d2q) / (R * 1.48); vx += dedo.vx * 0.2 * q + Math.sign(dx || 1) * q * 1.5 * dedo.vivo; vy += dedo.vy * 0.07 * q; }
        ant[i * 2] = x; ant[i * 2 + 1] = y; pos[i * 4] = x + limita(vx, -30, 30); pos[i * 4 + 1] = y + limita(vy, -30, 30) + 1400 * dt * dt;
      }
      for (let it = 0; it < 5; it++) {
        pos[f * 4] = raiz[g]; pos[f * 4 + 1] = -24;
        for (let n = 1; n < NODOS; n++) {
          const i = (f + n) * 4, j = i - 4; const dx = pos[i] - pos[j], dy = pos[i + 1] - pos[j + 1]; const l = Math.hypot(dx, dy) || 1; const e = (l - seg) / l;
          if (n === 1) { pos[i] -= dx * e; pos[i + 1] -= dy * e; } else { pos[i] -= dx * e * 0.5; pos[i + 1] -= dy * e * 0.5; pos[j] += dx * e * 0.5; pos[j + 1] += dy * e * 0.5; }
        }
      }
    }
    dedo.vx *= 0.8; dedo.vy *= 0.8; dedo.vivo *= 0.97;
  }
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0);
  const color = (loc, h) => gl.uniform3fv(loc, rgb(h));
  let lista = false;
  function dibuja(dt, t) {
    const v = quieto ? 1 : 1 - Math.exp(-dt * 4.2);
    for (const k2 of ['onda', 'mechas', 'liso', 'recogido']) E[k2] = mezcla(E[k2], E[`${k2}A`], v);
    if (E.corteA < E.corte) E.corte = E.corteA; else E.corte = mezcla(E.corte, E.corteA, quieto ? 1 : 1 - Math.exp(-dt * 2));
    E.tinte = Math.min(1, E.tinte + (quieto ? 1 : dt * 0.75)); E.caida += dt * 1.25;
    fisica(quieto ? 0.016 : dt, t);
    gl.activeTexture(gl.TEXTURE0); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, NODOS, GUIAS, gl.RGBA, gl.FLOAT, pos);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(u.lienzo, W, H); gl.uniform1f(u.onda, E.onda); gl.uniform1f(u.largo, 1); gl.uniform1f(u.grosor, W < 720 ? 2 : 2.3); gl.uniform1f(u.recogido, E.recogido);
    const A = TONOS[E.de], B = TONOS[E.a]; color(u.a0, A[0]); color(u.a1, A[1]); color(u.a2, A[2]); color(u.b0, B[0]); color(u.b1, B[1]); color(u.b2, B[2]); color(u.m1, E.a === 'rubio' ? '#fbe7b0' : E.a === 'malva' ? '#f3a6cf' : '#eec27a');
    gl.uniform1f(u.tinte, E.tinte); gl.uniform1f(u.mechas, E.mechas); gl.uniform1f(u.liso, E.liso);
    gl.uniform1i(u.guias, 0); gl.uniform1i(u.cae, 0); gl.uniform1f(u.corte, E.corte); gl.uniform1f(u.caida, 0);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, (TRAMOS + 1) * 2, N);
    if (E.caida < 1.3) { gl.uniform1i(u.guias, 1); gl.uniform1i(u.cae, 1); gl.uniform1f(u.corte, E.corteCaida); gl.uniform1f(u.caida, E.caida); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, (TRAMOS + 1) * 2, N); }
    if (!lista) { lista = true; caja.classList.add('viva'); }
  }
  alMedir(caja, medir);
  for (let i = 0; i < 120; i++) fisica(0.016, i * 0.016);
  const B2 = bucle(caja, dibuja);

  function corta(s) {
    s = limita(s, 0.22, 0.97); if (s >= E.corte - 0.01) return;
    gl.activeTexture(gl.TEXTURE1); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, NODOS, GUIAS, gl.RGBA, gl.FLOAT, pos); gl.activeTexture(gl.TEXTURE0);
    E.corteCaida = s; E.corte = s; E.corteA = s; E.caida = quieto ? 9 : 0;
  }

  // ---- el puntero peina; un toque sobre el pelo, corta
  let px = 0, py = 0, abajo = null;
  const donde = (e) => { const r = caja.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  seccion.addEventListener('pointermove', (e) => { const [x, y] = donde(e); if (dedo.x > -9000) { dedo.vx = limita(x - px, -60, 60); dedo.vy = limita(y - py, -60, 60); } px = dedo.x = x; py = dedo.y = y; dedo.vivo = 1; B2.pinta(); }, { passive: true });
  seccion.addEventListener('pointerleave', () => { dedo.x = -9999; });
  seccion.addEventListener('pointerdown', (e) => { abajo = donde(e); });
  seccion.addEventListener('pointerup', (e) => { if (!abajo || e.target.closest('button,a')) return; const [x, y] = donde(e); const quietoDedo = Math.hypot(x - abajo[0], y - abajo[1]) < 6; abajo = null; if (e.pointerType !== 'mouse') dedo.x = -9999; if (quietoDedo && x > raiz[0] - 10 && (y + 24) / alto < E.corte) { corta((y + 24) / alto); marca($('[data-estilo="corte"]')); } });

  // ---- los servicios
  const ficha = $('#ficha'), pide = $('#pideEsto'), tonos = $$('.tono');
  function marca(bt) { for (const x of $$('.tijera')) x.setAttribute('aria-pressed', String(x === bt)); ficha.innerHTML = '<b></b><span></span>'; ficha.firstChild.textContent = bt.dataset.nombre; ficha.lastChild.textContent = `${bt.dataset.precio} · ${bt.dataset.dura}`; encargo(pide, 'Pedir cita', bt.dataset.frase); }
  const tono = (id) => { E.de = E.a; E.a = id; E.tinte = 0; for (const x of tonos) x.setAttribute('aria-pressed', String(x.dataset.tono === id)); };
  const HACE = {
    corte: () => { if (E.corte < 0.6) E.corteA = 1; else corta(0.52); }, tinte: () => { const i = tonos.findIndex((x) => x.dataset.tono === E.a); tono(tonos[(i + 1) % tonos.length].dataset.tono); },
    mechas: () => { E.mechasA = E.mechasA ? 0 : 1; }, keratina: () => { const l = !E.lisoA; E.lisoA = l ? 1 : 0; E.ondaA = l ? 0.04 : 1; }, recogido: () => { E.recogidoA = E.recogidoA ? 0 : 1; if (E.recogidoA) E.corteA = 1; },
  };
  for (const x of $$('.tijera')) x.addEventListener('click', () => { HACE[x.dataset.estilo](); marca(x); B2.pinta(); });
  for (const x of tonos) x.addEventListener('click', () => { tono(x.dataset.tono); marca($('[data-estilo="tinte"]')); B2.pinta(); });
  if (new URLSearchParams(location.search).has('prueba')) window.MELENA = { E, corta };
}
arranca();
