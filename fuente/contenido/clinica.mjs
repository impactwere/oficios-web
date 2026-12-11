// Web de ejemplo de la plantilla «Clínica». Servicios, precios, equipo y horario salen del negocio.json del bot.
export default {
  clave: 'clinica', tuNegocio: 'clínica', bot: 'Clínica/BOT_clinica-bot', schema: 'MedicalClinic',
  nombreOficio: 'Clínica', marcaCorta: 'Alcarria', elNegocio: 'el centro', panelDe: 'Panel del centro',
  titulo: 'Centro de Salud Integral Alcarria · Podología, psicología, nutrición y logopedia en Guadalajara',
  descripcion: 'Centro de salud en Guadalajara con podología, estudio de la pisada, psicología, nutrición y logopedia. Pide cita por WhatsApp con Andrés, Sonia, Laura o Inés.',
  demoNota: 'el centro, el equipo, los precios y los datos',
  tema: { marca: '#8f3434', marca2: '#722929', acento: '#F07070' },
  fuentes: { google: 'family=Newsreader:opsz,wght@6..72,500;6..72,600&family=Public+Sans:wght@400;500;600', tit: 'Newsreader,Georgia,serif', txt: '"Public Sans",system-ui,sans-serif' },
  menu: { servicios: 'Consultas y precios' },
  cta: { corto: 'Pedir cita', largo: 'Pedir cita por WhatsApp' },
  chat: {
    saludo: 'Hola 👋 Soy el asistente del Centro Alcarria. Pide cita, pregunta precios o escribe «mis citas».',
    sugerencias: ['Cita con el podólogo el jueves', 'Primera consulta de nutrición', '¿Hacéis sesiones online?', 'Mis citas', '¿Atendéis a niños en logopedia?'],
  },
  hero: {
    ante: 'Centro de salud en Guadalajara · Calle Toledo',
    h1: 'Podología, psicología, nutrición y logopedia en Guadalajara, con cita por WhatsApp',
    entrada: 'Cuatro especialistas bajo el mismo techo. Escribe qué necesitas y qué día te viene bien, y te damos las horas libres al momento.',
    secundario: 'Ver consultas',
    hechos: [['4', 'especialidades'], ['30 €', 'podología'], ['Lun a vie', 'mañana y tarde']],
    foto: { id: 'f163203414', alt: 'Una paciente habla con el psicólogo sentada en un sillón de la consulta', tema: 'psicologia' },
    charla: [['yo', 'cita con la psicóloga el martes por la tarde'], ['el', '*Sesión de psicología* con Sonia (50 min, 55 €). El martes tengo libre a las 16:00 y a las 18:00.'], ['yo', '18:00'], ['el', '✅ Hecho. Martes a las 18:00 con Sonia. Todo lo que hables en consulta es confidencial.']],
  },
  tarifa: {
    h2: 'Consultas y precios, con lo que dura cada una',
    p: 'Pagas al terminar, con tarjeta, efectivo o Bizum, y te damos factura para tu seguro. Pedir cita no cuesta nada.',
    servicios: ['podologia', 'pisada', 'psicologia', 'nutricion', 'nutricion_rev', 'logopedia'],
    fotos: [
      { id: 'f186273778', alt: 'Una sanitaria sostiene una tabla con naranja, limón y manzana cortados', tema: 'nutricion' },
      { id: 'f96815190', alt: 'El podólogo explora el pie de un paciente sentado en la camilla', tema: 'podologia' },
      { id: 'f149982393', alt: 'La logopeda trabaja con un niño sentado en una pelota de ejercicio', tema: 'logopedia' },
    ],
  },
  cita: {
    h2: 'Tu cita por WhatsApp, aunque el centro esté cerrado',
    entrada: 'El asistente contesta al momento, sabe qué hace cada especialista y cuánto dura cada consulta, y solo ofrece huecos libres de verdad.',
    pasos: [
      ['Dile qué necesitas.', '«Me duele el pie», «nutrición con Laura» o «mis citas».'],
      ['Elige hora.', 'Ves los huecos que caben y reservas con un toque. Cambiar o anular es igual de fácil.'],
      ['Ven preparado.', 'El día antes te llega un aviso con lo que conviene traer: informes o pruebas anteriores.'],
    ],
    chat: [['yo', '¿hacéis sesiones online?'], ['el', 'Psicología y nutrición también pueden ser *online, por videollamada*, al mismo precio.'], ['yo', 'vale, nutrición con laura el miércoles'], ['el', '*Primera consulta de nutrición* con Laura, miércoles. Estas horas están libres:'], ['botones', ['10:00', '17:15']], ['yo', '17:15'], ['el', '✅ Hecho. Miércoles a las 17:15 con Laura. Si puedes, apunta lo que comes los 3 días antes.']],
  },
  especial: {
    id: 'nutricion',
    h2: 'Nutrición con Laura, en el centro o por videollamada',
    entrada: 'Un plan hecho para ti, sin dietas de folleto. En la primera consulta Laura revisa cómo comes y qué quieres conseguir; en las revisiones ajustáis el plan.',
    lista: ['Primera consulta: *45 €*, 45 minutos', 'Revisión: *30 €*, 30 minutos', 'Online al *mismo precio*'],
    foto: { id: 'f115750258', alt: 'Una mujer corta fruta fresca en una mesa al aire libre', tema: 'nutricion' },
    mini: { id: 'f186273762', alt: 'Plátanos, manzanas y naranjas en una bandeja junto a una batidora', tema: 'nutricion' },
  },
  par: {
    id: 'especialidades',
    h2: 'Podología con Andrés y logopedia con Inés',
    p: 'Cada especialista con su agenda. Atendemos también a menores, siempre con su madre, padre o tutor.',
    tarjetas: [
      { foto: { id: 'f8433125', alt: 'La podóloga trata los pies de una paciente en el sillón de la consulta', tema: 'podologia' }, h3: 'Podología y pisada', p: 'Quiropodia de 30 minutos por 30 € y estudio de la pisada de una hora por 50 €, con plantillas si hacen falta.', boton: 'Pedir cita con Andrés', texto: 'Quiero cita de podología con Andrés' },
      { foto: { id: 'f39744762', alt: 'Una logopeda revisa la boca de un niño que sonríe', tema: 'logopedia' }, h3: 'Logopedia para niños y adultos', p: 'Sesiones de 45 minutos por 38 € para el habla, la voz, la deglución o la lectoescritura.', boton: 'Pedir cita con Inés', texto: 'Quiero cita de logopedia con Inés' },
    ],
  },
  equipo: {
    h2: 'Andrés, Sonia, Laura e Inés, cada uno con su agenda',
    p: 'Cuando pides cita, el asistente te pone con quien hace esa consulta.',
    personas: {
      andres: { rolWeb: 'Podología', texto: 'Quiropodia y estudio de la pisada.' },
      sonia: { rolWeb: 'Psicología sanitaria', texto: 'Ansiedad, estado de ánimo y terapia, en el centro u online.' },
      laura: { rolWeb: 'Dietética y nutrición', texto: 'Planes de alimentación y revisiones, en el centro u online.' },
      ines: { rolWeb: 'Logopedia', texto: 'Habla, voz y lectoescritura, en niños y adultos.' },
    },
  },
  faq: {
    h2: 'Lo que nos preguntáis antes de la primera consulta',
    entrada: 'Si la tuya no está, escríbela en el chat: el asistente la contesta o se la pasa al centro.',
    items: [
      ['¿Trabajáis con seguros?', '@seguros'],
      ['¿Hacéis consultas online?', '@online'],
      ['¿Atendéis a menores?', '@menores'],
      ['¿Es confidencial lo que hablo?', '@confidencial'],
      ['¿Qué llevo a la primera consulta?', '@primera'],
      ['¿Cómo se paga?', '@pago'],
    ],
  },
  visita: {
    h2: 'Ven al centro, en la calle Toledo',
    foto: { id: 'f123205220', alt: 'Sala de espera del centro con sillones junto a la ventana', tema: 'centro' },
  },
  cierre: { grande: 'Cuatro especialistas, una sola cita.', p: 'Pide la tuya esta semana, sin llamar.', boton: 'Pedir mi cita ahora', texto: 'Quiero pedir una cita' },
};
