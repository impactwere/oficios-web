// Web de ejemplo de la plantilla «Academia». Servicios, precios, equipo y horario salen del negocio.json del bot.
export default {
  clave: 'academia', tuNegocio: 'academia', bot: 'Academia/BOT_academia-bot', schema: 'LanguageSchool',
  nombreOficio: 'Academia', marcaCorta: 'Alcázar', elNegocio: 'la academia', panelDe: 'Panel de la academia',
  titulo: 'Academia Alcázar Idiomas · Inglés, francés y alemán en Guadalajara, con prueba de nivel gratis',
  descripcion: 'Academia de idiomas en Guadalajara: inglés, francés y alemán desde los 4 años, preparación de Cambridge y refuerzo escolar. Prueba de nivel y clase de prueba gratis por WhatsApp.',
  demoNota: 'la academia, el profesorado, los precios y los datos',
  tema: { marca: '#c8102e', marca2: '#17130f', acento: '#ffc61a' },
  fuentes: { google: 'family=Space+Grotesk:wght@500;600;700&family=IBM+Plex+Sans:wght@400;500;600', tit: '"Space Grotesk",system-ui,sans-serif', txt: '"IBM Plex Sans",system-ui,sans-serif' },
  menu: { servicios: 'Clases y precios' },
  cta: { corto: 'Reservar prueba', frase: 'Quiero la prueba de nivel', largo: 'Reservar prueba por WhatsApp' },
  chat: {
    saludo: 'Hola 👋 Soy el asistente de Alcázar Idiomas. Reserva tu prueba de nivel, pregunta precios o escribe «mis citas».',
    sugerencias: ['Prueba de nivel el martes por la tarde', 'Clase de prueba con Claire', '¿Preparáis el B2 de Cambridge?', 'Mis citas', '¿Desde qué edad tenéis grupos?'],
  },
  hero: {
    ante: 'Academia de idiomas en Guadalajara · Calle Ingeniero Mariño',
    h1: 'Academia de inglés, francés y alemán en Guadalajara, con prueba de nivel gratis',
    entrada: 'Grupos de 6 a 8 alumnos desde los 4 años hasta adultos. Escribe por WhatsApp, haz la prueba de nivel y te decimos qué grupo te va.',
    secundario: 'Ver clases',
    hechos: [['0 €', 'prueba de nivel'], ['6 a 8', 'alumnos por grupo'], ['B1 a C2', 'Cambridge']],
    foto: { id: 'f112410861', alt: 'Un profesor escribe en la pizarra las partes de la gramática inglesa', tema: 'clase' },
    charla: [['yo', 'quiero hacer la prueba de nivel el martes por la tarde'], ['el', '*Prueba de nivel* (30 min, gratis). El martes tengo libre a las 17:00 y a las 19:30.'], ['yo', '17:00'], ['el', '✅ Hecho. Martes a las 17:00. Al terminar te decimos tu nivel y el grupo que te va.']],
  },
  tarifa: {
    h2: 'Clases y precios, de la prueba de nivel a la particular',
    p: 'Los grupos van por meses: 65 € al mes con 2 horas a la semana y 85 € con 3. La prueba de nivel y la clase de prueba son gratis.',
    servicios: ['nivel', 'prueba', 'informacion', 'refuerzo', 'particular', 'conversacion'],
    fotos: [
      { id: 'f29678987', alt: 'Un profesor repasa el libro con una alumna en la mesa de estudio', tema: 'particular' },
      { id: 'f112411194', alt: 'El profesor señala una hoja de ejercicios mientras el alumno escribe', tema: 'refuerzo' },
      { id: 'f149691146', alt: 'Tres niños hacen los deberes con sus cuadernos sobre la mesa', tema: 'refuerzo' },
    ],
  },
  cita: {
    h2: 'Tu prueba de nivel por WhatsApp, aunque la academia esté cerrada',
    entrada: 'El asistente contesta al momento, sabe qué da cada profesor y en qué horario, y solo ofrece huecos libres de verdad.',
    pasos: [
      ['Dile qué buscas.', '«Inglés para mi hijo de 8 años», «preparar el B2» o «mis citas».'],
      ['Elige hora.', 'Ves los huecos que caben y reservas con un toque. Cambiar o anular es igual de fácil.'],
      ['Ven a conocernos.', 'El día antes te llega un aviso. Si es la prueba de nivel, no hace falta preparar nada.'],
    ],
    chat: [['yo', '¿preparáis el b2 de cambridge?'], ['el', 'Sí. Preparamos *Cambridge de B1 a C2*, Aptis y la Escuela Oficial de Idiomas. Somos centro preparador de Cambridge.'], ['yo', 'clase de prueba con david el jueves'], ['el', '*Clase de prueba* con David, jueves. Estas horas están libres:'], ['botones', ['18:00', '20:00']], ['yo', '18:00'], ['el', '✅ Hecho. Jueves a las 18:00 con David. Te lo recuerdo el día antes.']],
  },
  especial: {
    id: 'examenes',
    h2: 'Exámenes oficiales de Cambridge, Aptis y la EOI',
    entrada: 'Preparamos del B1 al C2 en grupos pequeños, con simulacros en las mismas condiciones del examen. En julio, intensivos para llegar a tiempo.',
    lista: ['Grupo de 3 horas a la semana: *85 €/mes*', 'Clase particular: *25 €* la hora', 'Club de conversación: *12 €* la sesión'],
    foto: { id: 'f181682799', alt: 'El profesor explica un concepto delante de la pizarra', tema: 'clase' },
    mini: { id: 'f2585106', alt: 'Canto de un diccionario con las pestañas de las letras', tema: 'diccionario' },
  },
  par: {
    id: 'grupos',
    h2: 'Conversación con Claire y refuerzo escolar con Rosa',
    p: 'Dos maneras de practicar fuera del grupo. Reserva la que te va o pregunta en el chat.',
    tarjetas: [
      { foto: { id: 'f164182618', alt: 'La profesora habla con un grupo de alumnos adultos sentados en círculo', tema: 'conversacion' }, h3: 'Club de conversación', p: 'Una hora de inglés hablado con Claire, profesora nativa, por 12 € la sesión.', boton: 'Reservar con Claire', texto: 'Quiero ir al club de conversación con Claire' },
      { foto: { id: 'f112411196', alt: 'El profesor ayuda a un alumno con una hoja de química', tema: 'refuerzo' }, h3: 'Refuerzo escolar', p: 'Clases de una hora por 18 € para llevar al día las asignaturas del colegio y el instituto.', boton: 'Reservar con Rosa', texto: 'Quiero una clase de refuerzo escolar con Rosa' },
    ],
  },
  equipo: {
    h2: 'Claire, David y Rosa, cada uno con su horario',
    p: 'Cuando reservas eliges con quién, o con el primero que esté libre.',
    personas: {
      claire: { rolWeb: 'Inglés y francés, nativa', texto: 'Grupos, clases particulares y el club de conversación.' },
      david: { rolWeb: 'Inglés y exámenes oficiales', texto: 'Preparación de Cambridge, Aptis y la EOI.' },
      rosa: { rolWeb: 'Secretaría y refuerzo escolar', texto: 'Información, matrícula y refuerzo de las asignaturas del cole.' },
    },
  },
  faq: {
    h2: 'Lo que nos preguntáis antes de apuntaros',
    entrada: 'Si la tuya no está, escríbela en el chat: el asistente la contesta o se la pasa a la academia.',
    items: [
      ['¿Cuánto cuesta el curso al mes?', '@precios_cursos'],
      ['¿Qué idiomas dais?', '@idiomas'],
      ['¿Cuántos alumnos hay por grupo?', '@grupos'],
      ['¿Desde qué edad?', '@edades'],
      ['¿Y si falto a una clase?', '@faltas'],
      ['¿Hay clases online?', '@online'],
    ],
  },
  visita: {
    h2: 'Ven a la academia, en la calle Ingeniero Mariño',
    foto: { id: 'f119911603', alt: 'Aula luminosa con mesas altas y sillas de madera', tema: 'aula' },
  },
  cierre: { grande: 'Tu nivel, en media hora y gratis.', p: 'Reserva la prueba de nivel esta semana, sin llamar.', boton: 'Reservar mi prueba', texto: 'Quiero hacer la prueba de nivel' },
};
