// Web de ejemplo del sector «Asesoría». El bot es el de citas (el mismo código que el de la óptica) con una ficha INVENTADA que vive aquí:
// fuente/fichas/asesoria.json. Las fechas del calendario son las habituales de la Agencia Tributaria (revisar si cambian los plazos).
export default {
  clave: 'asesoria', tuNegocio: 'asesoría', bot: 'Óptica/BOT_optica-bot', ficha: 'asesoria.json', schema: 'AccountingService',
  nombreOficio: 'Asesoría', marcaCorta: 'Matriz', elNegocio: 'la asesoría', panelDe: 'Panel de la asesoría',
  titulo: 'Asesoría Matriz · Autónomos, empresas y renta en Guadalajara',
  descripcion: 'Asesoría en Guadalajara: alta de autónomo, trimestres, renta, nóminas y empresas. Precios por escrito, primera consulta gratis y cita por WhatsApp.',
  demoNota: 'la asesoría, los tickets, los precios, el equipo y los datos',
  tema: { marca: '#1f35b5', marca2: '#142380', acento: '#f7c3cf' },
  icono: '<path d="M8 2h13v15h-2.200V4.200H8zM3 7h13v15H3zm3 4v1.800h7V11zm0 4v1.800h7V15z"/>'.replaceAll('00', ''),
  cta: { corto: 'Pedir cita', largo: 'Pedir cita por WhatsApp' },
  chat: {
    saludo: 'Hola 👋 Soy el asistente de Asesoría Matriz. Pide cita, pregunta plazos o precios, o cuéntame qué necesitas.',
    sugerencias: ['Quiero hacerme autónomo', '¿Hasta cuándo se presenta el IVA?', 'Cita para la renta', '¿Puedo llevar los tickets sin ordenar?', 'Mis citas'],
  },
  tarifa: {},
  equipo: { personas: { nuria: { texto: 'Trimestres y renta. Lee las cartas de Hacienda para que no las leas tú.' }, sergio: { texto: 'Contratos, nóminas y altas. Lo que pasa cuando contratas a alguien.' }, paloma: { texto: 'Empresas: si te conviene montarla, cómo y cuánto cuesta mantenerla.' } } },
  faq: { items: [['¿Puedo llevar los tickets sin ordenar?', '@tickets'], ['¿Cuánto cuesta al mes?', '@mensual'], ['Estoy con otra asesoría, ¿es difícil cambiar?', '@cambiar'], ['¿Qué papeles llevo el primer día?', '@que_llevar'], ['¿Se puede hacer todo sin ir?', '@online'], ['¿Cuánto se paga de autónomo?', '@cuota']] },
  visita: {},
};
