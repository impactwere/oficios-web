// La graduación. El desenfoque es de verdad (filtro de la proyección); cada respuesta prueba una lente y se queda la buena.
// En el optotipo, un cristal sigue al puntero y enfoca por donde pasa. En las gafas, los cristales amplían lo que hay detrás.
import { $, $$, encargo, limita, mezcla, quieto } from '../comun/pieza.js';

function gabinete() {
  const pro = $('#proyeccion'), mando = $('#mando'), listo = $('#listo'), preg = $('#pregunta'), lentes = $$('#lentes button'); if (!pro) return;
  // cuatro pasos: [desenfoque con la 1, con la 2]. La buena es la menor; el último par es el rojo y verde (duocromo)
  const PASOS = [[7, 13], [9, 4.5], [2.4, 5.5], [3, 1]]; const TEXTO = ['¿Ves mejor con la uno o con la dos?', '¿Y ahora?', '¿La uno… o la dos?', '¿Dónde se ven más negras las letras, en el rojo o en el verde?'];
  let paso = 0, foco = 11, meta = 11, prueba = 0, id = 0;
  const pinta = () => { foco = quieto ? meta : mezcla(foco, meta, 0.13); if (Math.abs(foco - meta) < 0.03) foco = meta; pro.style.filter = foco > 0.05 ? `blur(${(foco * Math.max(0.55, innerWidth / 1440)).toFixed(2)}px)` : ''; id = foco !== meta ? requestAnimationFrame(pinta) : 0; };
  const enfoca = (v) => { meta = v; if (!id) id = requestAnimationFrame(pinta); };
  function pon() { preg.textContent = TEXTO[paso]; pro.classList.toggle('duo', paso === 3); lentes.forEach((b, i) => { b.firstChild.textContent = paso === 3 ? ['Rojo', 'Verde'][i] : String(i + 1); b.className = paso === 3 ? ['b-rojo', 'b-verde'][i] : ''; }); enfoca((PASOS[paso][0] + PASOS[paso][1]) / 2); }
  lentes.forEach((b, i) => {
    const mira = () => { clearTimeout(prueba); enfoca(PASOS[paso][i]); }; const deja = () => { prueba = setTimeout(() => enfoca((PASOS[paso][0] + PASOS[paso][1]) / 2), 120); };
    b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') mira(); }); b.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') deja(); }); b.addEventListener('focus', mira); b.addEventListener('blur', deja);
    b.addEventListener('click', () => { clearTimeout(prueba); const mejor = Math.min(...PASOS[paso]); enfoca(mejor); paso++; if (paso < PASOS.length) { const p = paso; setTimeout(() => { if (paso === p) pon(); }, 520); } else fin(true); });
  });
  function fin(con) { clearTimeout(prueba); paso = PASOS.length; pro.classList.remove('duo'); enfoca(0); mando.hidden = true; listo.hidden = false; $('#gabinete').classList.add('claro'); if (con) $('.btn', listo).focus({ preventScroll: true }); }
  $('#ya').addEventListener('click', () => fin(true)); $('#otra').addEventListener('click', () => { paso = 0; mando.hidden = false; listo.hidden = true; $('#gabinete').classList.remove('claro'); pon(); lentes[0].focus({ preventScroll: true }); });
  if (quieto) fin(false); else { pro.style.filter = `blur(${11 * Math.max(0.55, innerWidth / 1440)}px)`; pon(); }
  // quien baja sin contestar no se queda con la portada borrosa
  addEventListener('scroll', () => { if (paso < PASOS.length && scrollY > innerHeight * 0.7) fin(false); }, { passive: true });
}

function gafas() {
  const m = $('#mesaGafas'), img = $('img', m); if (!img) return; const l = document.createElement('div'); l.className = 'lupa'; m.append(l); let x = 0, y = 0, X = 0, Y = 0, id = 0, dentro = false;
  const pinta = () => { x = mezcla(x, X, 0.22); y = mezcla(y, Y, 0.22); const r = m.getBoundingClientRect(), n = l.offsetWidth / 2, z = 1.9; l.style.transform = `translate(${x - n}px,${y - n}px)`; l.style.backgroundImage = `url("${img.currentSrc}")`; const ir = img.getBoundingClientRect(), k = Math.max(ir.width / img.naturalWidth, ir.height / img.naturalHeight), w = img.naturalWidth * k * z, h = img.naturalHeight * k * z, py = parseFloat(getComputedStyle(img).objectPosition.split(' ')[1]) / 100 || 0.5; l.style.backgroundSize = `${w}px ${h}px`; const ox = (ir.width - img.naturalWidth * k) / 2, oy = (ir.height - img.naturalHeight * k) * py; l.style.backgroundPosition = `${n - (x - (ir.left - r.left) - ox) * z}px ${n - (y - (ir.top - r.top) - oy) * z}px`; id = dentro || Math.abs(x - X) > 0.5 ? requestAnimationFrame(pinta) : 0; };
  const va = (e) => { const r = m.getBoundingClientRect(); X = limita(e.clientX - r.left, 0, r.width); Y = limita(e.clientY - r.top, 0, r.height); if (!dentro) { x = X; y = Y; dentro = true; m.classList.add('con-lupa'); } if (!id) id = requestAnimationFrame(pinta); };
  m.addEventListener('pointermove', va, { passive: true }); m.addEventListener('pointerdown', va, { passive: true }); m.addEventListener('pointerleave', () => { dentro = false; m.classList.remove('con-lupa'); });
}

// el optotipo: la fila que se mira se enfoca y las demás se van un poco
function optotipo() {
  const filas = $$('.optotipo li'); const ol = $('.optotipo ol'); for (const f of filas) { const si = () => { ol.classList.add('mirando'); f.classList.add('foco'); }, no = () => { ol.classList.remove('mirando'); f.classList.remove('foco'); }; f.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') si(); }); f.addEventListener('pointerleave', no); f.addEventListener('focusin', si); f.addEventListener('focusout', no); }
}
gabinete(); optotipo(); gafas(); void encargo;
