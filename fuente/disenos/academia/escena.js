// La frase cambia de lengua: cada línea se estira hasta llenar el ancho (eje «wdth» de la letra), y al pasar el puntero se
// ensancha donde lo tocas. Debajo, una prueba de nivel que sube un peldaño con cada acierto.
import { $, $$, alMedir, bucle, encargo, limita, mezcla, quieto } from '../comun/pieza.js';

const FRASES = {
  en: { abre: '“', l: ['I’ve been', 'meaning to', 'learn this', 'for years'] }, fr: { abre: '«', l: ['Ça fait', 'des années', 'que je veux', 'm’y mettre'] },
  de: { abre: '„', l: ['Das wollte', 'ich schon', 'seit Jahren', 'lernen'] }, es: { abre: '«', l: ['Llevo años', 'queriendo', 'aprender', 'esto'] },
};
function frase() {
  const sec = $('#frase'), dicho = $('#dicho'), abre = $('.abre', sec), bots = $$('.lenguas button'); const orden = ['en', 'fr', 'de', 'es']; let lengua = 'en', espera = 0, mano = false, W = 1, letras = []; const raton = { x: -1, y: -1, f: 0 };
  // mide cada línea a 100 % de ancho y calcula cuerpo y anchura para que llene la caja
  function monta() {
    const { l } = FRASES[lengua]; dicho.lang = lengua; dicho.setAttribute('role', 'img'); dicho.setAttribute('aria-label', l.join(' ')); dicho.textContent = ''; letras = [];
    for (const t of l) { const s = document.createElement('span'); s.setAttribute('aria-hidden', 'true'); const fila = []; for (const ch of t) { const i = document.createElement('i'); i.textContent = ch === ' ' ? '\u00a0' : ch; if (ch === ' ') i.style.paddingRight = '.09em'; s.append(i); fila.push({ i, w: 100 }); } dicho.append(s); letras.push({ s, fila, base: 100 }); }
    // un bloque justificado, como un cartel: con una anchura de letra común, cada línea tiene el cuerpo que la hace llenar la
    // caja; se busca la anchura con la que las cuatro líneas suman justo el alto
    const alto = dicho.clientHeight, REN = 0.82; dicho.style.fontSize = '100px'; const anchos = (w) => { dicho.style.fontStretch = `${w}%`; return letras.map((L) => L.s.offsetWidth); }; const suma = (w) => anchos(w).reduce((s, x) => s + (W / x) * 100 * REN, 0);
    let a = 62, b = 125; for (let k = 0; k < 7; k++) { const m = (a + b) / 2; if (suma(m) > alto) a = m; else b = m; } const w = (a + b) / 2, an = anchos(w), cabe = Math.min(1, alto / suma(w)); dicho.style.fontStretch = '';
    letras.forEach((L, k) => { const fs = (W / an[k]) * 100 * cabe * 0.995; L.s.style.fontSize = `${fs.toFixed(1)}px`; L.s.style.lineHeight = `${(fs * REN).toFixed(1)}px`; L.s.style.height = `${(fs * REN).toFixed(1)}px`; L.base = w; for (const f of L.fila) { f.w = quieto ? w : 62; f.i.style.fontStretch = `${f.w}%`; } });
  }
  function pon(k) { lengua = k; sec.dataset.idioma = k; abre.textContent = FRASES[k].abre; for (const b of bots) b.setAttribute('aria-pressed', String(b.dataset.l === k)); monta(); B.pinta(); }
  const B = bucle(sec, (dt) => {
    if (!quieto && !mano) { espera += dt; if (espera > 4.4) { espera = 0; pon(orden[(orden.indexOf(lengua) + 1) % 4]); } }
    raton.f = mezcla(raton.f, raton.x < 0 ? 0 : 1, 0.12); const v = quieto ? 1 : 1 - Math.exp(-dt * 8);
    for (const L of letras) { // lo que gana una letra lo ceden las demás: la línea mide siempre lo mismo
      const r = L.s.getBoundingClientRect(); const cerca = raton.f > 0.02 && raton.y > r.top - 6 && raton.y < r.bottom + 6; let suma = 0; const n = L.fila.length; const pesos = L.fila.map((f, i) => { const cx = r.left + ((i + 0.5) / n) * r.width; const p = cerca ? Math.exp(-(((raton.x - cx) / (r.width / 5)) ** 2)) : 0; suma += p; return p; });
      L.fila.forEach((f, i) => { const m = cerca ? limita(L.base + (pesos[i] - suma / n) * 75 * raton.f, 62, 125) : L.base; if (Math.abs(m - f.w) > 0.15) { f.w = mezcla(f.w, m, v); f.i.style.fontStretch = `${f.w.toFixed(1)}%`; } });
    }
  });
  alMedir(dicho, (w) => { if (Math.abs(w - W) < 2) return; W = w; monta(); }); document.fonts.ready.then(() => { W = dicho.clientWidth; monta(); });
  for (const b of bots) b.addEventListener('click', () => { mano = true; pon(b.dataset.l); }); sec.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { raton.x = e.clientX; raton.y = e.clientY; } }, { passive: true }); sec.addEventListener('pointerleave', () => { raton.x = -1; });
}

const PREGUNTAS = [
  ['She * from Lyon.', ['are', 'is', 'be'], 1], ['We * to Rome last summer.', ['went', 'have gone', 'go'], 0], ['If it rains, we * at home.', ['stayed', 'would stay', 'will stay'], 2],
  ['By the time I arrived, the film *.', ['had started', 'has started', 'was start'], 0], ['Hardly * the house when it began to pour.', ['I had left', 'had I left', 'I left'], 1], ['The plan fell *, so we had to improvise.', ['over', 'off', 'through'], 2],
];
const NIVELES = [['Empiezas de cero', 'Nivel A1. El mejor sitio para empezar: nadie en tu grupo sabrá más que tú.'], ['Andas por el A2', 'Te defiendes con lo básico. Toca soltarse a hablar.'], ['Andas por el A2, camino del B1', 'Entiendes bastante más de lo que dices. Eso se arregla hablando.'], ['Andas por el B1', 'Puedes viajar y trabajar con apuros. El B2 está más cerca de lo que crees.'], ['Andas por el B2', 'Es el nivel que piden casi todos los títulos. David te dice cuál te conviene.'], ['Andas por el C1', 'Hablas muy bien. Falta pulir lo que solo se aprende con una nativa.'], ['Andas por el C1 alto', 'Seis de seis. Ven a la prueba y miramos si te presentas al C2.']];
function test() {
  const caja = $('#test'), hueco = $('#hueco'), res = $('#respuestas'), ver = $('#veredicto'), pasos = $$('.escalera li'); let i = 0, bien = 0;
  function pon() { const [t, ops] = PREGUNTAS[i]; const [a, b] = t.split('*'); hueco.textContent = ''; hueco.append(a, document.createElement('u'), b); res.textContent = ''; ops.forEach((o, k) => { const bt = document.createElement('button'); bt.type = 'button'; bt.textContent = o; bt.addEventListener('click', () => responde(k)); res.append(bt); }); }
  function responde(k) {
    const [, ops, ok] = PREGUNTAS[i]; const acierta = k === ok; const u = $('u', hueco); u.textContent = ops[ok]; u.className = acierta ? 'si' : 'no'; for (const [j, b] of [...res.children].entries()) { b.disabled = true; if (j === ok) b.className = 'si'; else if (j === k) b.className = 'no'; } if (acierta) { pasos[bien].classList.add('sube'); bien++; }
    setTimeout(() => { i++; if (i < PREGUNTAS.length) { const foco = caja.contains(document.activeElement); pon(); if (foco) res.firstChild.focus({ preventScroll: true }); } else fin(); }, acierta ? 850 : 1500);
  }
  function fin() { hueco.hidden = res.hidden = true; ver.hidden = false; const [t, p] = NIVELES[bien]; const v = $('#veredictoTexto'); v.textContent = ''; const b = document.createElement('b'); b.textContent = t; v.append(b, ` ${p}`); encargo($('.btn', ver), 'Reservar la prueba completa', 'Prueba de nivel'); b.tabIndex = -1; b.focus({ preventScroll: true }); }
  $('#otra').addEventListener('click', () => { i = bien = 0; for (const p of pasos) p.classList.remove('sube'); hueco.hidden = res.hidden = false; ver.hidden = true; pon(); res.firstChild.focus({ preventScroll: true }); }); pon();
}
frase(); test();
