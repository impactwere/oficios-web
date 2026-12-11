// Web de ejemplo de la plantilla «Taller». Servicios, precios, equipo y horario salen del negocio.json del bot.
export default {
  clave: 'taller', tuNegocio: 'taller', bot: 'Taller/BOT_taller-bot', schema: 'AutoRepair',
  nombreOficio: 'Taller', marcaCorta: 'Motor Henares', elNegocio: 'el taller', panelDe: 'Panel del taller',
  titulo: 'Talleres Motor Henares · Taller mecánico multimarca en Guadalajara con cita por WhatsApp',
  descripcion: 'Taller mecánico multimarca en el Polígono del Henares: revisión, aceite, pre-ITV, neumáticos, frenos, diagnosis y aire acondicionado. Presupuesto cerrado y cita por WhatsApp.',
  demoNota: 'el taller, el equipo, los precios y los datos',
  tema: { marca: '#9a4a14', marca2: '#7b3b10', acento: '#FF8A3D' },
  fuentes: { google: 'family=Archivo:wght@600;700;800&family=Barlow:wght@400;500;600', tit: 'Archivo,system-ui,sans-serif', txt: 'Barlow,system-ui,sans-serif' },
  menu: { servicios: 'Servicios y precios' },
  cta: { corto: 'Pedir cita', largo: 'Pedir cita por WhatsApp' },
  chat: {
    saludo: 'Hola 👋 Soy el asistente de Talleres Motor Henares. Pide cita, pregunta precios o escribe «mis citas».',
    sugerencias: ['Revisión el martes a primera hora', 'Pre-ITV con Manolo', '¿Cuánto cuesta el cambio de aceite?', 'Mis citas', '¿Tenéis coche de sustitución?'],
  },
  hero: {
    ante: 'Taller mecánico en Guadalajara · Polígono del Henares',
    h1: 'Taller mecánico multimarca en Guadalajara, con cita por WhatsApp',
    entrada: 'Revisión, frenos, neumáticos o pre-ITV. Escribe qué le pasa a tu coche y qué día te viene bien, y te damos las horas libres al momento.',
    secundario: 'Ver servicios',
    hechos: [['25 €', 'pre-ITV'], ['Por escrito', 'presupuesto cerrado'], ['8:00', 'abrimos de lunes a viernes']],
    foto: { id: 'f113443523', alt: 'Interior del taller con un coche con el capó abierto y un motor colgado de la grúa', tema: 'taller' },
    charla: [['yo', 'cita para la revisión el martes a primera hora'], ['el', '*Revisión y mantenimiento* (desde 90 €). El martes tengo libre a las 8:00 y a las 10:00.'], ['yo', '8:00'], ['el', '✅ Hecho. Martes a las 8:00. Te avisamos por aquí cuando el coche esté listo.']],
  },
  tarifa: {
    h2: 'Servicios y precios, con lo que tarda cada trabajo',
    p: 'Antes de empezar te damos presupuesto cerrado y por escrito: no tocamos nada sin que lo apruebes. Los precios con «desde» dependen del coche.',
    servicios: ['revision', 'aceite', 'preitv', 'neumaticos', 'frenos', 'diagnosis', 'aire'],
    fotos: [
      { id: 'f194394740', alt: 'Un mecánico hace la diagnosis con un portátil junto al motor abierto', tema: 'diagnosis' },
      { id: 'f147728933', alt: 'Unas manos revisan el cableado de la batería en el motor', tema: 'electricidad' },
      { id: 'f25112040', alt: 'Desmontadora de neumáticos y estanterías de recambios en el taller', tema: 'neumaticos' },
    ],
  },
  cita: {
    h2: 'Tu cita por WhatsApp, aunque el taller esté cerrado',
    entrada: 'El asistente contesta al momento, sabe qué hace cada mecánico y cuánto tarda cada trabajo, y solo ofrece huecos libres de verdad.',
    pasos: [
      ['Cuéntale qué le pasa.', '«Me pitan los frenos», «pre-ITV con Manolo» o «mis citas».'],
      ['Elige hora.', 'Ves los huecos que caben y reservas con un toque. Cambiar o anular es igual de fácil.'],
      ['Deja el coche.', 'Desde las 8:00. Te avisamos por aquí cuando esté listo para recoger.'],
    ],
    chat: [['yo', 'tengo miedo de que no pase la itv'], ['el', 'Te recomendamos la *pre-ITV* (25 €) una o dos semanas antes: repasamos luces, frenos, neumáticos, emisiones y holguras.'], ['yo', 'vale, pre-itv con manolo el jueves'], ['el', '*Pre-ITV* con Manolo, jueves. Estas horas están libres:'], ['botones', ['9:00', '16:30']], ['yo', '9:00'], ['el', '✅ Hecho. Jueves a las 9:00 con Manolo. Te lo recuerdo el día antes.']],
  },
  especial: {
    id: 'frenos',
    h2: 'Frenos y neumáticos, con presupuesto antes de tocar nada',
    entrada: 'Si pita, vibra o tira hacia un lado al frenar, tráelo. Revisamos pastillas y discos, te decimos qué hace falta y qué puede esperar.',
    lista: ['Frenos: *desde 80 €*, hora y media', 'Neumáticos: *desde 20 €*, una hora', 'Coche de sustitución en reparaciones de *más de un día*'],
    foto: { id: 'f180762', alt: 'Pinza de freno roja montada sobre un disco nuevo', tema: 'frenos' },
    mini: { id: 'f70439455', alt: 'Disco de freno y pinza de una rueda desmontada', tema: 'frenos' },
  },
  par: {
    id: 'especialidades',
    h2: 'Mecánica con Manolo y electrónica con Dani',
    p: 'Cada uno con su agenda. Pide con quien quieras o con el primero que esté libre.',
    tarjetas: [
      { foto: { id: 'f116287033', alt: 'Coche rojo con el capó abierto en el elevador del taller', tema: 'mecanica' }, h3: 'Mecánica, frenos y revisión', p: 'Revisión con el libro del fabricante, sin perder la garantía, cambio de aceite desde 60 € y frenos desde 80 €.', boton: 'Pedir cita con Manolo', texto: 'Quiero cita para la revisión con Manolo' },
      { foto: { id: 'f194319883', alt: 'Un mecánico con guantes conecta un aparato de medida al motor', tema: 'electronica' }, h3: 'Diagnosis y aire acondicionado', p: 'Diagnosis electrónica por 35 € si se enciende una luz en el cuadro, y carga de aire acondicionado desde 60 €.', boton: 'Pedir cita con Dani', texto: 'Quiero una diagnosis con Dani' },
    ],
  },
  equipo: {
    h2: 'Manolo y Dani, cada uno con su agenda',
    p: 'Cuando pides cita eliges con quién, o con el primero que esté libre. Los dos hacen la pre-ITV.',
    personas: {
      manolo: { rolWeb: 'Mecánica general y frenos', texto: 'Revisión, aceite, frenos, neumáticos y pre-ITV.' },
      dani: { rolWeb: 'Electrónica, diagnosis y aire', texto: 'Diagnosis, aire acondicionado, revisión y pre-ITV.' },
    },
  },
  faq: {
    h2: 'Lo que nos preguntáis antes de traer el coche',
    entrada: 'Si la tuya no está, escríbela en el chat: el asistente la contesta o se la pasa al taller.',
    items: [
      ['¿Me dais presupuesto antes?', '@presupuesto'],
      ['¿Tenéis coche de sustitución?', '@sustitucion'],
      ['¿Pierdo la garantía del fabricante?', '@garantia'],
      ['¿Recogéis el coche?', '@recoger'],
      ['¿Qué marcas tocáis?', '@marcas'],
      ['¿Trabajáis con aseguradoras?', '@seguro'],
    ],
  },
  visita: {
    h2: 'Trae tu coche al Polígono del Henares',
    foto: { id: 'f14922901', alt: 'Nave del taller con coches subidos en los elevadores', tema: 'taller' },
  },
  cierre: { grande: 'Tu coche, a punto y sin sorpresas.', p: 'Pide cita esta semana, sin llamar.', boton: 'Pedir mi cita ahora', texto: 'Quiero pedir cita en el taller' },
};
