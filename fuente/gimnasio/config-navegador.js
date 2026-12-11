// Ficha del gimnasio y ajustes del bot cuando corre en el navegador (sustituye a src/config.js del bot).
import negocioJson from 'bot-ficha';

// La carpeta de la web del gimnasio (/gimnasio/): sale de dónde se cargó bot.js (igual desde la web que desde panel/)
const script = globalThis.document?.currentScript?.src || globalThis.location?.href || '';
export const RAIZ_WEB = script ? new URL('./', script).href : '/';
export const RAIZ = '/';
export const DIR_DATOS = '/datos';
export const PUERTO = 0;
// el bot hace los enlaces de pago como `${BASE_URL}/pago/<id>`: aquí van a la página pago/ de la web
export const BASE_URL = `${RAIZ_WEB}pago/#`;
export const negocio = { ...negocioJson, identidad: { ...negocioJson.identidad, logo: `${RAIZ_WEB}icono.svg` } };
export const cloud = { token: '', phoneId: '', verifyToken: '', appSecret: '', version: 'v23.0' };
