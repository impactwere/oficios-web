// Talleres Motor Henares · el precio, antes que la llave. Un motor que gira, se despieza y enseña qué se toca en cada trabajo,
// con lo que cuesta escrito en grande detrás.
const ORDEN = [
  ['aceite', 'Aceite y filtro nuevos, y a por otros quince mil. Lo hace Manolo mientras esperas.'],
  ['revision', 'Lo que dice el libro del fabricante, con aceite y filtros. No pierdes la garantía.'],
  ['diagnosis', 'Se enciende un testigo y nadie sabe por qué. Dani conecta la máquina y te dice qué es antes de cambiar nada.'],
  ['aire', 'Revisión y carga de gas. Mejor en mayo que en la primera ola de calor.'],
  ['frenos', 'Pastillas nuevas y discos revisados. Si chirría al frenar, no lo dejes para el mes que viene.'],
  ['neumaticos', 'Montaje, equilibrado y alineación. Las gomas van aparte, y te damos precio de varias marcas.'],
  ['preitv', 'Repasamos todo lo que miran en la ITV. Si algo falla, te enteras aquí y no allí.'],
];
export default (h) => {
  const { esc, serv, precio, dura, pedir, frase } = h;
  const cifra = (s) => precio(s).replace(/^desde\s*/, '');
  return {
    color: '#d2d2cc', clase: 'henares',
    cabecera: h.cabecera({ marca: '<span>Motor Henares</span>', enlaces: [['obra', 'Servicios y precios'], ['equipo', 'Manolo y Dani'], ['preguntas', 'Preguntas'], ['visita', 'Cómo llegar']] }),
    principal: `
<section class="obra" id="obra" aria-label="Servicios y precios">
  <div class="nave">
    <p class="cifra" id="cifra" aria-hidden="true"></p>
    <div class="lienzo" id="motor">${h.reserva('motor', true)}</div>
    <div class="wrap fichas">
      <article class="trabajo activa portada">
        <h1>El precio, antes que la llave</h1>
        <p>Taller multimarca en el Polígono del Henares, en Guadalajara. Presupuesto cerrado y por escrito antes de tocar tu coche.</p>
        <div class="acciones">${pedir('Pedir cita por WhatsApp', '', 'btn', true)}<button type="button" class="btn btn-2 gas" id="gas">Mantén para acelerar</button></div>
      </article>
      ${ORDEN.map(([id, p]) => { const s = serv(id); return `<article class="trabajo" data-cifra="${esc(cifra(s))}" id="s-${id}">
        <h2>${esc(s.nombre.replace(' electrónica', '').replace('Revisión y mantenimiento', 'Revisión').replace('Cambio de aceite y filtro', 'Cambio de aceite'))}</h2>
        <p>${esc(p)}</p>
        <p class="dato"><b>${esc(precio(s))}</b> ${esc(dura(s))}</p>
        ${pedir('Pedir cita', frase(s), 'btn')}
      </article>`; }).join('\n      ')}
    </div>
    <nav class="indice" aria-label="Ir a un servicio"><ol>${ORDEN.map(([id], i) => `<li><a href="#s-${id}" data-paso="${i + 1}">${esc(serv(id).nombre.replace(/ (electrónica|acondicionado|y mantenimiento)$/, '').replace('Cambio de aceite y filtro', 'Aceite'))}</a></li>`).join('')}</ol></nav>
  </div>
</section>

<section class="dos" id="equipo" aria-labelledby="t2">
  <h2 id="t2" class="oculto">Manolo y Dani</h2>
  <article>
    <div class="dos-foto">${h.foto('f180762', 'Pinza de freno roja montada sobre un disco nuevo', { sizes: '(max-width: 899px) 100vw, 50vw' })}</div>
    <div class="dos-texto"><h3>Manolo</h3><p>Lo que se desgasta: revisión, aceite, frenos y neumáticos.</p>${pedir('Pedir con Manolo', 'Quiero cita con Manolo', 'btn')}</div>
  </article>
  <article>
    <div class="dos-foto">${h.foto('f194394740', 'Un mecánico hace la diagnosis con un portátil junto al motor abierto', { sizes: '(max-width: 899px) 100vw, 50vw' })}</div>
    <div class="dos-texto"><h3>Dani</h3><p>Lo que no se ve: electrónica, diagnosis y aire acondicionado.</p>${pedir('Pedir con Dani', 'Quiero cita con Dani', 'btn')}</div>
  </article>
</section>

<section class="dudas" id="preguntas" aria-labelledby="t3">
  <div class="wrap dudas-rejilla"><h2 id="t3">Antes de dejarnos las llaves</h2>${h.faqHtml()}</div>
</section>

<section class="visita" id="visita" aria-labelledby="t4">
  <div class="visita-foto">${h.foto('f14922901', 'Nave del taller con coches subidos en los elevadores', { sizes: '100vw' })}</div>
  <div class="wrap dudas-rejilla">
    <h2 id="t4">Polígono del Henares</h2>
    <div>${h.horarioHtml()}
    <div class="acciones">${pedir('Pedir cita por WhatsApp', '', 'btn', true)}<a class="btn btn-2" href="${h.maps}" target="_blank" rel="noopener">Cómo llegar</a></div></div>
  </div>
</section>`,
  };
};
