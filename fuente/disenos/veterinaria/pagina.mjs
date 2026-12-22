// Clínica Veterinaria Huellas · un prado con tres animales de barro y una pelota.
export default (h) => {
  const { esc, precio, dura, pedir, frase, servicios } = h;
  const para = (s) => (s.id === 'peluqueria' ? 'perro' : ['consulta', 'desparasitacion', 'esterilizacion'].includes(s.id) ? 'perro gato conejo' : 'perro gato');
  return {
    color: '#2f7a3f', clase: 'huellas',
    cabecera: h.cabecera({ marca: '<span>Huellas</span>', enlaces: [['servicios', 'Servicios y precios'], ['etapas', 'Por edad'], ['equipo', 'Equipo'], ['visita', 'Cómo llegar']] }),
    principal: `
<section class="prado" aria-labelledby="t1">
  <div class="lienzo" id="prado">${h.reserva('prado', true)}</div>
  <div class="wrap prado-texto">
    <h1 id="t1">Alguien tiene que pedirles la cita</h1>
    <p>Clínica veterinaria en Guadalajara para perros, gatos y exóticos pequeños. Escribe qué le pasa y te damos las horas libres.</p>
    ${pedir('Pedir cita por WhatsApp', '', 'btn', true)}
    <p class="pista">Toca la hierba y lánzales la pelota.</p>
  </div>
</section>

<section class="servicios" id="servicios" aria-labelledby="t2">
  <div class="wrap">
    <h2 id="t2">¿A quién traes?</h2>
    <div class="quien-viene" role="group" aria-label="Elige tu animal">
      <button type="button" data-para="perro" aria-pressed="true" data-nota="Con Sergio o con Paula, y la peluquería con Rocío.">Un perro</button>
      <button type="button" data-para="gato" aria-pressed="false" data-nota="Paula es la de los gatos. Si lo prefieres, también te ve Sergio.">Un gato</button>
      <button type="button" data-para="conejo" aria-pressed="false" data-nota="Paula atiende conejos, hurones, cobayas y aves pequeñas. Para reptiles, pregúntanos antes.">Un conejo o parecido</button>
    </div>
    <p class="nota" id="quienNota" aria-live="polite">Con Sergio o con Paula, y la peluquería con Rocío.</p>
    <ul class="lista" data-para="perro">
      ${servicios.map((s) => `<li data-para="${para(s)}"><button type="button" data-chat data-texto="${esc(frase(s))}"><b>${esc(s.nombre)}</b><span>${esc(s.detalle)}</span><span class="t">${esc(dura(s))}</span><span class="p">${esc(precio(s))}</span></button></li>`).join('\n      ')}
    </ul>
  </div>
  <div class="rastro" data-pasos="15" aria-hidden="true"></div>
</section>

<section class="etapas" id="etapas" aria-labelledby="t3">
  <div class="lienzo" id="abuelo">${h.reserva('abuelo')}</div>
  <div class="wrap etapas-texto">
    <h2 id="t3">Lo que necesita según cumple años</h2>
    <label for="edad">Tu perro tiene <output id="edadDice" for="edad">2 meses</output></label>
    <input type="range" id="edad" min="0.16" max="15" step="0.02" value="0.16">
    <div class="edad-dice" aria-live="polite"><h3 id="edadTitulo">Cachorro</h3><p id="edadTexto">Primera consulta, desparasitación, plan de vacunas y microchip con su pasaporte.</p></div>
    <button type="button" class="btn" id="edadPide" data-chat data-texto="Tengo un cachorro nuevo">Pedir cita para mi cachorro</button>
  </div>
</section>

<section class="equipo" id="equipo" aria-labelledby="t4">
  <div class="wrap">
    <h2 id="t4">Sergio, Paula y Rocío</h2>
    <ul class="ellos">
      <li class="e1">${h.foto('f112242866', 'Un perro blanco y peludo en la consulta, con el fonendo al lado', { sizes: '(max-width: 899px) 90vw, 44vw' })}<p><b>Sergio</b> pasa consulta, revisa a los mayores y opera.</p></li>
      <li class="e2">${h.recorte('recorte-gato', 'f41688981', 'Un gatito negro, sujeto con cuidado por unas manos con guantes')}<p><b>Paula</b> ve gatos, conejos, hurones y aves pequeñas. Y pone todas las vacunas.</p></li>
      <li class="e3">${h.foto('f199649588', 'Un yorkshire recién peinado sobre la mesa de la peluquería', { sizes: '(max-width: 899px) 90vw, 30vw' })}<p><b>Rocío</b> baña, corta y lima. Hora y media, sin prisas.</p></li>
    </ul>
  </div>
  <div class="rastro" data-pasos="13" data-dir="izq" aria-hidden="true"></div>
</section>

<section class="urgente" aria-labelledby="t5">
  <div class="wrap">
    <h2 id="t5">Si le cuesta respirar, no escribas. Llama.</h2>
    <p>Hay urgencias las 24 horas, por teléfono. Si solo lleva un día raro o sin comer, pide consulta para hoy o para mañana.</p>
    ${pedir('Pedir consulta', '¿Cuándo tengo que preocuparme?', 'btn')}
  </div>
</section>

<section class="dudas" id="preguntas" aria-labelledby="t6">
  <div class="wrap dudas-rejilla"><h2 id="t6">Preguntas de sala de espera</h2>${h.faqHtml()}</div>
</section>

<section class="visita" id="visita" aria-labelledby="t7">
  <div class="wrap visita-rejilla">
    <h2 id="t7">Calle Francisco Aritio</h2>
    <div>${h.horarioHtml()}
    <div class="acciones">${pedir('Pedir cita por WhatsApp', '', 'btn', true)}<a class="btn btn-2" href="${h.maps}" target="_blank" rel="noopener">Cómo llegar</a></div></div>
  </div>
</section>`,
  };
};
