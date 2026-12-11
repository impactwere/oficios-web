// Web de ejemplo de la plantilla «Veterinaria». Servicios, precios, equipo y horario salen del negocio.json del bot.
export default {
  clave: 'vet', tuNegocio: 'clínica veterinaria', bot: 'Veterinaria/BOT_veterinaria-bot', schema: 'VeterinaryCare',
  nombreOficio: 'Clínica veterinaria', marcaCorta: 'Huellas', elNegocio: 'la clínica', panelDe: 'Panel de la clínica',
  titulo: 'Clínica Veterinaria Huellas · Veterinario en Guadalajara con cita por WhatsApp',
  descripcion: 'Clínica veterinaria en Guadalajara para perros, gatos y exóticos pequeños: consultas, vacunas, desparasitación, microchip, revisión geriátrica y peluquería canina. Pide cita por WhatsApp.',
  demoNota: 'la clínica, el equipo, los precios y los datos',
  tema: { marca: '#8a6223', marca2: '#6e4e1c', acento: '#E5B567' },
  fuentes: { google: 'family=Bitter:wght@500;600;700&family=Nunito+Sans:wght@400;600;700', tit: 'Bitter,Georgia,serif', txt: '"Nunito Sans",system-ui,sans-serif' },
  menu: { servicios: 'Servicios y precios' },
  cta: { corto: 'Pedir cita', largo: 'Pedir cita por WhatsApp' },
  chat: {
    saludo: 'Hola 👋 Soy el asistente de la Clínica Veterinaria Huellas. Pide cita para tu mascota, pregunta precios o escribe «mis citas».',
    sugerencias: ['Vacuna para mi perro el viernes', 'Peluquería canina el sábado', 'Tengo un cachorro nuevo', 'Mis citas', '¿Atendéis conejos?'],
  },
  hero: {
    ante: 'Veterinario en Guadalajara · Calle Francisco Aritio',
    h1: 'Clínica veterinaria en Guadalajara, con cita por WhatsApp',
    entrada: 'Consulta, vacunas, desparasitación o un baño en la peluquería. Escribe qué necesita tu mascota y te damos las horas libres al momento.',
    secundario: 'Ver servicios',
    hechos: [['35 €', 'consulta general'], ['Perros', 'gatos y exóticos'], ['Lun a sáb', 'con cita']],
    foto: { id: 'f112242866', alt: 'Un perrito blanco contento en la consulta junto a la veterinaria con el fonendo', tema: 'consulta', pos: '22% 50%' },
    charla: [['yo', 'vacuna para mi perro el viernes'], ['el', '*Vacunación*, viernes. Tengo libre a las 10:20, 12:00 y 18:40 (20 min, desde 30 €).'], ['yo', '18:40'], ['el', '✅ Hecho. Viernes a las 18:40. Trae su cartilla, por favor 🐾']],
  },
  tarifa: {
    h2: 'Servicios y precios, con lo que dura cada visita',
    p: 'El asistente sabe cuánto dura cada cosa y qué veterinario la hace. Las vacunas, la desparasitación y la peluquería dependen del tamaño y de lo que necesite.',
    servicios: ['consulta', 'vacuna', 'desparasitacion', 'chip', 'peluqueria', 'geriatrica', 'esterilizacion'],
    fotos: [
      { id: 'f51698583', alt: 'Dos veterinarias auscultan a un bulldog en la mesa de la consulta', tema: 'consulta' },
      { id: 'f15441443', alt: 'Auscultan a un cachorro muy pequeño con el fonendo', tema: 'cachorro' },
      { id: 'f220818', alt: 'El veterinario revisa a un gato negro en la mesa de la consulta', tema: 'gato' },
    ],
  },
  cita: {
    h2: 'Cita para tu mascota por WhatsApp, a cualquier hora',
    entrada: 'El asistente contesta al momento, conoce la agenda de Sergio, Paula y Rocío y te recuerda la cita el día antes. Si es algo urgente, te dice qué hacer.',
    pasos: [
      ['Escribe como hablas.', '«Vacuna para mi gata», «baño para Toby el sábado» o «mis citas».'],
      ['Elige hora.', 'Ves los huecos libres y reservas con un toque. Cambiar o anular es igual de fácil.'],
      ['Te lo recordamos.', 'El día antes te llega un aviso. Si hay analítica, te recuerda que venga en ayunas.'],
    ],
    chat: [['yo', 'tengo un cachorro nuevo'], ['el', '¡Enhorabuena! 🐾 Para un cachorro hacemos primera consulta, desparasitación, plan de vacunas y microchip. ¿Te doy cita?'], ['yo', 'sí, el martes'], ['el', '*Consulta general*, martes. Estas horas están libres:'], ['botones', ['10:30', '17:30']], ['yo', '17:30'], ['el', '✅ Hecho. Martes a las 17:30. Si ya tiene cartilla, tráela.']],
  },
  especial: {
    id: 'etapas',
    h2: 'De cachorro a mayor, en cada etapa',
    entrada: 'Para un cachorro: primera consulta, desparasitación, vacunas y microchip con pasaporte. A partir de los 8 años, una revisión geriátrica completa con analítica.',
    lista: ['Microchip y pasaporte europeo: *45 €*', 'Revisión geriátrica con analítica: *75 €*', 'Consulta de esterilización: *gratis*'],
    foto: { id: 'f85626006', alt: 'Un perro mayor descansa en su cama con su juguete', tema: 'mayor' },
    mini: { id: 'f203239522', alt: 'Un perro de pelo largo gris y blanco mira a la cámara en el jardín', tema: 'perro' },
  },
  par: {
    id: 'cuidados',
    h2: 'Peluquería canina con Rocío y gatos con Paula',
    p: 'Cada una con su agenda. El asistente sabe qué hace cada una, así que no te ofrece un baño en hora de quirófano.',
    tarjetas: [
      { foto: { id: 'f199649588', alt: 'Un yorkshire recién peinado sobre la mesa de la peluquería', tema: 'peluqueria' }, h3: 'Peluquería canina', p: 'Baño, corte y uñas desde 30 €, según el tamaño. Hora y media para que salga como nuevo.', boton: 'Pedir cita con Rocío', texto: 'Quiero cita de peluquería canina' },
      { foto: { id: 'f41688981', alt: 'Una veterinaria sujeta con cuidado a un gatito negro en la consulta', tema: 'gato' }, h3: 'Gatos y exóticos', p: 'Paula atiende gatos, conejos, hurones, cobayas y aves pequeñas. Para reptiles, pregúntanos antes.', boton: 'Pedir cita con Paula', texto: 'Quiero cita con Paula para mi gato' },
    ],
  },
  equipo: {
    h2: 'Sergio, Paula y Rocío',
    p: 'Cuando pides cita eliges con quién, o con cualquiera. El asistente sabe qué hace cada uno.',
    personas: {
      sergio: { rolWeb: 'Veterinario · medicina general y cirugía', texto: 'Consultas, vacunas, revisiones de mayores y valoración de esterilización.' },
      paula: { rolWeb: 'Veterinaria · gatos y exóticos', texto: 'Consultas de gatos, conejos, hurones y aves pequeñas, y todas las vacunas.' },
      rocio: { rolWeb: 'Peluquera canina', texto: 'Baño, corte y uñas, con tiempo para que tu perro esté tranquilo.' },
    },
  },
  faq: {
    h2: 'Lo que nos preguntáis en la consulta',
    entrada: 'Si la tuya no está, escríbela en el chat: el asistente la contesta o se la pasa a la clínica.',
    items: [
      ['¿Atendéis animales exóticos?', '@exoticos'],
      ['¿Cada cuánto hay que desparasitar?', '@desparasitar_cada'],
      ['¿Qué vacunas necesita?', '@calendario'],
      ['¿Tiene que venir en ayunas?', '@ayuno'],
      ['¿Trabajáis con seguros de mascotas?', '@seguro'],
      ['¿Cuándo tengo que preocuparme?', '@sintomas'],
    ],
  },
  visita: {
    h2: 'Ven a la clínica, en la calle Francisco Aritio',
    apertura: ['De lunes a viernes: 10:00 a 14:00 y 17:00 a 20:30', 'Sábados: 10:00 a 13:30', 'Urgencias: 24 horas, por teléfono'],
    foto: { id: 'f199649577', alt: 'Sala de exploración de la clínica con la mesa y la lámpara', tema: 'clinica' },
  },
  cierre: { grande: 'Su revisión, sin esperas al teléfono.', p: 'Se pide en un minuto, también de noche.', boton: 'Pedir cita para mi mascota' },
};
