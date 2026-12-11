// Web de ejemplo de la plantilla «Peluquería». Servicios, precios, equipo y horario salen del negocio.json del bot.
export default {
  clave: 'pelu', tuNegocio: 'peluquería', bot: 'Peluquería/BOT_peluqueria-bot', schema: 'HairSalon',
  nombreOficio: 'Peluquería', marcaCorta: 'Malva', elNegocio: 'la peluquería', panelDe: 'Panel de la peluquería',
  titulo: 'Peluquería Malva · Peluquería unisex en Guadalajara con cita por WhatsApp',
  descripcion: 'Peluquería unisex en Guadalajara: cortes, color, mechas, keratina, barbería y recogidos. Pide cita por WhatsApp con Ana, Bea o Rubén y te damos los huecos libres al momento.',
  demoNota: 'la peluquería, el equipo, los precios y los datos',
  tema: { marca: '#8c3b5c', marca2: '#6e2e48', acento: '#f2a7c3' },
  icono: '<path d="M6.5 3.5a3 3 0 1 0 0 6 3 3 0 0 0 0-6zm0 11a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM8.6 8.1 20.5 18M8.6 15.9 20.5 6" stroke="currentColor" stroke-width="1.9" fill="none" stroke-linecap="round"/>',
  fuentes: { google: 'family=Young+Serif&family=Figtree:wght@400;500;600;700', tit: '"Young Serif",Georgia,serif', txt: 'Figtree,system-ui,sans-serif' },
  menu: { servicios: 'Servicios y precios' },
  cta: { corto: 'Pedir cita', largo: 'Pedir cita por WhatsApp' },
  chat: {
    saludo: 'Hola 👋 Soy el asistente de Peluquería Malva. Pide cita con Ana, Bea o Rubén, pregunta precios o escribe «mis citas».',
    sugerencias: ['Corte de mujer el sábado', 'Corte y barba con Rubén', '¿Cuánto cuestan las mechas?', 'Mis citas', '¿Abrís los lunes?'],
  },
  hero: {
    ante: 'Unisex · Calle del Carmen',
    h1: 'Peluquería en Guadalajara: corte, color y barba con cita por WhatsApp',
    entrada: 'Escribe «corte con Ana el viernes por la tarde» y te damos los huecos libres al momento, contando lo que dura cada servicio. Sin llamar y sin esperar en el salón.',
    secundario: 'Ver servicios y precios',
    hechos: [['22 €', 'corte de mujer'], ['3', 'profesionales'], ['Mar a sáb', 'con cita']],
    foto: { id: 'f3667504', alt: 'La peluquera prepara el pelo de una clienta frente al espejo', tema: 'salon' },
    charla: [['yo', 'corte y barba con rubén el sábado'], ['el', '*Corte y barba* con Rubén, sábado. Tengo libre a las 10:00, 11:30 y 12:15 (45 min, 20 €).'], ['yo', '11:30'], ['el', '✅ Hecho. Sábado a las 11:30 con Rubén. Te lo recuerdo el día antes.']],
  },
  tarifa: {
    h2: 'Servicios y precios, con lo que tarda cada uno',
    p: 'El asistente ya sabe cuánto dura cada servicio: si pides un tinte, te busca un hueco de hora y media, no de veinte minutos. Las mechas y la keratina dependen del largo.',
    servicios: ['corte_mujer', 'corte_hombre', 'corte_barba', 'nino', 'peinado', 'tinte', 'mechas', 'keratina'],
    fotos: [
      { id: 'f116670878', alt: 'Las tijeras recortan el pelo de un cliente entre los dedos del peluquero', tema: 'corte' },
      { id: 'f115371513', alt: 'El peluquero da laca a contraluz junto a la ventana', tema: 'peinado' },
      { id: 'f116618025', alt: 'Dos peluqueros cortan el pelo a la vez junto a la ventana del salón', tema: 'salon' },
    ],
  },
  cita: {
    h2: 'Tu cita por WhatsApp, también con el salón cerrado',
    entrada: 'El asistente de la peluquería contesta al momento, de día y de noche, y solo ofrece huecos libres de verdad en la agenda de cada profesional.',
    pasos: [
      ['Escribe como hablas.', '«Mechas con Ana», «el sábado por la mañana» o «mis citas».'],
      ['Elige hora.', 'Ves los huecos que caben para tu servicio y reservas con un toque. Cambiar o anular es igual de fácil.'],
      ['Te lo recordamos.', 'El día antes te llega un aviso. Si es tu primer tinte, te propone la prueba de tolerancia gratis.'],
    ],
    chat: [['yo', '¿cuánto cuestan las mechas?'], ['el', 'Las *mechas o balayage* son desde 70 €, según el largo, y duran unas 2 h 30 min.'], ['yo', 'vale, con ana el viernes'], ['el', '*Mechas o balayage* con Ana, viernes. Estas horas están libres:'], ['botones', ['9:30', '16:30']], ['yo', '9:30'], ['el', '✅ Hecho. Viernes a las 9:30 con Ana. Si es tu primer color con nosotras, pásate 48 h antes para la prueba de tolerancia.']],
  },
  especial: {
    id: 'ocasiones',
    h2: 'Bodas, comuniones y los más pequeños de la casa',
    entrada: 'Para novias hacemos una prueba de peinado antes del día y, si lo necesitas, vamos a la boda. Los niños hasta 12 años tienen su propio corte, con calma y sin prisas.',
    lista: ['Recogido de fiesta: *35 €*, una hora', 'Corte infantil hasta 12 años: *11 €*', 'Pide la cita de tus hijos desde tu WhatsApp'],
    foto: { id: 'f90570401', alt: 'Una peluquera trenza el pelo de una clienta antes de un evento', tema: 'recogido' },
    mini: { id: 'f63370198', alt: 'Una niña se sienta en el sillón mientras la peluquera le peina', tema: 'ninos' },
  },
  par: {
    id: 'color',
    h2: 'Color con Ana y barbería con Rubén',
    p: 'Cada uno con su agenda. Pide con quien quieras o con el primero que esté libre: el asistente nunca te pone en dos sillones a la vez.',
    tarjetas: [
      { foto: { id: 'f102145795', alt: 'Pincel de tinte con un mechón de pelo cobrizo sobre mármol', tema: 'color' }, h3: 'Tinte, mechas y keratina con Ana', p: 'Tinte de raíz con peinado por 38 €. Mechas, balayage y alisado de keratina, presupuestados según el largo antes de empezar.', boton: 'Pedir cita con Ana', texto: 'Quiero cita con Ana para un tinte' },
      { foto: { id: 'f116533185', alt: 'El barbero perfila la barba de un cliente con peine y tijera', tema: 'barberia' }, h3: 'Barbería con Rubén', p: 'Corte de hombre por 14 €, arreglo de barba con navaja por 8 € o las dos cosas en 45 minutos por 20 €.', boton: 'Pedir cita con Rubén', texto: 'Quiero corte y barba con Rubén' },
    ],
  },
  equipo: {
    h2: 'Ana, Bea y Rubén, cada uno con su agenda',
    p: 'Cuando pides cita eliges con quién, o con cualquiera. El asistente conoce qué hace cada uno y cuánto tarda.',
    personas: {
      ana: { rolWeb: 'Color y cortes de mujer', texto: 'Tintes, mechas, balayage y keratina. También cortes de mujer e infantiles.' },
      bea: { rolWeb: 'Cortes, peinados y recogidos', texto: 'Cortes de mujer, lavar y peinar, y los recogidos de bodas y comuniones.' },
      ruben: { rolWeb: 'Barbería y cortes de hombre', texto: 'Cortes de hombre, arreglo de barba con navaja y cortes infantiles.' },
    },
  },
  faq: {
    h2: 'Lo que nos preguntáis en el salón',
    entrada: 'Si la tuya no está, escríbela en el chat: el asistente la contesta o se la pasa a la peluquería.',
    items: [
      ['¿Me atendéis sin cita?', 'Atendemos con cita para que no esperes. Si te pasas sin cita y hay un hueco libre, te cogemos, pero lo seguro es pedirla en un momento.'],
      ['¿Cómo puedo pagar?', 'Con tarjeta, efectivo o Bizum al terminar. Pedir cita no cuesta nada.'],
      ['Es mi primer tinte, ¿hace falta prueba?', 'Si es tu primer tinte con nosotras o has tenido alguna reacción, pásate 48 horas antes para una prueba de tolerancia. Es gratis.'],
      ['¿Hacéis peinados de novia?', 'Sí, con prueba de peinado antes de la boda, y vamos el mismo día si lo necesitas.'],
      ['¿Hay sitio para aparcar?', 'Hay zona azul en la misma calle y un aparcamiento público a tres minutos. El salón está a pie de calle, sin escalones.'],
      ['Voy a llegar tarde, ¿qué hago?', 'Te esperamos unos diez minutos. Si vas a tardar más, escribe «hablar con la peluquería» y vemos si se puede mover la cita.'],
    ],
  },
  visita: {
    h2: 'Ven al salón, a pie de calle en Guadalajara',
    foto: { id: 'f125486006', alt: 'El salón de la peluquería visto desde la calle, con los sillones y los espejos', tema: 'salon' },
  },
  cierre: { grande: '¿Toca corte? Tienes hueco esta semana.', p: 'Se pide en un minuto, sin llamar.', boton: 'Pedir mi cita ahora' },
};
