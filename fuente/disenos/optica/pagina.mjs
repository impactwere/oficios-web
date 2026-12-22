// Óptica Mirada Clara · la web es una graduación. Llega borrosa, y contestando «la 1 o la 2» se va enfocando. Después, el
// optotipo de los precios: cuanto más abajo, más pequeña la letra.
export default (h) => {
  const { esc, serv, precio, dura, pedir, frase, n } = h;
  const filas = [['graduacion', 'Vista'], ['miopia', 'Miopía infantil'], ['lentillas', 'Lentillas'], ['audiometria', 'Oído'], ['ajuste', 'Ajuste de gafas']];
  return {
    color: '#ffffff', clase: 'mirada',
    cabecera: h.cabecera({ marca: '<span>Mirada Clara</span>', enlaces: [['revisiones', 'Revisiones y precios'], ['gafas', 'Gafas'], ['preguntas', 'Preguntas'], ['visita', 'Cómo llegar']] }),
    principal: `
<section class="gabinete" id="gabinete" aria-labelledby="t1">
  <div class="proyeccion" id="proyeccion">
    <div class="rojo" aria-hidden="true"></div><div class="verde" aria-hidden="true"></div>
    <h1 id="t1" aria-label="Óptica en Guadalajara. Te graduamos la vista gratis"><span class="l1">Óptica</span><span class="l2">te graduamos</span><span class="l3">la vista gratis</span><span class="l4">en la calle Miguel Fluiters de Guadalajara</span></h1>
  </div>
  <div class="mando" id="mando">
    <p id="pregunta" aria-live="polite">¿Ves mejor con la uno o con la dos?</p>
    <div class="lentes" id="lentes"><button type="button" data-lente="1"><b>1</b></button><button type="button" data-lente="2"><b>2</b></button></div>
    <button type="button" class="ya" id="ya">Ya lo veo bien</button>
  </div>
  <div class="listo wrap" id="listo" hidden>
    <p>Esto era un juego. La revisión de verdad la hace un óptico-optometrista: media hora, con su aparato, y no cuesta nada.</p>
    ${pedir('Pedir mi revisión gratis', frase(serv('graduacion')), 'btn', true)}
    <button type="button" class="otra" id="otra">Desenfocar otra vez</button>
  </div>
</section>

<section class="optotipo" id="revisiones" aria-labelledby="t2">
  <h2 id="t2" class="oculto">Revisiones y precios</h2>
  <ol class="wrap">
    ${filas.map(([id, t], i) => { const s = serv(id); return `<li class="f${i + 1}"><button type="button" data-chat data-texto="${esc(frase(s))}"><b>${t}</b><span>${esc(s.detalle)}</span><span class="p">${esc(precio(s))} · ${esc(dura(s))}</span></button></li>`; }).join('\n    ')}
  </ol>
</section>

<section class="gafas" id="gafas" aria-labelledby="t3">
  <div class="mesa-gafas" id="mesaGafas">${h.foto('f83124698', 'Gafas redondas de montura dorada sobre fondo blanco', { sizes: '100vw' })}</div>
  <div class="wrap gafas-texto">
    <h2 id="t3">Mira por los cristales</h2>
    <p>Las monturas se prueban sin cita y sin prisa. Con la graduación hecha, te decimos qué cristal necesitas y cuánto tardan.</p>
    ${pedir('Preguntar por unas gafas', '¿Cuánto tardan las gafas?', 'btn')}
  </div>
</section>

<section class="ellos" id="equipo" aria-labelledby="t4">
  <div class="wrap ellos-rejilla">
    <h2 id="t4">Alberto mira los ojos.<br>Cristina, además, los oídos.</h2>
    <figure>${h.foto('f25858517', 'Un joven apoya la frente en la lámpara de hendidura durante la revisión de la vista', { sizes: '(max-width: 899px) 90vw, 55vw' })}</figure>
    <figure class="nina">${h.foto('f138655144', 'Una niña apoya la barbilla en el aparato mientras la optometrista le revisa la vista', { sizes: '(max-width: 899px) 60vw, 30vw' })}<figcaption>${esc(h.quien[0].texto)} ${pedir('Cita con Alberto', 'Quiero una revisión de la vista con Alberto', 'enlace')} o ${pedir('con Cristina', 'Quiero una revisión con Cristina', 'enlace')}</figcaption></figure>
  </div>
</section>

<section class="dudas" id="preguntas" aria-labelledby="t5">
  <div class="wrap dudas-rejilla"><h2 id="t5">Letra pequeña, en grande</h2>${h.faqHtml()}</div>
</section>

<section class="visita" id="visita" aria-labelledby="t6">
  <div class="wrap dudas-rejilla">
    <h2 id="t6">${esc(n.direccion.replace(/\s*\d+.*$/, ''))}</h2>
    <div>${h.horarioHtml()}
    <div class="acciones">${pedir('Pedir mi revisión', frase(serv('graduacion')), 'btn', true)}<a class="btn btn-2" href="${h.maps}" target="_blank" rel="noopener">Cómo llegar</a></div></div>
  </div>
</section>`,
  };
};
