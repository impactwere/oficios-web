// Web de ejemplo de la plantilla «Escuela infantil». Servicios, equipo y horario salen del negocio.json del bot.
export default {
  clave: 'escuela', tuNegocio: 'escuela infantil', bot: 'Escuela_infantil/BOT_escuela-infantil-bot', schema: 'ChildCare',
  nombreOficio: 'Escuela infantil', marcaCorta: 'Pequeñines', elNegocio: 'la escuela', panelDe: 'Panel de la escuela',
  titulo: 'Escuela Infantil Pequeñines · Escuela infantil de 0 a 3 años en Guadalajara',
  descripcion: 'Escuela infantil en Guadalajara para peques de 16 semanas a 3 años: cocina propia, inglés cada día y cheque guardería. Pide tu visita por WhatsApp.',
  demoNota: 'la escuela, el equipo, los precios y los datos',
  tema: { marca: '#c22f1b', marca2: '#2b1d14', acento: '#ffb400' },
  fuentes: { google: 'family=Baloo+2:wght@600;700;800&family=Nunito:wght@400;600;700', tit: '"Baloo 2",system-ui,sans-serif', txt: 'Nunito,system-ui,sans-serif' },
  menu: { servicios: 'Visitas y cuotas' },
  cta: { corto: 'Pedir visita', frase: 'Quiero visitar la escuela', largo: 'Pedir visita por WhatsApp' },
  chat: {
    saludo: 'Hola 👋 Soy el asistente de la Escuela Infantil Pequeñines. Pide tu visita, pregunta por plazas o escribe «mis citas».',
    sugerencias: ['Visitar la escuela el jueves', '¿Quedan plazas para un bebé?', '¿Cuánto cuesta al mes?', 'Mis citas', '¿Aceptáis el cheque guardería?'],
  },
  hero: {
    ante: 'Escuela infantil en Guadalajara · Calle Juan Diges',
    h1: 'Escuela infantil de 0 a 3 años en Guadalajara, con visita por WhatsApp',
    entrada: 'Ven a conocer las aulas, la cocina y a las educadoras antes de decidir. Escribe qué día te viene bien y te damos las horas de visita libres.',
    secundario: 'Ver visitas y cuotas',
    hechos: [['16 semanas', 'a 3 años'], ['7:30', 'a 17:30'], ['Cocina', 'propia']],
    foto: { id: 'f12602136', alt: 'La educadora con un grupo de niños en el rincón de juego del aula', tema: 'aula' },
    charla: [['yo', 'quiero visitar la escuela el jueves por la mañana'], ['el', '*Visita a la escuela* (45 min) con María, la directora. El jueves tengo libre a las 10:00 y a las 11:30.'], ['yo', '10:00'], ['el', '✅ Hecho. Jueves a las 10:00. Podéis venir con el peque.']],
  },
  tarifa: {
    h2: 'Visitas y cuotas, sin letra pequeña',
    p: 'Jornada completa (hasta 8 horas): 380 € al mes. Media jornada: 260 €. Comedor: 95 €. Matrícula: 90 € al año. La visita, la reunión de matrícula y las tutorías no cuestan nada.',
    servicios: ['visita', 'matricula', 'tutoria'],
    fotos: [
      { id: 'f156308880', alt: 'Niños sentados en sus mesas de colores en un aula luminosa', tema: 'aula' },
      { id: 'f146807361', alt: 'Parque infantil con toboganes verdes rodeado de césped', tema: 'patio' },
      { id: 'f138308724', alt: 'Edificio blanco de la escuela con ventanas de colores y zona de juegos', tema: 'escuela' },
    ],
  },
  cita: {
    h2: 'Tu visita por WhatsApp, aunque la escuela esté cerrada',
    entrada: 'El asistente contesta al momento, conoce las aulas, las cuotas y las ayudas, y solo ofrece horas de visita libres de verdad.',
    pasos: [
      ['Cuéntale qué buscas.', '«Plaza para un bebé de 8 meses», «visitar la escuela» o «mis citas».'],
      ['Elige hora.', 'Ves los huecos de visita libres y reservas con un toque. Cambiar o anular es igual de fácil.'],
      ['Ven a conocernos.', 'El día antes te llega un aviso. Podéis venir con el peque.'],
    ],
    chat: [['yo', '¿aceptáis el cheque guardería?'], ['el', 'Sí. Somos *centro autorizado*: puedes usar el cheque guardería de tu empresa y la deducción por guardería en la renta.'], ['yo', 'vale, tutoría con silvia el martes'], ['el', '*Tutoría con la educadora* con Silvia, martes. Estas horas están libres:'], ['botones', ['10:20', '16:00']], ['yo', '16:00'], ['el', '✅ Hecho. Martes a las 16:00 con Silvia. Te lo recuerdo el día antes.']],
  },
  especial: {
    id: 'adaptacion',
    h2: 'Adaptación tranquila, cocina propia e inglés cada día',
    entrada: 'Los primeros días empiezan con una o dos horas y podéis quedaros en el aula. Comen lo que cocinamos aquí, con menús para alergias, y juegan en inglés con una educadora bilingüe.',
    lista: ['Aulas de *0-1, 1-2 y 2-3* años', 'Menús para *alergias e intolerancias*', 'Entrada flexible hasta las *9:30*'],
    foto: { id: 'f73006091', alt: 'Tres educadoras de paseo de la mano de los peques con gorros naranjas', tema: 'paseo' },
    mini: { id: 'f136889353', alt: 'Edificio bajo de la escuela entre setos y árboles', tema: 'escuela' },
  },
  par: {
    id: 'aulas',
    h2: 'El aula de Silvia y el aula de Eva',
    p: 'Cada educadora con su grupo y su agenda de tutorías. Pide la tuya cuando quieras saber cómo va tu peque.',
    tarjetas: [
      { foto: { id: 'f64204180', alt: 'Una educadora da de comer a un grupo de niños pequeños en el aula', tema: 'comedor' }, h3: 'Aula de 1 a 2 años', p: 'Silvia acompaña los primeros pasos, las primeras palabras y la hora de comer.', boton: 'Pedir tutoría con Silvia', texto: 'Quiero una tutoría con Silvia' },
      { foto: { id: 'f22816801', alt: 'Dos niños juegan a la rayuela pintada con tiza en la acera', tema: 'juego' }, h3: 'Aula de 2 a 3 años', p: 'Eva prepara el paso al cole con juego, cuentos y canciones en inglés. Quedan plazas en esta aula.', boton: 'Pedir tutoría con Eva', texto: 'Quiero una tutoría con Eva' },
    ],
  },
  equipo: {
    h2: 'María, Silvia y Eva, el equipo de la escuela',
    p: 'María os enseña la escuela y lleva la matrícula. Silvia y Eva hacen las tutorías de su aula.',
    personas: {
      maria: { rolWeb: 'Directora', texto: 'Visitas a la escuela y reuniones de matrícula.' },
      silvia: { rolWeb: 'Educadora del aula de 1-2 años', texto: 'Tutorías de su aula y visitas.' },
      eva: { rolWeb: 'Educadora del aula de 2-3 años', texto: 'Tutorías de su aula.' },
    },
  },
  faq: {
    h2: 'Lo que nos preguntáis antes de la visita',
    entrada: 'Si la tuya no está, escríbela en el chat: el asistente la contesta o se la pasa a la escuela.',
    items: [
      ['¿Quedan plazas?', '@plazas'],
      ['¿Hay ayudas o cheque guardería?', '@ayudas'],
      ['¿Desde qué edad?', '@edades'],
      ['¿Cómo es el comedor?', '@comedor'],
      ['¿Cómo es la adaptación?', '@adaptacion'],
      ['¿Qué tengo que llevar?', '@llevar'],
    ],
  },
  visita: {
    h2: 'Ven a conocernos, en la calle Juan Diges',
    foto: { id: 'f155565589', alt: 'Fachada de la escuela con jardín y árboles en otoño', tema: 'escuela' },
  },
  cierre: { grande: 'Conócenos antes de decidir.', p: 'Pide tu visita esta semana, sin llamar.', boton: 'Pedir mi visita', texto: 'Quiero visitar la escuela' },
};
