// Atalaya Fitness · la cuota se carga como una barra: cada cosa que eliges es un disco. Todo sobre el suelo de goma de la sala.
const DIAS = [['1', 'Lunes'], ['2', 'Martes'], ['3', 'Miércoles'], ['4', 'Jueves'], ['5', 'Viernes']];
export default (h) => {
  const { esc, n, pedir } = h; const plan = (id) => n.tarifas.find((t) => t.id === id); const b = plan('basico'), m = plan('medio'), o = n.otrasTarifas, pt = n.entrenamientoPersonal;
  const eur = (x) => `${Number(x).toLocaleString('es-ES', { minimumFractionDigits: Number.isInteger(x) ? 0 : 2 })}\u00a0€`;
  const cuotas = { matricula: n.matricula, basico: { nombre: b.nombre, mes: b.precio, trimestre: b.trimestral }, medio: { nombre: m.nombre, mes: m.precio, trimestre: m.trimestral, anual: m.anualFraccionado } };
  const hay = DIAS.filter(([d]) => (n.clases.horario[d] || []).length);
  const op = (name, value, texto, detalle, disco, marcada, id = '') => `<label class="opcion ${disco}"${id ? ` id="${id}"` : ''}><input type="radio" name="${name}" value="${value}"${marcada ? ' checked' : ''}><span><b>${texto}</b><small>${detalle}</small></span></label>`;
  return {
    color: '#0e0f10', clase: 'atalaya',
    cabecera: h.cabecera({ marca: '<span>Atalaya</span>', enlaces: [['barra', 'Tu cuota'], ['clases', 'Clases'], ['sueltos', 'Pases'], ['preguntas', 'Preguntas'], ['visita', 'Cómo llegar']] }),
    principal: `
<section class="barra" id="barra" aria-label="Tu cuota">
  <div class="nave">
    <div class="lienzo" id="hierro">${h.reserva('hierro', true)}</div>
    <div class="paso portada activa">
      <h1>Nadie empieza con cien kilos</h1>
      <div class="portada-pie"><p>Gimnasio en Cuenca, en la calle del Olmo: 800&nbsp;m² de sala y siete tipos de clase. La visita de prueba es gratis.</p>
      <div class="acciones">${pedir('Visita de prueba gratis', 'Quiero probar el gimnasio gratis', 'btn', true)}<button type="button" class="btn btn-2 gas" id="levanta">Mantén para levantar</button><a class="baja" href="#cuota" data-a-cuota>Ver las cuotas</a></div></div>
    </div>
    <form class="paso cuota" id="cuota" data-cuotas='${JSON.stringify(cuotas)}'>
      <h2>Carga tu cuota</h2>
      <fieldset><legend class="oculto">Qué incluye</legend>${op('plan', 'basico', 'Solo sala', 'Peso libre, máquinas y cardio', 'rojo', false)}${op('plan', 'medio', 'Sala y clases', 'Todas las que quieras', 'azul', true)}</fieldset>
      <fieldset><legend class="oculto">Cómo se paga</legend>${op('pago', 'mensual', 'Mes a mes', `Matrícula de ${eur(n.matricula)}`, 'acero', true)}${op('pago', 'trimestral', 'Trimestre', 'Matrícula gratis', 'amarillo', false)}${op('pago', 'anual', 'Un año', 'Pagando cada mes', 'verde', false, 'op-anual')}</fieldset>
      <p class="precio" aria-live="polite"><b id="cifra">${eur(m.precio)}</b><span id="nota">Al mes. Y ${eur(n.matricula)} de matrícula, una sola vez.</span></p>
      ${pedir('Apuntarme así', 'Quiero darme de alta', 'btn', true).replace('<button', '<button id="pedir-cuota"')}
    </form>
  </div>
</section>

<section class="clases" id="clases" aria-labelledby="t2">
  <div class="wrap">
    <div class="clases-cab"><h2 id="t2">Clases</h2><div class="dias" role="group" aria-label="Día">${hay.map(([d, t]) => `<button type="button" data-dia="${d}" aria-pressed="false">${t}</button>`).join('')}</div></div>
    ${hay.map(([d, t], i) => `<ul data-clases="${d}"${i ? ' hidden' : ''}>${n.clases.horario[d].flatMap((c) => c.actividades.map((a) => `<li><button type="button" data-chat data-texto="Quiero reservar ${esc(a)} el ${t.toLowerCase()} a las ${c.hora}"><span class="hora">${c.hora}</span><b>${esc(a)}</b><span class="reserva-clase">Reservar plaza</span></button></li>`)).join('')}</ul>`).join('\n    ')}
    <p class="nota-clases">Con el ${esc(m.nombre)} son ilimitadas. Hay ${n.clases.aforo} plazas por clase y lista de espera.</p>
  </div>
</section>

<section class="sueltos" id="sueltos" aria-labelledby="t3">
  <div class="wrap">
    <h2 id="t3">Sin cuota también se entrena</h2>
    <ul>${[[o.paseDia, 'Un día', 'Quiero un pase de un día'], [o.bonoSemana, 'Siete días seguidos', 'Quiero el bono de una semana'], [o.bono10Clases, 'Diez clases, en tres meses', 'Quiero el bono de 10 clases'], [pt.bono5, 'Cinco sesiones con entrenador', 'Quiero información del entrenamiento personal'], [pt.bono10, 'Diez sesiones con entrenador', 'Quiero información del entrenamiento personal']].map(([p, t, f]) => `<li><button type="button" data-chat data-texto="${esc(f)}"><b>${eur(p)}</b><span>${esc(t)}</span></button></li>`).join('')}</ul>
  </div>
</section>

<section class="prueba" aria-labelledby="t4">
  <div class="prueba-foto">${h.foto('f110616913', 'Sala de musculación con racks rojos, bancos y discos', { sizes: '100vw' })}</div>
  <div class="wrap prueba-texto"><h2 id="t4">Ven a verlo antes</h2><p>Eliges día y hora en el chat y recepción te enseña la sala. Sin compromiso.</p>${pedir('Pedir mi visita gratis', 'Quiero probar el gimnasio gratis', 'btn')}</div>
</section>

<section class="dudas" id="preguntas" aria-labelledby="t5">
  <div class="wrap dudas-rejilla"><h2 id="t5">Antes de apuntarte</h2>${h.faqHtml()}</div>
</section>

<section class="visita" id="visita" aria-labelledby="t6">
  <div class="wrap dudas-rejilla">
    <h2 id="t6">Calle del Olmo, Cuenca</h2>
    <div>${h.horarioHtml()}
    <div class="acciones">${pedir('Darme de alta por WhatsApp', 'Quiero darme de alta', 'btn', true)}<a class="btn btn-2" href="${h.maps}" target="_blank" rel="noopener">Cómo llegar</a></div></div>
  </div>
</section>`,
  };
};
