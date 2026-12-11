// Web de ejemplo del sector «Gimnasio». El bot es el código del bot de gimnasio de ImpactWere (el de OFZ Gym, que viene
// del de Hecsport), pero con una ficha INVENTADA que vive aquí: fuente/fichas/gimnasio.json («Atalaya Fitness», Cuenca).
// Ningún dato del cliente: nombre, dirección, teléfono, horarios y precios son de demostración.
// Las cuotas, el horario y las preguntas de la web salen de esa misma ficha: la web y el asistente dicen lo mismo.
const euros = (n) => `${Number(n).toLocaleString('es-ES', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })} €`;
const plan = (n, id) => (n.tarifas || []).find((t) => t.id === id) || {};

export default {
  clave: 'gimnasio', tuNegocio: 'gimnasio', bot: '../Proyectos/OFZ_Gym/BOT_ofz-gym-bot', ficha: 'gimnasio.json', motor: 'gimnasio', schema: 'ExerciseGym',
  nombreOficio: 'Gimnasio', marcaCorta: 'Atalaya', elNegocio: 'el gimnasio', panelDe: 'Panel de recepción',
  titulo: 'Atalaya Fitness · Gimnasio en Cuenca, alta y clases por WhatsApp',
  descripcion: 'Gimnasio en Cuenca con sala de musculación, cardio y clases colectivas. Date de alta, reserva tus clases y pide una visita de prueba por WhatsApp.',
  demoNota: 'el gimnasio, las cuotas, el horario y los datos',
  loQueGuarda: 'tu alta o tu reserva', lasTuyas: 'tus reservas',
  icono: '<path d="M2 10h2V8h2v8H4v-2H2zm4-4h3v12H6zm9 0h3v12h-3zm3 2h2v2h2v4h-2v2h-2zM9 11h6v2H9z"/>',
  tema: { marca: '#1f7a4c', marca2: '#165a38', acento: '#F2B33D' },
  fuentes: { google: 'family=Archivo:wght@500;700;800&family=Figtree:wght@400;500;600', tit: 'Archivo,system-ui,sans-serif', txt: 'Figtree,system-ui,sans-serif' },
  menu: { servicios: 'Cuotas', cita: 'Clases por WhatsApp' },
  cta: { corto: 'Apuntarme', largo: 'Apuntarme por WhatsApp' },
  chat: {
    saludo: 'Hola 👋 Soy el asistente de Atalaya Fitness. Pregunta precios, reserva una clase o pide una visita de prueba gratis.',
    sugerencias: ['¿Cuánto cuesta?', 'Quiero probar el gimnasio gratis', '¿Qué clases hay mañana?', 'Quiero reservar pilates', 'Quiero darme de alta'],
  },
  hero: {
    ante: 'Gimnasio en Cuenca · Calle del Olmo',
    h1: 'Gimnasio en Cuenca con sala, clases y alta por WhatsApp',
    entrada: 'Pregunta precios, reserva tu plaza en las clases o pide una visita de prueba: el asistente contesta al momento, también a las once de la noche.',
    secundario: 'Ver las cuotas',
    hechos: (n) => [[euros(plan(n, 'basico').precio), 'al mes, solo sala'], [euros(plan(n, 'medio').precio), 'con clases ilimitadas'], [String((n.clases?.actividades || []).length), 'tipos de clase']],
    foto: { id: 'f65498798', alt: 'Discos de colores y bancos en la sala de musculación', tema: 'sala' },
    charla: [['yo', '¿qué clases hay el martes por la tarde?'], ['el', 'El martes por la tarde: *Small-Group 17:00*, *Combo 18:00*, *Gap 19:00* y *Pilates 20:00*. ¿Te reservo plaza en alguna?'], ['yo', 'pilates'], ['el', '✅ Plaza reservada en *Pilates* el martes a las 20:00. Si no puedes venir, cancélala desde aquí y la plaza pasa al siguiente.']],
  },
  tarifa: {
    h2: 'Cuotas claras, sin letra pequeña',
    p: 'Elige solo sala o sala con todas las clases. Con el pago trimestral o anual, la matrícula es gratis.',
    frase: 'Quiero saber más de {s}',
    fotos: [
      { id: 'f194319963', alt: 'Mancuernas en su estante junto a una persona entrenando', tema: 'mancuernas' },
      { id: 'f194512735', alt: 'Cintas de correr en la zona de cardio', tema: 'cardio' },
      { id: 'f65498190', alt: 'Estantería de mancuernas de varios pesos', tema: 'pesos' },
    ],
  },
  // las cuotas, de la ficha del bot: planes, matrícula, bonos y entrenamiento personal
  servicios: (n) => {
    const b = plan(n, 'basico'), m = plan(n, 'medio'), o = n.otrasTarifas || {}, pt = n.entrenamientoPersonal || {};
    return [
      { nombre: b.nombre, detalle: `${b.descripcion} Trimestral: ${euros(b.trimestral)}`, precioTexto: `${euros(b.precio)}/mes` },
      { nombre: m.nombre, detalle: `Sala + clases colectivas ilimitadas. Trimestral: ${euros(m.trimestral)}`, precioTexto: `${euros(m.precio)}/mes` },
      m.anualFraccionado && { nombre: `${m.nombre} anual`, detalle: 'Pago anual fraccionado, sin matrícula', precioTexto: `${euros(m.anualFraccionado)}/mes` },
      { nombre: 'Matrícula', detalle: 'Una sola vez, con el pago mensual (gratis con el trimestral o el anual)', precioTexto: euros(n.matricula) },
      o.paseDia && { nombre: 'Entrada de un día', detalle: 'Para entrenar un día sin cuota', precioTexto: euros(o.paseDia) },
      o.bonoSemana && { nombre: 'Bono de una semana', detalle: '7 días seguidos', precioTexto: euros(o.bonoSemana) },
      o.bono10Clases && { nombre: 'Bono de 10 clases', detalle: 'Caduca a los 3 meses', precioTexto: euros(o.bono10Clases) },
      pt.bono5 && { nombre: 'Entrenamiento personal', detalle: `Bono de 5 sesiones (10 sesiones: ${euros(pt.bono10)})`, precioTexto: euros(pt.bono5) },
    ].filter(Boolean);
  },
  cita: {
    h2: 'Tus clases y tu cuota, desde el mismo chat',
    entrada: 'El asistente reserva plaza en las clases, te apunta a la lista de espera si está completa y te manda el enlace de pago al darte de alta. Recepción lo ve todo en su panel.',
    pasos: [
      ['Pregunta lo que quieras.', '«¿Cuánto cuesta?», «¿qué clases hay mañana?» o «quiero probar el gimnasio».'],
      ['Reserva o date de alta.', 'Eliges clase y hora con un toque. Para el alta, el asistente te pide tus datos y te manda el enlace de pago.'],
      ['Recepción lo confirma.', 'El pago y las reservas aparecen en el panel del gimnasio, y te llega la confirmación por el chat.'],
    ],
    chat: [['yo', 'quiero darme de alta'], ['el', '¡Genial! 💪 ¿Qué plan quieres? *Plan Básico* (solo sala) o *Plan Medio* (sala + clases ilimitadas).'], ['botones', ['Plan Básico', 'Plan Medio']], ['yo', 'Plan Medio'], ['el', 'Perfecto. ¿Pago *mensual* o *trimestral*? Con el trimestral la matrícula es gratis.'], ['yo', 'trimestral'], ['el', 'Te mando el *enlace de pago seguro*. En cuanto recepción lo confirme, ya eres socio ✅']],
  },
  especial: {
    id: 'clases',
    h2: 'Clases colectivas con plaza reservada',
    entrada: 'Fitness, Step, Pilates, Combo, Gap, Abdomen y Small-Group, de lunes a viernes. Con el Plan Medio son ilimitadas: solo hay que reservar la plaza.',
    lista: (n) => [`*${(n.clases?.actividades || []).length} tipos de clase* para empezar suave o ir a tope`, `Aforo de *${n.clases?.aforo || 25} plazas*, con lista de espera`, 'Pregunta «¿qué clases hay hoy?» en el chat'],
    foto: { id: 'f66129852', alt: 'Entrenador levantando una pesa rusa en la sala de entrenamiento', tema: 'clase' },
    mini: { id: 'f590288', alt: 'Pesa rusa negra apoyada en el suelo', tema: 'pesa' },
  },
  par: {
    id: 'prueba',
    h2: 'Pruébalo antes de apuntarte',
    p: 'Una visita de prueba gratis para ver la sala y las clases, o un pase de día si quieres entrenar sin cuota.',
    tarjetas: [
      { foto: { id: 'f177355807', alt: 'Persona haciendo press de banca en el rack con discos de colores', tema: 'fuerza' }, h3: 'Visita de prueba gratis', p: 'Eliges día y hora en el chat y recepción te enseña el gimnasio. Sin compromiso.', boton: 'Pedir mi visita de prueba', texto: 'Quiero probar el gimnasio gratis' },
      { foto: { id: 'f154402502', alt: 'Persona atándose las zapatillas en el banco del vestuario', tema: 'vestuario' }, h3: 'Vestuarios y taquillas', p: 'Taquillas gratis con tu candado o de alquiler por meses. Pregunta en el chat qué llevar el primer día.', boton: 'Qué llevar el primer día', texto: '¿Qué tengo que llevar?' },
    ],
  },
  faq: {
    h2: 'Lo que nos preguntáis antes de apuntaros',
    entrada: 'Si la tuya no está, escríbela en el chat: el asistente la contesta o se la pasa a recepción.',
    items: [
      ['¿Hay que reservar las clases?', '@hay_que_reservar'],
      ['¿Cuánto es la matrícula?', '@matricula'],
      ['¿Puedo probar antes de apuntarme?', '@prueba'],
      ['¿Qué tengo que llevar?', '@llevar'],
      ['Tengo una lesión, ¿puedo apuntarme?', '@salud'],
      ['¿Cómo me doy de baja?', '@baja'],
    ],
  },
  visita: {
    h2: 'Ven a entrenar a la Calle del Olmo',
    foto: { id: 'f110616913', alt: 'Sala de musculación con racks rojos, bancos y discos', tema: 'sala' },
  },
  cierre: { grande: 'Empieza esta semana.', p: 'Pide tu visita de prueba o date de alta en un minuto.', boton: 'Quiero apuntarme', texto: 'Quiero darme de alta' },
  // el código y el panel del bot de gimnasio nombran al cliente del que salen: en la demostración, al gimnasio inventado
  codigo: [
    ['`OFZ-${', '`ATL-${'], ['/OFZ-[0-9A-F]{5}/', '/ATL-[0-9A-F]{5}/'],
    ['• Monday to Friday: 08:00–14:30 and 16:30–22:00\\n• Saturdays, Sundays and public holidays: 09:30–13:30\\n• Closed on 1 January', '• Monday to Friday: 07:30–22:00\\n• Saturdays: 09:00–14:00\\n• Sundays and public holidays: 09:00–13:00'],
    ['(Mon–Fri 08:00–14:30 and 16:30–22:00; weekends and holidays 09:30–13:30)', '(Mon–Fri 07:30–22:00; Saturdays 09:00–14:00; Sundays and holidays 09:00–13:00)'],
    // el ahorro del anual va escrito en el código: 12 × 36,90 € + 15 € de matrícula − 330 € = 127,80 €
    ['ahorras 130,50 €', 'ahorras 127,80 €'],
    ['${x.clasesSemana} classes a week', "${x.ilimitadas ? 'unlimited classes' : `${x.clasesSemana} classes a week`}"],
    // «prices» y «day pass» en inglés leen otrasTarifas.semana, que la ficha no tiene (también falla en el bot de OFZ): bono de una semana
    ['from ${eur(Math.min(...Object.values(o.semana)))}', '${eur(o.bonoSemana)}'],
    ["${Object.entries(o.semana).map(([k, v]) => `${k} ${eur(v)}`).join(' · ')}", '${eur(o.bonoSemana)}'],
    // descuento de pareja de OFZ escrito en el código; Atalaya no lo tiene
    ['\\n• 10 % off for one of two people who join together (family or partner), GYM plans only.', ''],
    // el Bizum de OFZ no está en la ficha inventada: en la demo se paga con el enlace de pago de prueba o en recepción
    ['by *Bizum* (${N.pagos.bizum}) or at reception', 'with the payment link I send you (a demo page in this example) or at reception'],
    ['By *Bizum* to ${N.pagos.bizum} (with the code I give you in the payment message) or at reception', 'With the payment link I send you (a demo page in this example) or at reception'],
  ],
  panel: [['OFZ Gym', 'Atalaya Fitness'], ['precios de ofzgym.es/tarifas', 'la ficha del gimnasio'], ['src="/logo.png"', 'src="../icono.svg"'], ['<link rel="icon" href="/logo.png">', '']],
};
