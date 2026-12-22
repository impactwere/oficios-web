// Academia Alcázar Idiomas · un color y unas comillas por idioma. La misma frase, dicha en cuatro lenguas, llena la pantalla;
// después, una prueba de nivel de verdad (seis preguntas) y las clases.
export default (h) => {
  const { esc, serv, precio, dura, pedir, frase, servicios } = h;
  const ID = [['en', 'Inglés'], ['fr', 'Francés'], ['de', 'Alemán'], ['es', 'Español']];
  return {
    color: '#c8102e', clase: 'alcazar',
    cabecera: h.cabecera({ marca: '<span>Alcázar</span>', enlaces: [['nivel', 'Tu nivel'], ['clases', 'Clases y precios'], ['equipo', 'Equipo'], ['visita', 'Cómo llegar']] }),
    principal: `
<section class="frase" id="frase" data-idioma="en" aria-labelledby="t1">
  <p class="abre" aria-hidden="true">“</p>
  <div class="wrap frase-caja">
    <p class="dicho" id="dicho" lang="en" aria-live="off"><span>I’ve been</span><span>meaning to</span><span>learn this</span><span>for years</span></p>
    <div class="frase-pie">
      <div>
        <h1 id="t1">Inglés, francés y alemán en Guadalajara</h1>
        <p>Grupos de 6 a 8, desde los 4 años hasta adultos. La prueba de nivel y la primera clase son gratis.</p>
        ${pedir('Reservar la prueba de nivel', frase(serv('nivel')), 'btn', true)}
      </div>
      <div class="lenguas" role="group" aria-label="Idioma de la frase">${ID.map(([k, t], i) => `<button type="button" data-l="${k}" aria-pressed="${!i}">${t}</button>`).join('')}</div>
    </div>
  </div>
</section>

<section class="nivel" id="nivel" aria-labelledby="t2">
  <div class="wrap nivel-rejilla">
    <div>
      <h2 id="t2">Seis frases y te decimos por dónde andas</h2>
      <p class="bajada">Es una pista, no un examen. La prueba de verdad dura media hora, incluye hablar y no cuesta nada.</p>
    </div>
    <div class="test" id="test" lang="en">
      <ol class="escalera" aria-hidden="true">${['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map((x) => `<li>${x}</li>`).join('')}</ol>
      <p class="hueco" id="hueco" aria-live="polite">She <u></u> from Lyon.</p>
      <div class="respuestas" id="respuestas"><button type="button">are</button><button type="button">is</button><button type="button">be</button></div>
      <div class="veredicto" id="veredicto" lang="es" hidden><p id="veredictoTexto"></p>${pedir('Reservar la prueba completa', frase(serv('nivel')), 'btn')}<button type="button" class="otra" id="otra">Empezar otra vez</button></div>
    </div>
  </div>
</section>

<section class="clases" id="clases" aria-labelledby="t3">
  <div class="wrap">
    <h2 id="t3">Clases sueltas y precios</h2>
    <ul>
      ${servicios.map((s) => `<li><button type="button" data-chat data-texto="${esc(frase(s))}"><b>${esc(s.nombre)}</b><span>${esc(s.detalle)}</span><span class="t">${esc(dura(s))}</span><span class="p">${esc(precio(s))}</span></button></li>`).join('\n      ')}
    </ul>
    <p class="clases-pie">¿Y el curso entero? ${pedir('Pregunta el precio al mes', '¿Cuánto cuesta el curso al mes?', 'enlace')}</p>
  </div>
</section>

<section class="aula" aria-labelledby="t4">
  <div class="aula-foto">${h.foto('f112410861', 'El profesor, de espaldas, escribe en la pizarra antes de la clase de inglés', { sizes: '100vw' })}</div>
  <div class="wrap aula-texto">
    <h2 id="t4">En un grupo de ocho no hay última fila</h2>
    <p>Te toca hablar en todas las clases. Y si te preparas un título, David lleva Cambridge, Aptis y la Escuela Oficial de Idiomas.</p>
  </div>
</section>

<section class="ellos" id="equipo" aria-labelledby="t5">
  <h2 id="t5" class="oculto">El equipo</h2>
  <ul>
    <li class="el-claire"><button type="button" data-chat data-texto="Quiero una clase con Claire"><span class="saluda" lang="fr">« Bonjour »</span><b>Claire</b><span>Nativa. Grupos de inglés y francés, clases particulares y el club de conversación.</span></button></li>
    <li class="el-david"><button type="button" data-chat data-texto="Quiero preparar un examen oficial con David"><span class="saluda" lang="en">“Morning”</span><b>David</b><span>Inglés y exámenes oficiales: Cambridge, Aptis y la EOI.</span></button></li>
    <li class="el-rosa"><button type="button" data-chat data-texto="Quiero información y matrícula"><span class="saluda">«Dime»</span><b>Rosa</b><span>Secretaría, matrículas y el refuerzo de las asignaturas del cole.</span></button></li>
  </ul>
</section>

<section class="dudas" id="preguntas" aria-labelledby="t6">
  <div class="wrap dudas-rejilla"><h2 id="t6">Dudas de matrícula</h2>${h.faqHtml()}</div>
</section>

<section class="visita" id="visita" aria-labelledby="t7">
  <div class="wrap dudas-rejilla">
    <h2 id="t7">Calle Ingeniero Mariño</h2>
    <div>${h.horarioHtml()}
    <div class="acciones">${pedir('Pedir la prueba de nivel', frase(serv('nivel')), 'btn', true)}<a class="btn btn-2" href="${h.maps}" target="_blank" rel="noopener">Cómo llegar</a></div></div>
  </div>
</section>`,
  };
};
