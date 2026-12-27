// Asesoría Matriz · papel autocopiativo: blanco, amarillo y rosa, y la tinta azul del calco. La portada es la caja de zapatos llena de
// tickets, que se ordena sola. Debajo, lo que toca cada mes según quién seas (fechas de la Agencia Tributaria) y la hoja de precios por triplicado.
import { TRIMESTRES } from './tickets.js';
const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
// [mes, día, qué, para quién]: a autónomo · e empresa · p particular
const FECHAS = [[0, 30, 'IVA e IRPF del último trimestre, y el resumen del año', 'a'], [0, 30, 'IVA del último trimestre y su resumen anual', 'e'], [1, 28, 'Operaciones con terceros de más de 3.005 €', 'ae'], [3, 20, 'IVA e IRPF del primer trimestre', 'a'], [3, 20, 'IVA y pago a cuenta de sociedades', 'e'], [3, 8, 'Se abre la renta', 'pa'], [5, 30, 'Último día de la renta', 'pa'], [6, 20, 'IVA e IRPF del segundo trimestre', 'a'], [6, 20, 'IVA del segundo trimestre', 'e'], [6, 25, 'Impuesto de sociedades', 'e'], [6, 30, 'Cuentas anuales en el Registro', 'e'], [9, 20, 'IVA e IRPF del tercer trimestre', 'a'], [9, 20, 'IVA y pago a cuenta de sociedades', 'e'], [10, 5, 'Segundo pago de la renta, si la partiste en dos', 'pa'], [11, 20, 'Tercer pago a cuenta de sociedades', 'e']];
export default (h) => {
  const { esc, precio, dura, pedir, frase, servicios, c } = h;
  const hoja = (n) => `<ul>${servicios.map((s) => `<li><button type="button" data-chat data-texto="${esc(frase(s))}"><b>${esc(s.nombre)}</b><span>${esc(s.detalle)}</span><i>${esc(precio(s))}</i></button></li>`).join('')}</ul>`;
  return {
    color: '#f7c3cf', clase: 'matriz',
    cabecera: h.cabecera({ marca: '<span>Matriz</span>', enlaces: [['calendario', 'Qué toca y cuándo'], ['precios', 'Precios'], ['preguntas', 'Preguntas'], ['visita', 'Dónde estamos']] }),
    principal: `
<section class="monton" id="monton">
  <div class="wrap monton-dice">
    <h1>Tráenos la caja de zapatos</h1>
    <div><p>Asesoría en Guadalajara para autónomos, empresas y la renta. Los tickets, como estén: ya los ordenamos nosotros.</p>
    <div class="acciones">${pedir('Pedir consulta gratis', 'Quiero pedir la primera consulta', 'btn', true)}<button type="button" class="btn btn-2" id="ordena" aria-pressed="false" hidden><span data-rotulo>Ordénalos</span></button></div></div>
  </div>
  <div class="tickets lienzo" id="tickets">${h.reserva('tickets', true)}
    <ol class="montones" aria-label="Los trimestres y su fecha límite">${TRIMESTRES.map(([a, b]) => `<li><b>${a.replace(/^(\w{3})(\w+)( a )(\w{3})(\w+)$/, '$1<i>$2</i>$3$4<i>$5</i>')}</b><span><i>hasta el </i>${b}</span></li>`).join('')}</ol>
  </div>
  <p class="wrap monton-pie" id="ordenaDice" role="status">Cógelos, muévelos. O dale al botón.</p>
</section>

<section class="fechas" id="calendario" data-de="a" aria-labelledby="t1">
  <div class="wrap">
    <div class="fechas-cab"><h2 id="t1">Qué te toca y cuándo</h2>
    <div class="quien" role="group" aria-label="Quién eres"><button type="button" data-quien="a" aria-pressed="true">Autónomo</button><button type="button" data-quien="e" aria-pressed="false">Empresa</button><button type="button" data-quien="p" aria-pressed="false">Particular</button></div></div>
    <ol class="meses">${MESES.map((m, i) => `<li><h3>${m}</h3>${FECHAS.filter((f) => f[0] === i).sort((x, y) => x[1] - y[1]).map(([, d, q, k]) => `<p data-para="${k}"${k.includes('a') ? '' : ' hidden'}><b>${d}</b><span>${esc(q)}</span></p>`).join('')}</li>`).join('')}</ol>
    <p class="nota">Son las fechas habituales. Si una cae en festivo, pasa al siguiente día laborable, y cada caso puede tener las suyas: te las confirmamos.</p>
  </div>
</section>

<section class="precios" id="precios" aria-labelledby="t2">
  <div class="wrap precios-rejilla">
    <div class="precios-dice"><h2 id="t2">El precio, por triplicado</h2><p>Antes de empezar te lo damos cerrado y por escrito. Una copia para ti, otra para nosotros y otra por si acaso.</p></div>
    <div class="copias"><span class="copia rosa" aria-hidden="true"></span><span class="copia amarilla" aria-hidden="true"></span><div class="copia blanca"><p class="copia-cab"><b>Asesoría Matriz</b><span>Hoja de precios · ejemplar para ti</span></p>${hoja()}</div></div>
  </div>
</section>

<section class="mesa" id="equipo" aria-labelledby="t3">
  <div class="wrap">
    <h2 id="t3">Quién coge el teléfono</h2>
    <ul class="gente">${h.quien.map((p) => `<li><button type="button" data-chat data-texto="Quiero cita con ${esc(p.nombre)}"><b>${esc(p.nombre)}</b><span>${esc(p.texto)}</span></button></li>`).join('')}</ul>
  </div>
</section>

<section class="carta" aria-labelledby="t4">
  <div class="wrap carta-rejilla"><h2 id="t4">¿Te ha llegado una carta de Hacienda?</h2><div><p>No la dejes en el cajón: tiene plazo. Dinos qué día la recibiste y una persona te contesta en horario de oficina.</p>${pedir('Tengo una carta', 'Me ha llegado una carta de Hacienda', 'btn btn-rosa')}</div></div>
</section>

<section class="dudas" id="preguntas" aria-labelledby="t5">
  <div class="wrap dudas-rejilla"><h2 id="t5">Lo que nos preguntan antes de venir</h2>${h.faqHtml()}</div>
</section>

<section class="visita" id="visita" aria-labelledby="t6">
  <div class="wrap visita-rejilla"><h2 id="t6">${esc(h.calle)}</h2><div>${h.horarioHtml()}<div class="acciones">${pedir('Pedir cita', 'Quiero pedir cita', 'btn', true)}<a class="btn btn-2" href="${h.maps}" target="_blank" rel="noopener">Cómo llegar</a></div></div></div>
</section>`,
  };
};
