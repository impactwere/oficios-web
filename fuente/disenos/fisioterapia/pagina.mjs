// Fisioterapia Henares · kinesiotape. Una figura de escayola que se recorre de la cabeza a los pies; en cada parada se pega
// la cinta y se lee qué se hace ahí, con quién y cuánto cuesta.
const ZONAS = [
  { id: 'cuello', serv: 'osteopatia', titulo: 'Cuello', p: 'Dolor de cuello, de cabeza o de espalda. Pablo lo trata con osteopatía, en sesiones de 50 minutos.' },
  { id: 'hombro', serv: 'puncion', titulo: 'Hombro', p: 'Cuando hay un punto que tira y no suelta, una aguja fina en el sitio exacto. La hacen Javier y Pablo.' },
  { id: 'lumbares', serv: 'sesion', titulo: 'Lumbares', p: 'La sesión de siempre: espalda, cuello, rodilla o una lesión. Con el primero de los tres que tenga hueco.' },
  { id: 'pelvis', serv: 'suelo_pelvico', titulo: 'Suelo pélvico', p: 'Embarazo, posparto o incontinencia. Marta hace la valoración y el tratamiento.' },
  { id: 'muslo', serv: 'deportiva', titulo: 'Muslos', p: 'Descarga muscular antes o después de competir. Javier sabe si te conviene hoy o pasado mañana.' },
  { id: 'pierna', serv: 'drenaje', titulo: 'Piernas', p: 'Drenaje manual para la retención de líquidos o después de una operación. Con Marta, una hora entera.' },
];
export default (h) => {
  const { esc, serv, precio, dura, pedir, frase, servicios } = h;
  return {
    color: '#2aa5df', clase: 'henares',
    cabecera: h.cabecera({ marca: '<span>Henares</span>', enlaces: [['z-cuello', 'Tratamientos'], ['equipo', 'Equipo'], ['preguntas', 'Preguntas'], ['visita', 'Cómo llegar']] }),
    principal: `
<section class="cuerpo" id="cuerpo" aria-label="Tratamientos y precios, por zona del cuerpo">
  <div class="escena" id="escena">
    <div class="figura" id="figura">
      <img src="figura-espalda.webp" alt="Escultura de escayola de una persona de espaldas" width="1024" height="1536" fetchpriority="high">
      <svg id="cintas" viewBox="0 0 1024 1536" aria-hidden="true"><defs><pattern id="tejido" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(4)"><path d="M0 1.2h7M0 4.7h7" stroke="#fff" stroke-opacity=".2" stroke-width="1"/><path d="M1.7 0v7M5.2 0v7" stroke="#000" stroke-opacity=".12" stroke-width=".8"/></pattern></defs></svg>
      <div class="puntos">${ZONAS.map((z) => `<a class="punto p-${z.id}" href="#z-${z.id}" data-ver="${z.id}">${z.titulo}</a>`).join('')}</div>
    </div>
  </div>
  <div class="paradas">
  <div class="portada wrap" data-parada>
    <h1><span class="abre">¿</span>Dónde te duele?</h1>
    <p>Fisioterapia Henares, en la avenida del Ejército de Guadalajara. Señálalo en la figura o baja despacio.</p>
    ${pedir('Pedir cita por WhatsApp', '', 'btn', true)}
  </div>
  ${ZONAS.map((z) => { const s = serv(z.serv); return `<article class="zona wrap" id="z-${z.id}" data-parada="${z.id}">
    <div class="zona-caja">
      <h2><span class="cinta">${z.titulo}</span></h2>
      <p>${esc(z.p)}</p>
      <p class="dato"><b>${esc(s.nombre)}</b> ${esc(precio(s))} · ${esc(dura(s))}</p>
      ${pedir('Pedir esta cita', frase(s), 'btn')}
    </div>
  </article>`; }).join('\n  ')}
  <article class="zona fin wrap" data-parada="todo">
    <div class="zona-caja">
      <h2><span class="cinta">¿No sabes qué es?</span></h2>
      <p>Lo normal. Ven a una primera valoración: exploramos, te decimos qué tienes y cuántas sesiones calculamos, y ya te llevas el primer tratamiento.</p>
      <ul class="lista">${servicios.map((s) => `<li><span>${esc(s.nombre)}</span><span>${esc(dura(s))}</span><b>${esc(precio(s))}</b></li>`).join('')}</ul>
      ${pedir('Pedir la primera valoración', frase(serv('valoracion')), 'btn')}
    </div>
  </article>
  </div>
</section>

<section class="equipo" id="equipo" aria-labelledby="t2">
  <div class="wrap">
    <h2 id="t2">Tres pares de manos</h2>
    <p class="bajada">Los tres hacen la primera valoración. Después, cada uno lo suyo.</p>
  </div>
  <ul class="tiras">
    ${h.quien.map((p, i) => `<li class="tira t${i + 1}"><button type="button" data-chat data-texto="Quiero cita con ${esc(p.nombre)}"><b>${esc(p.nombre)}</b><span>${esc(p.texto)}</span></button></li>`).join('\n    ')}
  </ul>
</section>

<section class="carrera" id="deporte" aria-labelledby="t3">
  ${h.foto('f170138638', 'Corredores en la salida con vendajes neuromusculares en las rodillas', { sizes: '100vw' })}
  <div class="wrap carrera-texto">
    <h2 id="t3"><span class="cinta">¿Corres el domingo?</span></h2>
    <p>Pide la descarga con margen. Y si vas a venir a menudo, el bono de cinco sesiones sale por 180&nbsp;€.</p>
    ${pedir('Preguntar por el bono', '¿Hacéis bonos?', 'btn')}
  </div>
</section>

<section class="dudas" id="preguntas" aria-labelledby="t4">
  <div class="wrap dudas-rejilla">
    <div><h2 id="t4">Antes de la primera sesión</h2><div class="dudas-foto">${h.foto('f25937607', 'La fisioterapeuta coloca un vendaje neuromuscular en el tobillo de un paciente', { sizes: '(max-width: 899px) 90vw, 36vw' })}</div></div>
    ${h.faqHtml()}
  </div>
</section>

<section class="visita" id="visita" aria-labelledby="t5">
  <div class="wrap visita-rejilla">
    <h2 id="t5"><span class="cinta">Avenida del Ejército</span></h2>
    <div>${h.horarioHtml()}
    <div class="acciones">${pedir('Pedir cita por WhatsApp', '', 'btn', true)}<a class="btn btn-2" href="${h.maps}" target="_blank" rel="noopener">Cómo llegar</a></div></div>
  </div>
</section>`,
  };
};
