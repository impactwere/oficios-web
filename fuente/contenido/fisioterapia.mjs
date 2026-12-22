// Web de ejemplo de la plantilla «Fisioterapia». Servicios, precios, equipo y horario salen del negocio.json del bot.
export default {
  clave: 'fisio', tuNegocio: 'clínica de fisioterapia', bot: 'Fisioterapia/BOT_fisioterapia-bot', schema: 'Physiotherapy',
  nombreOficio: 'Fisioterapia', marcaCorta: 'Henares', elNegocio: 'la clínica', panelDe: 'Panel de la clínica',
  titulo: 'Fisioterapia Henares · Fisioterapia, osteopatía y punción seca en Guadalajara con cita por WhatsApp',
  descripcion: 'Clínica de fisioterapia en Guadalajara: valoración, sesiones, osteopatía, punción seca, drenaje linfático, suelo pélvico y masaje deportivo. Pide cita por WhatsApp con Javier, Marta o Pablo.',
  demoNota: 'la clínica, el equipo, los precios y los datos',
  creditosExtra: 'La figura de escayola es una imagen ilustrativa hecha con IA.',
  tema: { marca: '#0f6ea8', marca2: '#0c2230', acento: '#7fd0f5' },
  fuentes: { google: 'family=Outfit:wght@500;600;700&family=Source+Sans+3:wght@400;500;600', tit: 'Outfit,system-ui,sans-serif', txt: '"Source Sans 3",system-ui,sans-serif' },
  menu: { servicios: 'Tratamientos y precios' },
  cta: { corto: 'Pedir cita', largo: 'Pedir cita por WhatsApp' },
  chat: {
    saludo: 'Hola 👋 Soy el asistente de Fisioterapia Henares. Pide cita, pregunta precios o escribe «mis citas».',
    sugerencias: ['Primera valoración esta semana', 'Sesión con Javier el lunes', '¿Trabajáis con mutuas?', 'Mis citas', '¿Hacéis bonos?'],
  },
  hero: {
    ante: 'Fisioterapia en Guadalajara · Avenida del Ejército',
    h1: 'Fisioterapia en Guadalajara, con cita por WhatsApp',
    entrada: 'Espalda, cuello, rodilla o una lesión deportiva. Escribe qué te pasa y qué día te viene bien, y te damos las horas libres al momento.',
    secundario: 'Ver tratamientos',
    hechos: [['45 €', 'primera valoración'], ['3', 'fisioterapeutas'], ['Lun a vie', 'mañana y tarde']],
    foto: { id: 'f99935587', alt: 'El fisioterapeuta trata la espalda de un paciente tumbado de lado en la camilla', tema: 'fisio' },
    charla: [['yo', 'me duele la espalda, cita el lunes'], ['el', 'Para empezar te propongo la *primera valoración* (60 min, 45 €). El lunes tengo libre a las 9:30, 12:00 y 17:30.'], ['yo', '17:30'], ['el', '✅ Hecho. Lunes a las 17:30. Ven con ropa cómoda y trae tus informes si los tienes.']],
  },
  tarifa: {
    h2: 'Tratamientos y precios, con lo que dura cada sesión',
    p: 'Si es tu primera vez, empieza por la valoración: exploramos, te decimos qué tienes y cuántas sesiones calculamos, y ya te llevas el primer tratamiento.',
    servicios: ['valoracion', 'sesion', 'osteopatia', 'puncion', 'drenaje', 'suelo_pelvico', 'deportiva'],
    fotos: [
      { id: 'f25937607', alt: 'La fisioterapeuta coloca un vendaje neuromuscular en el tobillo de un paciente', tema: 'vendaje' },
      { id: 'f8302184', alt: 'Vendaje neuromuscular azul en el cuello y la espalda', tema: 'vendaje' },
      { id: 'f97181179', alt: 'La fisioterapeuta venda la rodilla de una paciente sentada', tema: 'vendaje' },
    ],
  },
  cita: {
    h2: 'Tu cita por WhatsApp, aunque la clínica esté cerrada',
    entrada: 'El asistente contesta al momento, sabe qué hace cada fisioterapeuta y cuánto dura cada tratamiento, y solo ofrece huecos libres de verdad.',
    pasos: [
      ['Cuéntale qué te pasa.', '«Me duele la rodilla», «punción seca con Javier» o «mis citas».'],
      ['Elige hora.', 'Ves los huecos que caben y reservas con un toque. Cambiar o anular es igual de fácil.'],
      ['Ven preparado.', 'El día antes te llega un aviso con lo que conviene traer: ropa cómoda e informes.'],
    ],
    chat: [['yo', '¿trabajáis con mutuas?'], ['el', 'Trabajamos con *Asisa, DKV y Sanitas*. Si tu seguro no cubre fisioterapia, te damos factura para que la presentes.'], ['yo', 'vale, sesión con marta el jueves'], ['el', '*Sesión de fisioterapia* con Marta, jueves. Estas horas están libres:'], ['botones', ['10:15', '18:00']], ['yo', '18:00'], ['el', '✅ Hecho. Jueves a las 18:00 con Marta. Te lo recuerdo el día antes.']],
  },
  especial: {
    id: 'deporte',
    h2: 'Lesiones deportivas y descarga muscular',
    entrada: 'Si corres, juegas o entrenas, Javier trata la lesión y te ayuda a volver sin recaer. Antes o después de competir, un masaje deportivo de 45 minutos.',
    lista: ['Masaje deportivo: *38 €*, 45 minutos', 'Punción seca de puntos gatillo: *35 €*', 'Bono de 5 sesiones: *180 €*'],
    foto: { id: 'f170138638', alt: 'Corredores en la salida con vendajes neuromusculares en las rodillas', tema: 'deporte' },
    mini: { id: 'f26094942', alt: 'Una fisioterapeuta da un masaje de hombros a un deportista en una prueba', tema: 'deporte' },
  },
  par: {
    id: 'especialidades',
    h2: 'Osteopatía con Pablo y suelo pélvico con Marta',
    p: 'Cada uno con su agenda y su especialidad. Pide con quien quieras o con el primero que esté libre.',
    tarjetas: [
      { foto: { id: 'f68933920', alt: 'El osteópata trata la espalda de un paciente tumbado boca abajo', tema: 'osteopatia' }, h3: 'Osteopatía y espalda', p: 'Sesión de osteopatía estructural y visceral de 50 minutos por 50 €, para dolor de espalda, cuello o cabeza.', boton: 'Pedir cita con Pablo', texto: 'Quiero cita de osteopatía con Pablo' },
      { foto: { id: 'f97036893', alt: 'El fisioterapeuta trabaja con un paciente sobre una pelota de ejercicio', tema: 'ejercicio' }, h3: 'Suelo pélvico y drenaje', p: 'Valoración y tratamiento de suelo pélvico en embarazo, posparto o incontinencia por 45 €, y drenaje linfático manual.', boton: 'Pedir cita con Marta', texto: 'Quiero cita de suelo pélvico con Marta' },
    ],
  },
  equipo: {
    h2: 'Javier, Marta y Pablo, cada uno con su agenda',
    p: 'Cuando pides cita eliges con quién, o con cualquiera. Los tres hacen la primera valoración.',
    personas: {
      javier: { rolWeb: 'Fisioterapia deportiva y punción seca', texto: 'Lesiones deportivas, punción seca y masaje deportivo.' },
      marta: { rolWeb: 'Suelo pélvico y drenaje', texto: 'Suelo pélvico en embarazo y posparto, y drenaje linfático manual.' },
      pablo: { rolWeb: 'Osteopatía y espalda', texto: 'Osteopatía, dolor de espalda y cuello, y punción seca.' },
    },
  },
  faq: {
    h2: 'Lo que nos preguntáis antes de la primera sesión',
    entrada: 'Si la tuya no está, escríbela en el chat: el asistente la contesta o se la pasa a la clínica.',
    items: [
      ['¿Trabajáis con mutuas?', '@mutuas'],
      ['¿Necesito volante o receta?', '@receta'],
      ['¿Qué llevo a la primera sesión?', '@que_llevar'],
      ['¿Cuántas sesiones voy a necesitar?', '@cuantas'],
      ['¿Hacéis bonos?', '@bonos'],
      ['¿Venís a domicilio?', '@domicilio'],
    ],
  },
  visita: {
    h2: 'Ven a la clínica, en la avenida del Ejército',
    foto: { id: 'f180110031', alt: 'Sala de la clínica con camillas, cajones de ejercicio y material de rehabilitación', tema: 'clinica' },
  },
  cierre: { grande: 'Que el dolor no se quede a vivir.', p: 'Tu primera valoración, esta semana y sin llamar.', boton: 'Pedir mi cita ahora', texto: 'Quiero una primera valoración' },
};
