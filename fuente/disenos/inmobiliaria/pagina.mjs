// Inmobiliaria Portal 9 · el cartel de «Se vende». La portada es el cartel y, delante, la maqueta de la casa sin techo: se mueve la
// hora y se ve por dónde entra el sol, que es lo que nadie sabe de un piso hasta que vive en él.
import { PISOS, muros } from './pisos.js';
const n2 = (v) => +v.toFixed(2);
// el plano a línea, dibujado con los mismos datos que la maqueta
function plano(p) {
  const ms = muros(p), W = Math.max(...p.salas.map((s) => s[1] + s[3])), D = Math.max(...p.salas.map((s) => s[2] + s[4])), M = .5; const g = { fachada: '', tabique: '', pretil: '', vidrio: '', puerta: '' };
  for (const m of ms) { const pt = (k) => (m.eje === 'x' ? `${n2(k)} ${n2(m.c)}` : `${n2(m.c)} ${n2(k)}`); let a = m.a; for (const h of m.h) { g[m.tipo] += `M${pt(a)}L${pt(h.a)}`; if (h.tipo !== 'p') g.vidrio += `M${pt(h.a)}L${pt(h.b)}`; else if (m.tipo === 'tabique' && h.b - h.a < 1) { const w = h.b - h.a, o = (k, f) => (m.eje === 'x' ? `${n2(k)} ${n2(m.c + f)}` : `${n2(m.c + f)} ${n2(k)}`); g.puerta += `M${o(h.a, 0)}L${o(h.a, -w)}A${n2(w)} ${n2(w)} 0 0 ${m.eje === 'x' ? 1 : 0} ${o(h.b, 0)}`; } a = h.b; } g[m.tipo] += `M${pt(a)}L${pt(m.b)}`; }
  return `<svg class="plano" viewBox="${-M} ${-M} ${n2(W + 2 * M)} ${n2(D + 2 * M)}" role="img" aria-label="Plano de la vivienda: ${p.salas.map((s) => s[0].toLowerCase()).join(', ')}"><path class="pl-puerta" d="${g.puerta}"/><path class="pl-pretil" d="${g.pretil}"/><path class="pl-tabique" d="${g.tabique}"/><path class="pl-vidrio" d="${g.vidrio}"/><path class="pl-fachada" d="${g.fachada}"/></svg>`;
}
export default (h) => {
  const { esc, serv, pedir, c } = h; const el = (n) => `${n.startsWith('Casa') ? 'la' : 'el'} ${n[0].toLowerCase()}${n.slice(1)}`; const p0 = PISOS[0];
  return {
    color: '#ffd400', clase: 'portal',
    cabecera: h.cabecera({ marca: '<b>9</b><span>Portal 9</span>', enlaces: [['casas', 'Casas'], ['vender', 'Vender la tuya'], ['preguntas', 'Preguntas'], ['visita', 'La oficina']] }),
    principal: `
<section class="cartel" id="cartel" aria-label="Las casas en venta y alquiler, en maqueta">
  <div class="wrap cartel-rejilla">
    <h1 id="titular">${esc(p0.cartel)}</h1>
    <div class="maqueta lienzo" id="maqueta">${h.reserva('maqueta', true)}</div>
    <div class="mandos">
      <div class="cuales" role="group" aria-label="Elige una casa">${PISOS.map((p, i) => `<button type="button" data-piso="${p.id}" aria-pressed="${!i}">${p.corto}</button>`).join('')}</div>
      <p class="ficha"><b id="fPrecio">${esc(p0.precio)}</b><span id="fDatos">${p0.m2} m² en la ${esc(p0.calle)}. ${esc(p0.dice)}.</span></p>
      <div class="hora"><label for="hora">El sol a las <output id="fHora" for="hora">${p0.hora}:00</output></label><input type="range" id="hora" min="7" max="21" step="0.25" value="${p0.hora}"><p id="fSol" aria-live="polite">Mueve la hora y mira por dónde entra.</p></div>
      ${pedir('Quiero verlo', `Quiero ver ${el(serv(p0.serv).nombre)}`, 'btn', true).replace('<button', '<button id="verlo"')}
    </div>
  </div>
</section>

<section class="casas" id="casas" aria-labelledby="t1">
  <div class="wrap">
    <h2 id="t1">Cuatro casas. Las hemos medido todas.</h2>
    <ul class="lista-casas">
      ${PISOS.map((p) => `<li><button type="button" class="ver-plano" data-ir="${p.id}" aria-label="Ver la maqueta: ${esc(p.corto.toLowerCase())} de la ${esc(p.calle)}">${plano(p)}</button><div class="casa-dice"><h3>${esc(p.corto)}, ${esc(p.calle)}</h3><p class="casa-precio">${esc(p.precio)}</p><p>${p.m2} m². ${esc(p.dice)}. Certificado energético: ${p.letra}.</p>${pedir('Pedir visita', `Quiero ver ${el(serv(p.serv).nombre)}`, 'enlace')}</div></li>`).join('\n      ')}
    </ul>
  </div>
</section>

<section class="vender" id="vender" aria-labelledby="t2">
  <div class="wrap vender-rejilla">
    <h2 id="t2">¿Cuánto vale la tuya?</h2>
    <div>
      <p class="grande">${esc(c.vender.p)}</p>
      <ol class="pasos">${c.vender.pasos.map(([a, b]) => `<li><b>${esc(a)}</b><span>${esc(b)}</span></li>`).join('')}</ol>
      ${pedir('Pedir la valoración', 'Quiero cita para valorar mi piso', 'btn btn-neg')}
    </div>
  </div>
</section>

<section class="gente" id="equipo" aria-labelledby="t3">
  <div class="wrap">
    <h2 id="t3">Quién te abre la puerta</h2>
    <ul class="llaves">${h.quien.map((p) => `<li><button type="button" data-chat data-texto="Quiero cita con ${esc(p.nombre)}"><svg viewBox="0 0 120 48" aria-hidden="true"><path d="M24 4a20 20 0 1 0 19 26h31l6-6 6 6 6-6 6 6h10l8-8-8-8H43A20 20 0 0 0 24 4zm-6 14a6 6 0 1 1 0 12 6 6 0 0 1 0-12z"/></svg><b>${esc(p.nombre)}</b><span>${esc(p.texto)}</span></button></li>`).join('')}</ul>
  </div>
</section>

<section class="dudas" id="preguntas" aria-labelledby="t4">
  <div class="wrap dudas-rejilla"><h2 id="t4">Antes de firmar nada</h2>${h.faqHtml()}</div>
</section>

<section class="oficina" id="visita" aria-labelledby="t5">
  <div class="wrap oficina-rejilla">
    <h2 id="t5">${esc(h.calle)}, en la esquina</h2>
    <div>${h.horarioHtml()}<div class="acciones">${pedir('Pedir una visita', 'Quiero pedir cita', 'btn btn-neg', true)}<a class="btn btn-2" href="${h.maps}" target="_blank" rel="noopener">Cómo llegar</a></div></div>
  </div>
</section>`,
  };
};
