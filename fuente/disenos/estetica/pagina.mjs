// Centro de Estética Lirio · un lirio. Todo gira alrededor de la flor: se abre al bajar y los ocho cuidados quedan en corona.
export default (h) => {
  const { c, esc, serv, precio, dura, pedir, frase } = h;
  // el orden es el de la corona, empezando arriba a la derecha y girando
  const corona = ['limpieza', 'masaje', 'manicura', 'pedicura', 'cera', 'laser', 'cejas', 'pestanas'].map(serv);
  return {
    color: '#cbd9c7', clase: 'lirio',
    cabecera: h.cabecera({ marca: '<span>Lirio</span>', enlaces: [['flor', 'Tratamientos'], ['bonos', 'Bonos'], ['equipo', 'Equipo'], ['visita', 'Cómo llegar']] }),
    principal: `
<section class="flor" id="flor" aria-labelledby="t1">
  <div class="flor-fija">
    <div class="lienzo" id="lirio">${h.reserva('lirio', true)}</div>
    <div class="wrap flor-hola">
      <h1 id="t1">Un rato para ti, en la calle Mayor</h1>
      <p>Centro de estética en Guadalajara. Escribe qué quieres y qué día, y te damos las horas libres.</p>
      ${pedir('Pedir cita por WhatsApp', '', 'btn', true)}
    </div>
    <h2 class="oculto">Tratamientos y precios</h2>
    <ul class="corona">
      ${corona.map((s, i) => `<li class="cuidado c${i + 1}"><button type="button" data-chat data-texto="${esc(frase(s))}"><b>${esc(s.nombre)}</b><span>${esc(precio(s))} · ${esc(dura(s))}</span></button></li>`).join('\n      ')}
    </ul>
  </div>
</section>

<section class="calma" aria-labelledby="t2">
  <div class="petalo petalo-1">${h.foto('f1795664', 'Una clienta con mascarilla facial mientras la esteticista se la aplica con pincel', { sizes: '(max-width: 899px) 90vw, 46vw' })}</div>
  <div class="calma-texto">
    <h2 id="t2">Solo te ofrecemos horas en las que cabe de verdad</h2>
    <p>Un lifting de pestañas dura una hora; unas cejas, veinte minutos. El asistente lo sabe, mira la agenda de cada una y te recuerda la cita el día antes.</p>
  </div>
</section>

<section class="bonos" id="bonos" aria-labelledby="t3">
  <div class="wrap">
    <h2 id="t3">Si vas a venir más de una vez</h2>
    <div class="bonos-dos">
      <p class="bono"><b>5</b><span>sesiones de láser o de masaje, con un <strong>10 %</strong> menos</span></p>
      <p class="bono"><b>10</b><span>sesiones de láser o de masaje, con un <strong>15 %</strong> menos</span></p>
    </div>
    <p class="bonos-pie">Y para regalar, una tarjeta de cualquier importe o de un tratamiento concreto.</p>
    ${pedir('Preguntar por un bono', '¿Tenéis bonos?', 'btn')}
  </div>
</section>

<section class="ellas" id="equipo" aria-labelledby="t4">
  <div class="wrap">
    <h2 id="t4">Lucía, Irene y Noelia</h2>
    <ul>
      ${h.quien.map((p) => `<li><button type="button" data-chat data-texto="Quiero cita con ${esc(p.nombre)}"><b>${esc(p.nombre)}</b><em>${esc(p.rolWeb)}</em><span>${esc(p.texto)}</span></button></li>`).join('\n      ')}
    </ul>
  </div>
  <div class="ellas-fotos">
    <div class="petalo petalo-2">${h.foto('f16699811', 'Masaje con aceite en el hombro de una clienta', { sizes: '(max-width: 899px) 50vw, 26vw' })}</div>
    <div class="petalo petalo-3">${h.foto('f102310929', 'Mano con manicura francesa recién hecha', { sizes: '(max-width: 899px) 50vw, 20vw' })}</div>
  </div>
</section>

<section class="dudas" id="preguntas" aria-labelledby="t5">
  <div class="wrap"><h2 id="t5">Antes de venir</h2>${h.faqHtml()}</div>
</section>

<section class="puerta" id="visita" aria-labelledby="t6">
  <div class="wrap">
    <h2 id="t6">${esc(h.calle)}, ${esc(h.n.ciudad)}</h2>
    ${h.horarioHtml()}
    <div class="acciones">${pedir('Pedir mi cita', '', 'btn', true)}<a class="btn btn-2" href="${h.maps}" target="_blank" rel="noopener">Cómo llegar</a></div>
  </div>
</section>`,
  };
};
