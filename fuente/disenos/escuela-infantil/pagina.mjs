// Escuela Infantil Pequeñines · un día entero contado con un juego de bloques. Los mismos 22 bloques montan el cole, el tren de la
// entrada, una jirafa en inglés, la mesa, la cama de la siesta y el coche de vuelta a casa.
export default (h) => {
  const { esc, n, pedir } = h;
  // las cuotas salen de la respuesta «precios» de la ficha del bot
  const t = (n.faqs.find((f) => f.id === 'precios') || {}).texto || ''; const lee = (re) => Number((t.match(re) || [])[1] || 0);
  const C = { completa: lee(/completa[^:]*:\s*(\d+)/i), media: lee(/media jornada[^:]*:\s*(\d+)/i), comedor: lee(/comedor[^:]*:\s*(\d+)/i), matricula: lee(/matr[ií]cula[^:]*:\s*(\d+)/i) };
  if (Object.values(C).some((x) => !x)) throw new Error('escuela-infantil: no se han podido leer las cuotas de la ficha');
  const momentos = [
    ['Entrada', 'Entráis sin prisa', 'Abrimos a las 7:30 y podéis llegar hasta las 9:30. Los primeros días son de una o dos horas, y os quedáis en el aula.'],
    ['Inglés', 'Aquí se llama giraffe', 'Inglés cada día con una educadora bilingüe, a base de canciones y juegos.'],
    ['Comedor', 'Comen lo que cocinamos', 'Cocina propia, menús para cada edad y dietas para alergias e intolerancias.'],
    ['Siesta', 'Silencio, que duermen', 'Cada día os contamos qué ha comido, cuánto ha dormido y a qué ha jugado.'],
    ['Salida', 'Y a casa', 'La media jornada sale desde las 12:30. La completa, hasta las 17:30.'],
  ];
  return {
    color: '#ffc7ae', clase: 'pequenines',
    cabecera: h.cabecera({ marca: '<span>Pequeñines</span>', enlaces: [['dia', 'Un día aquí'], ['cuotas', 'Cuotas'], ['aulas', 'Aulas'], ['preguntas', 'Preguntas'], ['visita', 'Cómo llegar']] }),
    principal: `
<section class="dia" id="dia" aria-label="Un día en la escuela">
  <div class="nave" data-paso="0">
    <div class="lienzo" id="aula">${h.reserva('aula', true)}</div>
    <div class="wrap fichas">
      <article class="momento activa portada">
        <h1>Aquí se viene a jugar</h1>
        <p>Escuela infantil en Guadalajara, desde las 16 semanas hasta los 3 años. Baja y te enseñamos un día entero.</p>
        <div class="acciones">${pedir('Pedir visita por WhatsApp', 'Quiero visitar la escuela', 'btn', true)}<button type="button" class="btn btn-2" id="tirar">Tirar los bloques</button></div>
      </article>
      ${momentos.map(([, tit, p], i) => `<article class="momento" id="m-${i + 1}"><h2>${esc(tit)}</h2><p>${esc(p)}</p></article>`).join('\n      ')}
    </div>
    <nav class="indice" aria-label="Momentos del día"><ol>${momentos.map(([r], i) => `<li><a href="#m-${i + 1}" data-paso-a="${i + 1}">${r}</a></li>`).join('')}</ol></nav>
  </div>
</section>

<section class="cuotas" id="cuotas" aria-labelledby="t2">
  <form class="wrap cuotas-rejilla" id="cuota" data-precios='${JSON.stringify(C)}'>
    <div class="cuotas-elige">
      <h2 id="t2">¿Cuánto es al mes?</h2>
      <fieldset><legend class="oculto">Jornada</legend>
        <label class="ficha-opcion"><input type="radio" name="jornada" value="media"><span>Media jornada</span></label>
        <label class="ficha-opcion"><input type="radio" name="jornada" value="completa" checked><span>Jornada completa</span></label>
      </fieldset>
      <label class="ficha-opcion comedor"><input type="checkbox" name="comedor" checked><span>Con comedor</span></label>
    </div>
    <div class="cuotas-total">
      <p class="total" aria-live="polite"><span id="total">${C.completa + C.comedor}</span>&nbsp;€</p>
      <p>Matrícula de ${C.matricula}&nbsp;€ una vez al año. Aceptamos cheque guardería, y venir a vernos no cuesta nada.</p>
      ${pedir('Preguntar por esta plaza', '¿Cuánto cuesta al mes?', 'btn').replace('<button', '<button id="pedir-cuota"')}
    </div>
  </form>
</section>

<section class="aulas" id="aulas" aria-labelledby="t3">
  <div class="wrap aulas-rejilla">
    <div class="aulas-foto">${h.foto('f22816801', 'Dos niños de espaldas juegan a la rayuela pintada con tiza en la acera', { sizes: '(max-width: 899px) 100vw, 42vw' })}</div>
    <div>
      <h2 id="t3">Tres aulas</h2>
      <ul class="aulas-lista">
        <li><b>0 a 1</b><span>Bebés desde las 16 semanas. Ahora hay lista de espera.</span></li>
        <li><b>1 a 2</b><span>Con Silvia. Primeros pasos y primeras palabras.</span></li>
        <li><b>2 a 3</b><span>Con Eva. Quedan plazas, y tiene ayuda de la Junta.</span></li>
      </ul>
    </div>
  </div>
</section>

<section class="paseo" aria-labelledby="t4">
  <div class="paseo-foto">${h.foto('f73006091', 'Tres educadoras de paseo de la mano de los peques con gorros naranjas', { sizes: '100vw' })}</div>
  <div class="wrap paseo-texto"><h2 id="t4">Ven con el peque</h2><p>María, la directora, os enseña la escuela en 45 minutos. De lunes a viernes, de 10:00 a 12:30 y de 15:30 a 17:00.</p>${pedir('Elegir día de visita', 'Quiero visitar la escuela', 'btn')}</div>
</section>

<section class="dudas" id="preguntas" aria-labelledby="t5">
  <div class="wrap dudas-rejilla"><h2 id="t5">Lo que pregunta todo el mundo</h2>${h.faqHtml()}</div>
</section>

<section class="visita" id="visita" aria-labelledby="t6">
  <div class="wrap dudas-rejilla">
    <h2 id="t6">Calle Juan Diges</h2>
    <div>${h.horarioHtml()}
    <div class="acciones">${pedir('Pedir visita por WhatsApp', 'Quiero visitar la escuela', 'btn', true)}<a class="btn btn-2" href="${h.maps}" target="_blank" rel="noopener">Cómo llegar</a></div></div>
  </div>
</section>`,
  };
};
