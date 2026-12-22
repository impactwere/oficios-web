// Restaurante Casa Encina · el mantel de cuadros. La portada es un plato vacío con el titular dentro; la carta trae cada plato a la
// mesa; la reserva pone los cubiertos. Carta, precios, menú y horas salen de la ficha del bot.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PLATOS = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..', 'restaurante', 'platos');
const FOTO = [[/croqueta/i, 'croquetas'], [/tomate/i, 'tomate'], [/setas/i, 'setas'], [/quesos/i, 'quesos'], [/cordero/i, 'cordero'], [/chulet/i, 'chuleton'], [/bacalao/i, 'bacalao'], [/arroz/i, 'arroz'], [/tarta/i, 'tarta-queso'], [/flan/i, 'flan'], [/torrija/i, 'torrija']];
const foto = (n) => { const f = (FOTO.find(([re]) => re.test(n)) || [])[1]; return f && fs.existsSync(path.join(PLATOS, `${f}.webp`)) ? f : ''; };
const euros = (n) => `${Number(n).toLocaleString('es-ES', { minimumFractionDigits: Number.isInteger(Number(n)) ? 0 : 2 })}\u00a0€`;
const parte = (s) => { const m = s.match(/^(.*?)\s*\((.*)\)\s*$/); return m ? [m[1], m[2]] : [s, '']; };

export default (h) => {
  const { esc, n, pedir } = h; const menu = n.menuDia.split('\n').map((l) => l.replace(/^•\s*/, '')); const precioMenu = (n.menuDia.match(/(\d+(?:[.,]\d+)?)\s*€/) || [])[1]; const opciones = (re) => (menu.find((l) => re.test(l)) || '').replace(/^[^:]*:\s*/, '');
  const DIAS = [[2, 'Mar', 'martes'], [3, 'Mié', 'miércoles'], [4, 'Jue', 'jueves'], [5, 'Vie', 'viernes'], [6, 'Sáb', 'sábado'], [0, 'Dom', 'domingo']].filter(([d]) => n.servicios.comida.dias.includes(d) || n.servicios.cena.dias.includes(d));
  const horas = { comida: { dias: n.servicios.comida.dias, horas: n.servicios.comida.horas }, cena: { dias: n.servicios.cena.dias, horas: n.servicios.cena.horas } };
  return {
    color: '#1f5540', clase: 'encina',
    cabecera: h.cabecera({ marca: '<span>Casa Encina</span>', enlaces: [['carta', 'Carta'], ['menu-del-dia', 'Menú del día'], ['reservar', 'Reservar'], ['preguntas', 'Preguntas'], ['visita', 'Cómo llegar']] }),
    principal: `
<section class="portada" aria-labelledby="t1">
  <div class="lienzo" id="mantel">${h.reserva('mantel', true)}</div>
  <div class="en-el-plato">
    <h1 id="t1">La mesa está puesta</h1>
    <p>Cocina castellana en la plaza de la Fuente, en Guadalajara. Asados, guisos y menú del día.</p>
    <div class="acciones">${pedir('Reservar mesa por WhatsApp', 'Quiero reservar mesa', 'btn', true)}<a class="enlace" href="#carta">Ver la carta</a></div>
  </div>
</section>

<section class="carta" id="carta" aria-labelledby="t2">
  <div class="carta-mesa"><div class="lienzo" id="fuente">${h.reserva('fuente')}</div></div>
  <div class="carta-lista">
    <h2 id="t2">La carta</h2>
    ${n.carta.map((s) => `<h3>${esc(s.seccion)}</h3>
    <ul>${s.platos.map(([nom, p]) => { const [a, b] = parte(nom), f = foto(nom); return `<li${f ? ` data-plato="${f}"` : ''}><b>${esc(a)}${b ? `<small>${esc(b)}</small>` : ''}</b><span>${euros(p)}</span></li>`; }).join('')}</ul>`).join('\n    ')}
    <p>Si tienes alguna alergia, dilo al reservar y lo preparamos aparte.</p>
    ${pedir('Preguntar por un plato', '¿Tenéis opciones sin gluten?', 'btn btn-2')}
  </div>
</section>

<section class="menu-dia" id="menu-del-dia" aria-labelledby="t3">
  <div class="wrap menu-rejilla">
    <h2 id="t3"><span>Menú del día</span> <b>${esc(precioMenu)}&nbsp;€</b></h2>
    <div><p>De martes a viernes al mediodía, con pan, bebida y postre o café.</p>
    <dl><dt>De primero</dt><dd>${esc(opciones(/^Primeros/))}</dd><dt>De segundo</dt><dd>${esc(opciones(/^Segundos/))}</dd></dl>
    ${pedir('¿Qué hay hoy?', '¿Qué hay de menú del día?', 'btn')}</div>
  </div>
</section>

<section class="reservar" id="reservar" aria-labelledby="t4">
  <div class="reservar-mesa"><div class="lienzo" id="mesa">${h.reserva('mesa')}</div></div>
  <form class="reservar-pide" id="reserva" data-horas='${JSON.stringify(horas)}'>
    <h2 id="t4">¿Cuántos sois?</h2>
    <div class="cuantos"><button type="button" id="menos" aria-label="Uno menos">−</button><p aria-live="polite"><b id="cuantos">4</b> <span>personas</span></p><button type="button" id="mas" aria-label="Uno más">+</button></div>
    <fieldset class="opciones"><legend>Día</legend><div class="tanda">${DIAS.map(([d, corto, largo]) => `<label><input type="radio" name="dia" value="${d}"${d === 5 ? ' checked' : ''}><span aria-hidden="true">${corto}</span><span class="oculto">${largo}</span></label>`).join('')}</div></fieldset>
    <fieldset class="opciones"><legend>Hora</legend><div id="horas"></div></fieldset>
    ${pedir('Mesa para 4 el viernes a las 21:00', 'Mesa para 4 el viernes a las 21:00', 'btn', true).replace('<button', '<button id="pedir-mesa"')}
    <p class="nota">El asistente mira si queda mesa y te la guarda. ${pedir(`¿Sois más de ${n.maxPersonasBot}?`, 'Somos 12, ¿tenéis menú de grupo?', 'enlace')}</p>
  </form>
</section>

<section class="dudas" id="preguntas" aria-labelledby="t5">
  <div class="wrap dudas-rejilla"><h2 id="t5">Antes de sentarte</h2>${h.faqHtml()}</div>
</section>

<section class="visita" id="visita" aria-labelledby="t6">
  <div class="visita-foto">${h.foto('f62120125', 'Mesas puestas con copas y flores blancas en el comedor del restaurante', { sizes: '100vw' })}</div>
  <div class="wrap dudas-rejilla">
    <h2 id="t6">Plaza de la Fuente</h2>
    <div>${h.horarioHtml()}
    <div class="acciones">${pedir('Reservar mesa por WhatsApp', 'Quiero reservar mesa', 'btn', true)}<a class="btn btn-2" href="${h.maps}" target="_blank" rel="noopener">Cómo llegar</a></div></div>
  </div>
</section>`,
  };
};
