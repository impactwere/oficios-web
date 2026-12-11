// Web de ejemplo de la plantilla «Óptica». Servicios, precios, equipo y horario salen del negocio.json del bot.
// El bot usa violeta de marca; la web va en azul tinta y ámbar (en el diseño propio de la web no se usa violeta).
export default {
  clave: 'optica', tuNegocio: 'óptica', bot: 'Óptica/BOT_optica-bot', schema: 'Optician',
  nombreOficio: 'Óptica', marcaCorta: 'Mirada Clara', elNegocio: 'la óptica', panelDe: 'Panel de la óptica',
  titulo: 'Óptica Mirada Clara · Revisión de la vista gratis, lentillas y audición en Guadalajara',
  descripcion: 'Óptica en Guadalajara: revisión de la vista y revisión auditiva gratis, adaptación de lentillas, control de miopía infantil y ajuste de gafas. Pide cita por WhatsApp con Alberto o Cristina.',
  demoNota: 'la óptica, el equipo, los precios y los datos',
  tema: { marca: '#1f4e79', marca2: '#173d60', acento: '#F2B544' },
  fuentes: { google: 'family=DM+Serif+Display&family=DM+Sans:wght@400;500;600', tit: '"DM Serif Display",Georgia,serif', txt: '"DM Sans",system-ui,sans-serif' },
  menu: { servicios: 'Revisiones y precios' },
  cta: { corto: 'Pedir cita', largo: 'Pedir cita por WhatsApp' },
  chat: {
    saludo: 'Hola 👋 Soy el asistente de Óptica Mirada Clara. Pide cita, pregunta por tus gafas o escribe «mis citas».',
    sugerencias: ['Revisión de la vista el sábado', 'Adaptación de lentillas con Alberto', '¿Hacéis progresivas?', 'Mis citas', '¿La revisión cuesta algo?'],
  },
  hero: {
    ante: 'Óptica en Guadalajara · Calle Miguel Fluiters',
    h1: 'Óptica en Guadalajara: revisión de la vista gratis, con cita por WhatsApp',
    entrada: 'Te graduamos en media hora, sin pagar nada. Escribe qué día te viene bien y te damos las horas libres al momento.',
    secundario: 'Ver revisiones',
    hechos: [['0 €', 'revisión de la vista'], ['2 años', 'de garantía en gafas'], ['Sábados', 'por la mañana']],
    foto: { id: 'f25858517', alt: 'Un joven apoya la frente en la lámpara de hendidura durante la revisión de la vista', tema: 'revision' },
    charla: [['yo', 'quiero graduarme el sábado por la mañana'], ['el', '*Revisión de la vista* (30 min, gratis). El sábado tengo libre a las 10:30 y a las 12:00.'], ['yo', '10:30'], ['el', '✅ Hecho. Sábado a las 10:30. Si usas lentillas, ven con gafas ese día.']],
  },
  tarifa: {
    h2: 'Revisiones y precios, con lo que dura cada cita',
    p: 'La revisión de la vista, la auditiva y el ajuste de gafas no cuestan nada. Si traes la graduación del oftalmólogo, te hacemos las gafas con ella.',
    servicios: ['graduacion', 'lentillas', 'audiometria', 'miopia', 'ajuste'],
    fotos: [
      { id: 'f160720954', alt: 'Foróptero con sus lentes y diales colgado del brazo de la consulta', tema: 'graduacion' },
      { id: 'f138655144', alt: 'Una niña apoya la barbilla en el aparato mientras la optometrista le revisa la vista', tema: 'miopia' },
      { id: 'f122580285', alt: 'Una chica con gafas de pasta y gorra mira a la cámara', tema: 'gafas' },
    ],
  },
  cita: {
    h2: 'Tu cita por WhatsApp, aunque la óptica esté cerrada',
    entrada: 'El asistente contesta al momento, sabe qué hace cada óptico y cuánto dura cada revisión, y te avisa por aquí cuando tus gafas están listas.',
    pasos: [
      ['Dile qué necesitas.', '«Graduarme», «lentillas por primera vez» o «mis citas».'],
      ['Elige hora.', 'Ves los huecos que caben y reservas con un toque. Cambiar o anular es igual de fácil.'],
      ['Recoge tus gafas.', 'Las graduadas suelen estar en 5 a 7 días laborables. Te escribimos cuando estén.'],
    ],
    chat: [['yo', 'nunca he llevado lentillas, ¿me enseñáis?'], ['el', 'Claro 🙂 En la *adaptación de lentillas* te enseñamos a ponerlas y quitarlas, y te llevas unas de prueba.'], ['yo', 'vale, con alberto el jueves'], ['el', '*Adaptación de lentillas* con Alberto, jueves. Estas horas están libres:'], ['botones', ['11:00', '18:15']], ['yo', '18:15'], ['el', '✅ Hecho. Jueves a las 18:15 con Alberto. Te lo recuerdo el día antes.']],
  },
  especial: {
    id: 'gafas',
    h2: 'Gafas con dos años de garantía y seguro de rotura',
    entrada: 'Graduadas, progresivas o de sol. Si no te adaptas a las progresivas en el primer mes, te las cambiamos, y puedes financiar gafas y audífonos sin intereses.',
    lista: ['Garantía de *2 años* en todas las gafas', 'Seguro de rotura el *primer año*', 'Segunda gafa de sol graduada a *mitad de precio*'],
    foto: { id: 'f96727434', alt: 'La óptica elige una montura de la pared de gafas de la tienda', tema: 'tienda' },
    mini: { id: 'f83124698', alt: 'Gafas redondas de montura dorada sobre fondo blanco', tema: 'gafas' },
  },
  par: {
    id: 'especialidades',
    h2: 'La vista con Alberto y la audición con Cristina',
    p: 'Las dos revisiones son gratis. Pide con quien quieras o con el primero que esté libre.',
    tarjetas: [
      { foto: { id: 'f133396649', alt: 'El optometrista revisa los ojos de un paciente con la lámpara de hendidura', tema: 'revision' }, h3: 'Vista, lentillas y miopía', p: 'Revisión gratis, adaptación de lentillas por 25 € y control de miopía infantil por 30 €, desde los 4 años.', boton: 'Pedir cita con Alberto', texto: 'Quiero una revisión de la vista con Alberto' },
      { foto: { id: 'f5610368', alt: 'La audioprotesista hace una audiometría a un paciente sentado en la cabina', tema: 'audicion' }, h3: 'Revisión auditiva', p: 'Media hora en cabina, sin coste. Si hace falta audífono, te lo adaptamos y lo puedes financiar.', boton: 'Pedir cita con Cristina', texto: 'Quiero una revisión auditiva con Cristina' },
    ],
  },
  equipo: {
    h2: 'Alberto y Cristina, cada uno con su agenda',
    p: 'Los dos gradúan y adaptan lentillas. Cristina además es audioprotesista.',
    personas: {
      alberto: { rolWeb: 'Óptico-optometrista', texto: 'Graduación, lentillas, miopía infantil y ajuste de gafas.' },
      cristina: { rolWeb: 'Óptica-optometrista y audioprotesista', texto: 'Graduación, lentillas y revisión auditiva.' },
    },
  },
  faq: {
    h2: 'Lo que nos preguntáis antes de venir',
    entrada: 'Si la tuya no está, escríbela en el chat: el asistente la contesta o se la pasa a la óptica.',
    items: [
      ['¿Cuánto tardan las gafas?', '@tarda'],
      ['¿Hacéis progresivas?', '@progresivas'],
      ['¿Qué garantía tienen las gafas?', '@seguro_gafas'],
      ['¿Graduáis a niños?', '@ninos'],
      ['¿Me hacéis las gafas con la receta del oftalmólogo?', '@receta'],
      ['¿Cómo se paga?', '@pago'],
    ],
  },
  visita: {
    h2: 'Ven a la óptica, en la calle Miguel Fluiters',
    foto: { id: 'f83050077', alt: 'Estantes de cristal con monturas de gafas expuestas', tema: 'tienda' },
  },
  cierre: { grande: 'Ver bien no debería costar.', p: 'Tu revisión gratis, esta semana y sin llamar.', boton: 'Pedir mi revisión', texto: 'Quiero una revisión de la vista' },
};
