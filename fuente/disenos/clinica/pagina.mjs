// Centro de Salud Integral Alcarria · una sola línea bermellón. El titular es la lista de las cuatro consultas, y la línea
// dibuja la que miras: un pie, una cabeza, una pera o una voz.
const LINEA = {
  andres: ['pie', 'Podología'], sonia: ['cabeza', 'Psicología'], laura: ['pera', 'Nutrición'], ines: ['voz', 'Logopedia'],
};
export default (h) => {
  const { esc, precio, dura, pedir, frase, serv, n } = h;
  const suyos = (id) => n.profesionales.find((p) => p.id === id).servicios.map(serv);
  return {
    color: '#ffffff', clase: 'alcarria',
    cabecera: h.cabecera({ marca: '<span>Alcarria</span>', enlaces: [['consultas', 'Consultas y precios'], ['primera', 'La primera vez'], ['preguntas', 'Preguntas'], ['visita', 'Cómo llegar']] }),
    principal: `
<section class="linea" id="linea" aria-labelledby="t1">
  <div class="trazo" id="trazo"><canvas aria-hidden="true"></canvas></div>
  <div class="wrap linea-texto">
    <h1 id="t1" aria-label="Podología, psicología, nutrición y logopedia en Guadalajara">
      ${h.quien.map((p, i) => `<a href="#c-${p.id}" data-forma="${LINEA[p.id][0]}"${i ? '' : ' class="mira"'}>${LINEA[p.id][1]}</a>`).join('\n      ')}
    </h1>
    <div class="linea-pie">
      <p>Cuatro consultas en el mismo piso de la calle Toledo, en Guadalajara. Escribe qué necesitas y qué día te viene bien.</p>
      ${pedir('Pedir cita por WhatsApp', '', 'btn', true)}
    </div>
  </div>
</section>

<section class="consultas" id="consultas" aria-labelledby="t2">
  <h2 id="t2" class="oculto">Consultas y precios</h2>
  ${h.quien.map((p) => `<article class="consulta" id="c-${p.id}">
    <div class="wrap rejilla">
      <svg class="signo" viewBox="0 0 400 400" data-signo="${LINEA[p.id][0]}" aria-hidden="true"><path/></svg>
      <div class="consulta-quien"><h3>${LINEA[p.id][1]}</h3><p>Con ${esc(p.nombre)}. ${esc(p.texto)}</p></div>
      <ul>${suyos(p.id).map((s) => `<li><button type="button" data-chat data-texto="${esc(frase(s))}"><b>${esc(s.nombre)}</b><span>${esc(s.detalle)}</span><span class="t">${esc(dura(s))}</span><span class="p">${esc(precio(s))}</span></button></li>`).join('')}</ul>
    </div>
  </article>`).join('\n  ')}
</section>

<section class="primera" id="primera" aria-labelledby="t3">
  <div class="wrap rejilla">
    <h2 id="t3">La primera vez, ven como estés</h2>
    <p>Lo que hables en consulta es confidencial. Y si no sabes con quién pedir, cuéntale al asistente qué te pasa y te pone con quien toca.</p>
    <div class="primera-foto">${h.foto('f123205220', 'Sala de espera del centro con sillones junto a la ventana', { sizes: '(max-width: 899px) 100vw, 66vw' })}</div>
    <div class="primera-foto2">${h.foto('f186273778', 'La nutricionista sostiene una tabla con naranjas y manzana cortadas', { sizes: '(max-width: 899px) 60vw, 30vw' })}</div>
  </div>
</section>

<section class="dudas" id="preguntas" aria-labelledby="t4">
  <div class="wrap rejilla"><h2 id="t4">Preguntas</h2>${h.faqHtml()}</div>
</section>

<section class="visita" id="visita" aria-labelledby="t5">
  <div class="wrap rejilla">
    <h2 id="t5">Calle Toledo, primer piso</h2>
    <div class="visita-datos">${h.horarioHtml()}
    <div class="acciones">${pedir('Pedir cita por WhatsApp', '', 'btn', true)}<a class="btn btn-2" href="${h.maps}" target="_blank" rel="noopener">Cómo llegar</a></div></div>
  </div>
</section>`,
  };
};
