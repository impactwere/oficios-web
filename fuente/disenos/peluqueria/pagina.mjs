// Peluquería Malva · una melena. El nombre, altísimo y estrecho como un mechón, detrás de la melena que se peina.
export default (h) => {
  const { c, esc, b, serv, precio, dura, pedir, frase } = h;
  const L = (id, estilo, texto) => { const s = serv(id); return `<button type="button" class="tijera" data-estilo="${estilo}" data-nombre="${esc(s.nombre)}" data-precio="${esc(precio(s))}" data-dura="${esc(dura(s))}" data-frase="${esc(frase(s))}" aria-pressed="false">${esc(texto)}</button>`; };
  const lista = ['barba', 'nino', 'corte_hombre', 'peinado', 'corte_mujer', 'corte_barba', 'recogido', 'tinte', 'keratina', 'mechas'].map(serv);
  const tonos = [['castano', 'Castaño'], ['cobre', 'Cobrizo'], ['rubio', 'Rubio'], ['negro', 'Negro'], ['malva', 'Malva']];
  return {
    color: '#e3b0cb', clase: 'malva',
    cabecera: h.cabecera({ marca: '<span>Malva</span>', enlaces: [['servicios', 'Servicios y precios'], ['equipo', 'Equipo'], ['preguntas', 'Preguntas'], ['visita', 'Cómo llegar']] }),
    principal: `
<section class="melena" id="melena" aria-labelledby="t1">
  <p class="gigante" aria-hidden="true">MALVA</p>
  <div class="lienzo" id="lienzoPelo">${h.reserva('lienzoPelo', true)}</div>
  <div class="wrap melena-pie">
    <div class="melena-texto">
      <h1 id="t1">Peluquería en Guadalajara, con cita por WhatsApp</h1>
      <p>Péinala con el dedo o el ratón. Donde la tocas, se corta.</p>
    </div>
    <div class="mesa" role="group" aria-label="Prueba un servicio en la melena">
      <div class="tijeras">
        ${L('corte_mujer', 'corte', 'Cortar')}
        ${L('tinte', 'tinte', 'Teñir')}
        ${L('mechas', 'mechas', 'Mechas')}
        ${L('keratina', 'keratina', 'Alisar')}
        ${L('recogido', 'recogido', 'Recoger')}
      </div>
      <div class="tonos" id="tonos" role="group" aria-label="Color del pelo">
        ${tonos.map(([id, t], i) => `<button type="button" class="tono tono-${id}" data-tono="${id}" aria-pressed="${i === 1}"><span class="oculto">${t}</span></button>`).join('')}
      </div>
      <p class="ficha" id="ficha" aria-live="polite"><b>Corte de mujer</b><span>${esc(precio(serv('corte_mujer')))} · ${esc(dura(serv('corte_mujer')))}</span></p>
      <button type="button" class="btn" id="pideEsto" data-chat data-texto="${esc(frase(serv('corte_mujer')))}"><span data-rotulo>Pedir cita</span></button>
    </div>
  </div>
</section>

<section class="largos" id="servicios" aria-labelledby="t2">
  <div class="wrap">
    <h2 id="t2">Cada servicio, a su largo</h2>
    <p class="bajada">Un mechón por minuto de silla. Si pides mechas, te buscamos un hueco de dos horas y media, no de veinte minutos.</p>
    <ul class="mechones">
      ${lista.map((s) => `<li><button type="button" data-chat data-texto="${esc(frase(s))}"><span class="mechon m-${s.duracion}" aria-hidden="true"></span><span class="n">${esc(s.nombre)}</span><span class="d">${esc(dura(s))}</span><span class="p">${esc(precio(s))}</span></button></li>`).join('\n      ')}
    </ul>
  </div>
</section>

<section class="espejo" aria-labelledby="t3">
  <div class="espejo-foto">${h.foto('f102145795', 'Pincel de tinte con un mechón de pelo cobrizo sobre mármol', { sizes: '100vw' })}</div>
  <div class="espejo-texto">
    <h2 id="t3">El primer tinte se prueba antes</h2>
    <p>Pásate 48 horas antes y te hacemos la prueba de tolerancia. Es gratis, y el asistente te lo recuerda al pedir cita.</p>
    ${pedir('Pedir la prueba', 'Quiero la prueba de tolerancia para mi primer tinte', 'btn btn-2')}
  </div>
</section>

<section class="tres" id="equipo" aria-labelledby="t4">
  <div class="wrap">
    <h2 id="t4"><span class="abre">¿</span>Con quién te sientas?</h2>
    <ul class="sillones">
      ${h.quien.map((p) => `<li><button type="button" data-chat data-texto="Quiero cita con ${esc(p.nombre)}"><b>${esc(p.nombre)}</b><span>${esc(p.texto)}</span></button></li>`).join('\n      ')}
    </ul>
  </div>
</section>

<section class="dudas" id="preguntas" aria-labelledby="t5">
  <div class="wrap dudas-rejilla">
    <h2 id="t5">${esc(c.faq.h2)}</h2>
    ${h.faqHtml()}
  </div>
</section>

<section class="calle" id="visita" aria-labelledby="t6">
  <div class="calle-foto">${h.foto('f125486006', 'El salón de la peluquería visto desde la calle, con los sillones y los espejos', { sizes: '100vw' })}</div>
  <div class="wrap calle-datos">
    <h2 id="t6">${esc(h.calle)}</h2>
    ${h.horarioHtml()}
    <div class="acciones">${pedir('Pedir cita por WhatsApp', '', 'btn', true)}<a class="btn btn-2" href="${h.maps}" target="_blank" rel="noopener">Cómo llegar</a></div>
  </div>
</section>`,
  };
};
