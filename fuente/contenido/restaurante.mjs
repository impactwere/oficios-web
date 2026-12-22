// Web de ejemplo de la plantilla «Restaurante». La carta, los precios, el horario y las preguntas salen del negocio.json
// del bot (Plantillas/Restaurante/BOT_restaurante-bot): si el dueño cambia un plato allí, la web cambia al regenerar.
const plato = (p) => (Array.isArray(p) ? { nombre: p[0], precio: Number(p[1]) } : (() => { const m = String(p).match(/^(.*?)\s+(\d+(?:[.,]\d+)?)$/); return m ? { nombre: m[1], precio: Number(m[2].replace(',', '.')) } : { nombre: String(p), precio: NaN }; })());
const euros = (n) => `${String(n).replace('.', ',')} €`;
// el precio del menú del día, tal como lo escribe el dueño en la ficha («… : 14,50 €»)
const precioMenu = (n) => { const m = String(n.menuDia || '').match(/(\d+(?:[.,]\d+)?)\s*€/); return m ? euros(m[1].replace('.', ',')) : ''; };
// «M a D»: el primer y el último día de la semana con comidas (servicio «comida» de la ficha)
const LETRA = ['D', 'L', 'M', 'X', 'J', 'V', 'S'];
const diasComida = (n) => { const d = (n.servicios?.comida?.dias || []).map((x) => (Number(x) + 6) % 7).sort((a, b) => a - b); return d.length ? `${LETRA[(d[0] + 1) % 7]} a ${LETRA[(d[d.length - 1] + 1) % 7]}` : '—'; };

export default {
  clave: 'restaurante', tuNegocio: 'restaurante', bot: 'Restaurante/BOT_restaurante-bot', schema: 'Restaurant',
  nombreOficio: 'Restaurante', marcaCorta: 'Casa Encina', elNegocio: 'el restaurante', panelDe: 'Panel del restaurante',
  titulo: 'Casa Encina · Cocina castellana, reserva por WhatsApp',
  descripcion: 'Restaurante de cocina castellana en Guadalajara: asados, guisos y menú del día. Reserva mesa por WhatsApp a cualquier hora y consulta la carta.',
  demoNota: 'el restaurante, la carta, los precios y los datos',
  creditosExtra: 'Los platos de la carta son imágenes ilustrativas hechas con IA.',
  loQueGuarda: 'tu reserva', lasTuyas: 'tus reservas',
  icono: '<path d="M7 2v8a2 2 0 0 0 2 2v10h2V12a2 2 0 0 0 2-2V2h-1.6v6.5h-1V2H8.6v6.5h-1V2zm10 0c-2 0-3.5 2.5-3.5 6v5h2.3v9H18V2z"/>',
  tema: { marca: '#1f5540', marca2: '#12382a', acento: '#e9c46a' },
  fuentes: { google: 'family=Fraunces:opsz,wght@9..144,500;9..144,600&family=Figtree:wght@400;500;600', tit: 'Fraunces,Georgia,serif', txt: 'Figtree,system-ui,sans-serif' },
  menu: { servicios: 'Carta', cita: 'Reservar mesa' },
  cta: { corto: 'Reservar', frase: 'Quiero reservar mesa', largo: 'Reservar mesa por WhatsApp' },
  chat: {
    saludo: 'Hola 👋 Soy el asistente de Casa Encina. Reserva mesa, pregunta por la carta o escribe «mis reservas».',
    sugerencias: ['Mesa para 4 el viernes a las 21:00', '¿Qué hay de menú del día?', '¿Tenéis opciones sin gluten?', 'Mis reservas', '¿Abrís hoy?'],
  },
  hero: {
    ante: 'Cocina castellana en Guadalajara · Plaza de la Fuente',
    h1: 'Asados, guisos y menú del día en Guadalajara, con mesa reservada por WhatsApp',
    entrada: 'Escribe cuántos sois y cuándo queréis venir: el asistente te dice al momento qué horas tienen mesa libre y te la guarda.',
    secundario: 'Ver la carta',
    hechos: (n) => [[String((n.mesas || []).length), 'mesas'], [precioMenu(n) || 'Casero', precioMenu(n) ? 'menú del día' : 'menú del día'], [diasComida(n), 'comidas']],
    foto: { id: 'f62120125', alt: 'Mesas puestas con copas y flores blancas en el comedor del restaurante', tema: 'comedor' },
    charla: [['yo', 'mesa para 4 el sábado a las 21:30'], ['el', 'El sábado a las *21:30* tengo mesa para 4 en el salón. ¿A nombre de quién la pongo?'], ['yo', 'Marta, y una trona porfa'], ['el', '✅ Reservado: sábado 21:30, 4 personas, a nombre de Marta. Apunto la trona en la nota.']],
  },
  tarifa: {
    h2: 'La carta, con el precio de cada plato',
    p: 'Cocina casera de la tierra: asados en horno de leña, guisos y postres hechos aquí cada día. Pregunta por los alérgenos en el chat o en sala.',
    frase: '¿Qué lleva {s}?',
    fotos: [
      { id: 'f11854579', alt: 'Cordero asado dorado con patatas en la fuente de barro', tema: 'asado' },
      { id: 'f120400137', alt: 'Ensalada de tomate con cebolla y bonito en un plato blanco', tema: 'ensalada' },
      { id: 'f7911690', alt: 'Dos croquetas caseras en un plato con un palillo', tema: 'croquetas' },
    ],
  },
  // Tres platos de cada sección de la carta, con su precio: salen de la ficha del bot
  servicios: (n) => (n.carta || []).flatMap((s) => s.platos.slice(0, 3).map(plato).filter((p) => p.precio > 0).map((p) => ({ nombre: p.nombre, detalle: s.seccion, precioTexto: euros(p.precio) }))),
  cita: {
    h2: 'Tu mesa por WhatsApp, aunque estemos en pleno servicio',
    entrada: 'El asistente contesta al momento, solo ofrece horas con mesa libre de verdad y apunta alergias, tronas o cumpleaños para que la cocina lo sepa.',
    pasos: [
      ['Dinos cuántos y cuándo.', '«Mesa para 2 el jueves por la noche» o «mis reservas».'],
      ['Elige hora.', 'Ves las horas con mesa libre y reservas con un toque. Cambiar o cancelar es igual de fácil.'],
      ['Te esperamos.', 'El día antes te llega un recordatorio para confirmar, y si no puedes venir, la mesa queda para otro.'],
    ],
    chat: [['yo', '¿tenéis algo sin gluten?'], ['el', 'Sí: carnes y pescados a la plancha, ensaladas y arroz. *Avísanos al reservar* y lo preparamos aparte.'], ['yo', 'vale, mesa para 2 el jueves'], ['el', '*Jueves, 2 personas.* Estas horas tienen mesa libre:'], ['botones', ['14:00', '21:00']], ['yo', '21:00'], ['el', '✅ Reservado. Jueves a las 21:00, 2 personas. Apunto «sin gluten» en la nota.']],
  },
  especial: {
    id: 'menu-del-dia',
    h2: 'Menú del día, de martes a viernes al mediodía',
    entrada: 'Primero, segundo, pan, bebida y postre o café. El dueño lo cambia cada mañana desde el panel y el asistente lo cuenta al momento a quien pregunte.',
    lista: (n) => [precioMenu(n) ? `*${precioMenu(n)}* con pan, bebida y postre o café` : 'Con pan, bebida y postre o café', 'Primeros y segundos *a elegir*', 'Pregunta «¿qué hay hoy de menú?» en el chat'],
    foto: { id: 'f38621012', alt: 'Bacalao al pil-pil en una cazuela de barro', tema: 'bacalao' },
    mini: { id: 'f201760281', alt: 'Panecillos recién salidos del horno de leña en una cesta', tema: 'pan' },
  },
  par: {
    id: 'postres',
    h2: 'Postres de la casa y celebraciones',
    p: 'Para un cumpleaños, trae tu tarta o pídenos la nuestra. Para grupos de más de 8, preparamos el reservado contigo.',
    tarjetas: [
      { foto: { id: 'f10225888', alt: 'Porción de tarta de queso con frambuesas y arándanos', tema: 'tarta' }, h3: 'Tarta de queso de la casa', p: 'Hecha aquí cada día. Si celebras algo, apúntalo en la nota de la reserva y te sacamos la tarta con velas.', boton: 'Reservar para un cumpleaños', texto: 'Quiero reservar mesa para un cumpleaños' },
      { foto: { id: 'f10294310', alt: 'Flan de huevo con caramelo en un plato de cristal', tema: 'flan' }, h3: 'Flan casero, también para grupos', p: 'Para comidas de empresa y celebraciones: menús de grupo con entrantes para compartir, principal a elegir, postre y bebida. Escríbenos y lo preparamos contigo.', boton: 'Preguntar por un grupo', texto: 'Somos 12, ¿tenéis menú de grupo?' },
    ],
  },
  faq: {
    h2: 'Lo que nos preguntáis antes de venir',
    entrada: 'Si la tuya no está, escríbela en el chat: el asistente la contesta o se la pasa al restaurante.',
    items: [
      ['¿Tenéis opciones sin gluten?', '@celiaco'],
      ['¿Dónde veo los alérgenos?', '@alergias'],
      ['¿Hay platos vegetarianos?', '@vegetariano'],
      ['¿Puedo ir con niños?', '@ninos'],
      ['¿Tenéis terraza?', '@terraza'],
      ['¿Hay que pagar señal para reservar?', '@senal'],
      ['¿Hacéis comida a domicilio?', '@domicilio'],
    ],
  },
  visita: {
    h2: 'Ven a Casa Encina, en la Plaza de la Fuente',
    foto: { id: 'f91032253', alt: 'Comedor del restaurante con mesas de madera y luz de la ventana', tema: 'comedor' },
  },
  cierre: { grande: 'Tu mesa, sin llamar.', p: 'Reserva para esta semana en un minuto.', boton: 'Reservar mi mesa ahora', texto: 'Quiero reservar mesa' },
};
