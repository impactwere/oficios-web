// Web de ejemplo de la plantilla «Estética». Servicios, precios, equipo y horario salen del negocio.json del bot.
export default {
  clave: 'estetica', tuNegocio: 'centro de estética', bot: 'Estética/BOT_estetica-bot', schema: 'BeautySalon',
  nombreOficio: 'Centro de estética', marcaCorta: 'Lirio', elNegocio: 'el centro', panelDe: 'Panel del centro',
  titulo: 'Centro de Estética Lirio · Faciales, uñas, láser y masajes en Guadalajara con cita por WhatsApp',
  descripcion: 'Centro de estética en Guadalajara: limpieza facial, manicura semipermanente, depilación láser y con cera, pestañas, cejas y masajes. Pide cita por WhatsApp y elige hora al momento.',
  demoNota: 'el centro, el equipo, los precios y los datos',
  tema: { marca: '#9a4a3a', marca2: '#7b3b2e', acento: '#F4A38C' },
  fuentes: { google: 'family=Cormorant:wght@500;600;700&family=Jost:wght@400;500;600', tit: 'Cormorant,Georgia,serif', txt: 'Jost,system-ui,sans-serif' },
  menu: { servicios: 'Tratamientos y precios' },
  cta: { corto: 'Pedir cita', largo: 'Pedir cita por WhatsApp' },
  chat: {
    saludo: 'Hola 👋 Soy el asistente del Centro de Estética Lirio. Pide cita, pregunta precios o escribe «mis citas».',
    sugerencias: ['Manicura semipermanente el jueves', 'Limpieza facial con Lucía', '¿Cuánto cuesta el láser?', 'Mis citas', '¿Tenéis bonos?'],
  },
  hero: {
    ante: 'Estética en Guadalajara · Calle Mayor',
    h1: 'Centro de estética en Guadalajara: tu cita por WhatsApp',
    entrada: 'Limpieza facial, uñas, láser, pestañas o un masaje. Escribe lo que quieres y el día, y te damos las horas libres al momento, también por la noche.',
    secundario: 'Ver tratamientos',
    hechos: [['45 €', 'limpieza facial'], ['8', 'tratamientos'], ['Lun a sáb', 'con cita']],
    foto: { id: 'f1795664', alt: 'Una clienta con mascarilla facial mientras la esteticista se la aplica con pincel', tema: 'facial' },
    charla: [['yo', 'manicura semipermanente el jueves por la tarde'], ['el', '*Manicura semipermanente* con Irene, jueves. Tengo libre a las 16:00, 17:30 y 18:15 (45 min, 20 €).'], ['yo', '17:30'], ['el', '✅ Hecho. Jueves a las 17:30 con Irene. Te lo recuerdo el día antes.']],
  },
  tarifa: {
    h2: 'Tratamientos y precios, con lo que dura cada uno',
    p: 'El asistente sabe cuánto tarda cada tratamiento y quién lo hace, así que solo te ofrece horas en las que cabe de verdad. El láser y la cera, según la zona.',
    servicios: ['limpieza', 'manicura', 'pedicura', 'laser', 'cera', 'pestanas', 'cejas', 'masaje'],
    fotos: [
      { id: 'f102310929', alt: 'Mano con manicura francesa recién hecha', tema: 'unas' },
      { id: 'f16699811', alt: 'Masaje con aceite en el hombro de una clienta', tema: 'masaje' },
      { id: 'f152350358', alt: 'La esteticista lima las uñas de una clienta', tema: 'unas' },
    ],
  },
  cita: {
    h2: 'Tu cita por WhatsApp, también cuando el centro está cerrado',
    entrada: 'El asistente contesta al momento a cualquier hora, conoce cada tratamiento y la agenda de Lucía, Irene y Noelia, y te recuerda la cita el día antes.',
    pasos: [
      ['Escribe como hablas.', '«Láser de axilas el martes», «masaje con Noelia» o «mis citas».'],
      ['Elige hora.', 'Ves solo los huecos donde cabe tu tratamiento y reservas con un toque. Cambiar o anular es igual de fácil.'],
      ['Llega tranquila.', 'El día antes te llega un aviso. Si es láser, te recuerda evitar el sol en la zona.'],
    ],
    chat: [['yo', '¿cuánto cuesta el láser?'], ['el', 'La *depilación láser* es desde 39 € por zona pequeña; las zonas grandes, según zona. Cada sesión dura unos 30 min.'], ['yo', 'vale, axilas el martes'], ['el', '*Depilación láser (zona)* con Lucía, martes. Estas horas están libres:'], ['botones', ['10:30', '17:00']], ['yo', '17:00'], ['el', '✅ Hecho. Martes a las 17:00 con Lucía. Evita el sol en la zona las dos semanas de antes.']],
  },
  especial: {
    id: 'bonos',
    h2: 'Bonos de láser y masajes, y tarjetas regalo',
    entrada: 'Si vas a venir varias veces, sale mejor con bono. Y si es para regalar, la tarjeta puede ser de un importe o de un tratamiento concreto.',
    lista: ['Bonos de *5 y 10 sesiones* para láser y masajes', 'Un *10 %* y un *15 %* de descuento', 'Tarjetas regalo de cualquier importe'],
    foto: { id: 'f103743274', alt: 'La esteticista prepara la camilla de una cabina de tratamientos', tema: 'cabina' },
    mini: { id: 'f142879440', alt: 'Uñas recién pintadas de lila y azul junto al esmalte', tema: 'unas' },
  },
  par: {
    id: 'cuidados',
    h2: 'Uñas con Irene y masajes con Noelia',
    p: 'Cada una con su agenda y sus tratamientos. Pide con quien quieras o con la primera que esté libre.',
    tarjetas: [
      { foto: { id: 'f71498216', alt: 'Dos esteticistas hacen manicura y pedicura a un cliente a la vez', tema: 'unas' }, h3: 'Manicura y pedicura', p: 'Semipermanente por 20 €, que dura unas tres semanas, y pedicura completa con esmaltado por 28 €.', boton: 'Pedir cita con Irene', texto: 'Quiero cita con Irene para manicura' },
      { foto: { id: 'f14510807', alt: 'Manos de la masajista sobre la espalda de una clienta', tema: 'masaje' }, h3: 'Masaje relajante', p: 'Una hora de masaje de cuerpo entero con aceites por 45 €. También con bono de cinco o diez sesiones.', boton: 'Pedir cita con Noelia', texto: 'Quiero un masaje relajante con Noelia' },
    ],
  },
  equipo: {
    h2: 'Lucía, Irene y Noelia, cada una con su agenda',
    p: 'Cuando pides cita eliges con quién, o con cualquiera. El asistente sabe qué hace cada una y cuánto tarda.',
    personas: {
      lucia: { rolWeb: 'Faciales y láser', texto: 'Limpiezas faciales, depilación láser, lifting de pestañas y diseño de cejas.' },
      irene: { rolWeb: 'Uñas y depilación', texto: 'Manicura semipermanente, pedicura, cera y cejas.' },
      noelia: { rolWeb: 'Masajes y corporal', texto: 'Masajes relajantes, cera y pedicura.' },
    },
  },
  faq: {
    h2: 'Lo que nos preguntáis antes de venir',
    entrada: 'Si la tuya no está, escríbela en el chat: el asistente la contesta o se la pasa al centro.',
    items: [
      ['¿Cómo puedo pagar?', '@pago'],
      ['¿Tenéis bonos?', '@bonos'],
      ['¿Qué tengo que saber del láser?', '@laser_verano'],
      ['Estoy embarazada, ¿qué puedo hacerme?', '@embarazo'],
      ['¿Atendéis a hombres?', '@hombres'],
      ['¿Dónde aparco?', '@aparcar'],
    ],
  },
  visita: {
    h2: 'Ven al centro, en la calle Mayor de Guadalajara',
    foto: { id: 'f62190769', alt: 'Cabina con dos camillas preparadas para masaje', tema: 'cabina' },
  },
  cierre: { grande: 'Un rato para ti, esta misma semana.', p: 'Se pide en un minuto, sin llamar.', boton: 'Pedir mi cita ahora' },
};
