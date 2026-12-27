// Los tickets de la caja: comercio, qué es, importe con IVA y día. Todo inventado.
export const TICKETS = [
  ['Papelería Lápiz', 'Folios y tóner', 48.4, '14 ene'], ['Gasolinera El Cruce', 'Gasóleo', 62.1, '29 ene'], ['Imprenta Dos Tintas', 'Tarjetas', 96.8, '11 feb'], ['Bar La Esquina', 'Menú con cliente', 27.6, '26 feb'], ['Ferretería Tuerca', 'Broca y tacos', 18.15, '19 mar'],
  ['Telefonía Hilo', 'Línea y fibra', 54.45, '4 abr'], ['Aparcamiento Centro', 'Tres horas', 7.2, '23 abr'], ['Mensajería Lince', 'Dos envíos', 21.3, '9 may'], ['Tejidos Alcor', 'Ropa de trabajo', 72.6, '28 may'], ['Papelería Lápiz', 'Archivadores', 15.9, '17 jun'],
  ['Hostal Miralrío', 'Noche de feria', 66, '8 jul'], ['Tren a Madrid', 'Ida y vuelta', 23.8, '16 jul'], ['Ferretería Tuerca', 'Escalera', 89.54, '5 ago'], ['Gasolinera El Cruce', 'Gasóleo', 58.7, '2 sep'], ['Informática Bit', 'Ratón y cable', 31.46, '21 sep'],
  ['Imprenta Dos Tintas', 'Rótulo', 145.2, '7 oct'], ['Mensajería Lince', 'Un envío', 11.9, '24 oct'], ['Seguros Ancla', 'Responsabilidad civil', 132, '12 nov'], ['Bar La Esquina', 'Café de equipo', 9.4, '27 nov'], ['Floristería Tallo', 'Regalo a clientes', 42.35, '18 dic'],
];
export const TRIMESTRES = [['Enero a marzo', '20 de abril'], ['Abril a junio', '20 de julio'], ['Julio a septiembre', '20 de octubre'], ['Octubre a diciembre', '30 de enero']];
const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
export const trimestre = (t) => Math.floor(MES.indexOf(t[3].split(' ')[1]) / 3);
