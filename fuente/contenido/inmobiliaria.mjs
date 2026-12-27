// Web de ejemplo del sector «Inmobiliaria». El bot es el de citas (el mismo código que el de la óptica) con una ficha INVENTADA que vive
// aquí: fuente/fichas/inmobiliaria.json. Las citas son visitas a cada vivienda. Las viviendas, en fuente/disenos/inmobiliaria/pisos.js.
export default {
  clave: 'inmobiliaria', tuNegocio: 'inmobiliaria', bot: 'Óptica/BOT_optica-bot', ficha: 'inmobiliaria.json', schema: 'RealEstateAgent',
  nombreOficio: 'Inmobiliaria', marcaCorta: 'Portal 9', elNegocio: 'la inmobiliaria', panelDe: 'Panel de la inmobiliaria',
  titulo: 'Portal 9 · Inmobiliaria en Guadalajara, visitas por WhatsApp',
  descripcion: 'Inmobiliaria en Guadalajara: casas en venta y alquiler que se ven por dentro antes de ir, con el sol de cada hora. Pide la visita por WhatsApp.',
  // aquí lo que se pide es la visita (gratis), pero quien pregunta «¿cuánto cuesta?» quiere el precio de la casa: precioTexto, en la ficha
  codigo: [["const precioTxt = (s) => (s.precio === 0 ?", "const precioTxt = (s) => (s.precioTexto ? s.precioTexto : s.precio === 0 ?"]],
  demoNota: 'la inmobiliaria, las viviendas, los precios, el equipo y los datos',
  tema: { marca: '#171611', marca2: '#000000', acento: '#ffd400' },
  icono: '<path d="M12 2a7 7 0 0 0-1 13.9L9 22h4.5c3.3-2.6 5.5-6.8 5.5-13A7 7 0 0 0 12 2zm0 4a3 3 0 1 1 0 6 3 3 0 0 1 0-6z"/>',
  cta: { corto: 'Pedir visita', largo: 'Pedir visita por WhatsApp', frase: 'Quiero ver una casa' },
  chat: {
    saludo: 'Hola 👋 Soy el asistente de Portal 9. Dime qué casa quieres ver y cuándo te viene bien, o pregunta por precios, gastos y papeles.',
    sugerencias: ['Ver el ático el jueves por la tarde', 'Quiero vender mi piso', '¿Admiten mascotas en el estudio?', '¿Qué comisión cobráis?', 'Mis citas'],
  },
  vender: {
    p: 'Vamos, medimos y te decimos por cuánto se vende de verdad en tu calle. Por escrito, gratis y sin compromiso.',
    pasos: [['La vemos', 'Tres cuartos de hora. Medimos y miramos la luz, la finca y los papeles.'], ['La enseñamos', 'Con su maqueta, para que solo venga quien ya sabe que le encaja.'], ['La vendes', 'Cobramos el 3 % más IVA, y solo si se vende.']],
  },
  tarifa: {},
  equipo: { personas: { elena: { texto: 'Vende pisos y los valora. El ático y el piso del Río los lleva ella.' }, marcos: { texto: 'Alquileres: contrato, fianza y que todo funcione el primer día.' }, ines: { texto: 'Casas con patio, herencias y papeles que llevan años en un cajón.' } } },
  faq: { items: [['¿Qué comisión cobráis?', '@honorarios'], ['¿Qué gastos hay además del precio?', '@gastos'], ['¿Qué piden para alquilar?', '@fianza'], ['¿Qué papeles necesito para vender?', '@vender_papeles'], ['¿Se puede negociar?', '@negociable'], ['¿Ayudáis con la hipoteca?', '@hipoteca']] },
  visita: {},
};
