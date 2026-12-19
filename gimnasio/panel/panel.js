// generado por fuente/generar.mjs a partir de public/index.html del bot: no editar aquí
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = (s) => esc(s)
  .replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>')
  .replace(/\*([^*\n]+)\*/g, '<b>$1</b>')
  .replace(/\n/g, '<br>');
const hora = (ts) => new Date(ts).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
const euro = (n) => `${Number(n).toFixed(Number.isInteger(Number(n)) ? 0 : 2).replace('.', ',')} €`;
const iniciales = (n) => n.split(' ').slice(0, 2).map((p) => p[0]).join('').toUpperCase();
const telBonito = (t) => `+${t.slice(0, 2)} ${t.slice(2, 5)} ${t.slice(5, 8)} ${t.slice(8)}`;
const cuandoCorto = (ts) => { const d = new Date(ts); const hoy = new Date(); return d.toDateString() === hoy.toDateString() ? hora(ts) : d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }).replace('.', ''); };
const mayus = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const fechaBonita = (iso) => { const [y, m, d] = iso.split('-').map(Number); return mayus(new Date(y, m - 1, d).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'numeric' })); };

let tel = localStorage.getItem('tel') || '';
let soloVer = false;
let pestana = localStorage.getItem('pestana') || 'hoy';
let busca = '', filtroCuota = 'todos';
let datos = null;
let huellaChat = '', huellaContactos = '', huellaPanel = '';
let previa = null, resultado = null;
let todosMeses = false;

/** H31/H49: quién está en el panel. Se recuerda en este navegador. */
const soy = () => $('soy').value.trim() || 'recepción';
$('soy').value = localStorage.getItem('soy') || '';
$('soy').onchange = () => localStorage.setItem('soy', $('soy').value.trim());
/** H29: confirmaciones y errores breves, sin ventanas que bloquean. */
function toast(texto, tipo = 'ok') {
  const t = document.createElement('div'); t.className = `toast ${tipo}`; t.textContent = texto;
  $('toast').appendChild(t); setTimeout(() => t.remove(), tipo === 'mal' ? 7000 : 3500);
}
if (localStorage.getItem('soloPanel') === '1') document.body.classList.add('solo-panel');
$('vistaPanel').onclick = () => { const on = document.body.classList.toggle('solo-panel'); localStorage.setItem('soloPanel', on ? '1' : '0'); $('vistaPanel').textContent = on ? 'Ver simulador' : 'Solo panel'; };
$('vistaPanel').textContent = document.body.classList.contains('solo-panel') ? 'Ver simulador' : 'Solo panel';
/** H02: los colores de negocio.json → identidad mandan sobre los de serie. */
let identidadPuesta = '';
function aplicarIdentidad(i = {}) {
  const h = JSON.stringify(i); if (h === identidadPuesta) return; identidadPuesta = h;
  const r = document.documentElement.style;
  if (/^#[0-9a-f]{6}$/i.test(i.colorFondo || '')) r.setProperty('--negro', i.colorFondo);
  if (/^#[0-9a-f]{6}$/i.test(i.colorPrincipal || '')) { r.setProperty('--morado', i.colorPrincipal); r.setProperty('--morado-suave', `${i.colorPrincipal}2e`); }
  if (/^#[0-9a-f]{6}$/i.test(i.colorAcento || '')) r.setProperty('--verde', i.colorAcento);
}

async function api(ruta, cuerpo) {
  const r = await fetch(ruta, cuerpo === undefined ? {} : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo) });
  const d = await r.json();
  if (!r.ok) throw new Error(d.error || 'Error');
  return d;
}

// Cada cambio de contacto sube la versión: una respuesta pedida antes del cambio se descarta. Si no, un refresco
// que ya estaba en camino podía devolver la lista sin el número nuevo y volver a seleccionar a otra persona.
let versionTel = 0;
async function refrescar() {
  const v = versionTel;
  let nuevos;
  try {
    nuevos = await api(`/api/estado?tel=${encodeURIComponent(tel)}`);
  } catch { return; }
  if (v !== versionTel) return;
  datos = nuevos;
  aplicarIdentidad(datos.identidad);
  if (datos.rol === 'monitor') { document.body.classList.add('monitor'); pintarEstado(); $('pestanas').innerHTML = ''; const h = JSON.stringify(datos.proximas); if (h !== huellaPanel) { huellaPanel = h; $('cont').innerHTML = vistaMonitor(); } return; }
  if (!tel || !datos.contactos.some((c) => c.tel === tel)) { tel = datos.contactos[0]?.tel || ''; if (tel) return refrescar(); }
  pintarEstado(); pintarContactos(); pintarChat(); pintarPestanas(); pintarPanel();
}

// ---------------- Cabecera ----------------
let huellaEstado = '';
function pintarEstado() {
  const ap = datos.apertura || {};
  const tk = datos.tokenWhatsapp || {};
  const h = JSON.stringify([ap, datos.whatsappReal, tk.ok, tk.motivo]);
  if (h === huellaEstado) return; huellaEstado = h;
  const corto = ap.abierto ? (ap.texto.match(/hasta las [0-9:]+/)?.[0] || 'ahora') : (ap.texto.match(/Abrimos .*/)?.[0]?.replace(/\.$/, '') || '');
  const caido = datos.whatsappReal && tk.ok === false;
  $('estado').innerHTML = `<span class="est ${ap.abierto ? 'ok' : 'off'}" title="${esc((ap.texto || '').replace(/[*_]/g, ''))}"><i></i><b>${ap.abierto ? 'Abierto' : 'Cerrado'}</b>${corto ? ` · ${esc(corto)}` : ''}</span>
    ${caido ? `<span class="est off" title="${esc(tk.motivo)}"><i></i><b>WhatsApp sin respuesta</b> · ${esc(tk.motivo)}</span>`
    : `<span class="est ${datos.whatsappReal ? 'ok' : ''}" title="${datos.whatsappReal ? 'Los mensajes de WhatsApp llegan al bot' : 'Solo se prueba en el simulador'}"><i></i>${datos.whatsappReal ? '<b>WhatsApp conectado</b>' : 'Solo simulador'}</span>`}`;
}

// ---------------- Contactos ----------------
function pintarContactos() {
  const h = JSON.stringify([datos.contactos, tel]);
  if (h === huellaContactos) return; huellaContactos = h;
  const fila = (c) => `
    <button class="contacto ${c.tel === tel ? 'sel' : ''} ${c.canal === 'whatsapp' ? 'wa' : ''}" data-tel="${esc(c.tel)}">
      <div class="avatar">${esc(c.socio || c.canal === 'whatsapp' ? iniciales(c.nombre) || '?' : '?')}</div>
      <div class="txt"><div class="fila1"><div class="n">${esc(c.nombre)}</div>${c.ts ? `<span class="cuando">${esc(cuandoCorto(c.ts))}</span>` : ''}</div><div class="e">${esc(c.ultimo ? `${c.ultimo}` : (c.etiqueta || telBonito(c.tel)))}</div></div>
      ${c.derivado ? '<span class="punto" title="Atendido por recepción"></span>' : ''}
    </button>`;
  const reales = datos.contactos.filter((c) => c.canal === 'whatsapp');
  const prueba = datos.contactos.filter((c) => c.canal !== 'whatsapp');
  $('contactos').innerHTML = `<div class="grupo">Pruebas en el simulador</div>${prueba.map(fila).join('')}`
    + (reales.length ? `<div class="grupo real">WhatsApp real · ${reales.length}</div>${reales.map(fila).join('')}` : '');
  const yo = datos.contactos.find((c) => c.tel === tel);
  // los chats de WhatsApp real solo se miran: si se escribiera aquí, el bot contestaría a ese móvil de verdad
  soloVer = yo?.canal === 'whatsapp';
  $('quien').textContent = yo ? (soloVer ? `WhatsApp real · ${telBonito(yo.tel)} · solo lectura` : `Escribes como ${yo.nombre} · ${telBonito(yo.tel)}`) : '';
  $('form').hidden = soloVer;
  $('lectura').hidden = !soloVer;
  $('pausa').hidden = !yo?.derivado;
}
$('contactos').onclick = (e) => {
  const b = e.target.closest('[data-tel]'); if (!b) return;
  versionTel++; tel = b.dataset.tel; localStorage.setItem('tel', tel); huellaChat = ''; refrescar(); if (!$('form').hidden) $('texto').focus();
};
$('nuevo').onclick = async () => { const r = await api('/api/contacto', {}); versionTel++; tel = r.tel; localStorage.setItem('tel', tel); huellaChat = ''; refrescar(); };

// ---------------- Chat ----------------
const SUGERENCIAS = ['Hola', '¿Qué clases hay mañana?', '¿Qué es Small-Group?', 'Quiero reservar pilates', '¿Cuánto cuesta?', '¿Qué incluye el Plan Medio?', 'Quiero darme de alta', '¿He pagado este mes?', 'Quiero darme de baja'];

function burbuja(m) {
  const msg = m.msg; const mio = m.dir === 'in';
  const etiqueta = m.autor === 'staff' ? '<div class="tag staff">Recepción</div>' : msg.type === 'template' ? '<div class="tag">Plantilla de aviso</div>' : '';
  let extra = '';
  if (msg.type === 'buttons' || msg.type === 'template') {
    if (msg.url) extra += `<a class="acc" href="${esc(msg.url.url)}" data-pago>🔗 ${esc(msg.url.title)}</a>`;
    extra += (msg.buttons || []).map((b) => `<button class="acc" data-id="${esc(b.id)}" data-titulo="${esc(b.title)}" ${soloVer ? 'disabled' : ''}>${esc(b.title)}</button>`).join('');
  } else if (msg.type === 'list') {
    extra = `<button class="acc" data-lista="${esc(m.id)}" ${soloVer ? 'disabled' : ''}>☰ ${esc(msg.button)}</button>`;
  } else if (msg.type === 'url') {
    extra = `<a class="acc" href="${esc(msg.url)}" data-pago>🔗 ${esc(msg.title)}</a>`;
  }
  const fallo = m.fallo ? `<div class="fallo" title="${esc(m.fallo)}">⚠ No entregado: ${esc(m.fallo)}<button class="btn" data-reintentar="${esc(m.id)}">Reintentar</button></div>` : '';
  return `<div class="m ${mio ? 'in' : 'out'}"><div class="b">${etiqueta}${fmt(msg.text)}<div class="h">${hora(m.ts)}</div>${fallo}</div>${extra}</div>`;
}

function pintarChat() {
  const h = `${tel}:${datos.chat.length}:${soloVer}:${datos.chat.filter((m) => m.fallo).length}`;
  if (h === huellaChat) return; huellaChat = h;
  const chat = $('chat');
  if (!datos.chat.length) {
    chat.innerHTML = soloVer ? '<div class="vacio">Todavía no hay mensajes en este chat.</div>' : `<div class="vacio">Escribe algo o prueba una de estas frases:<div class="sugerencias">${SUGERENCIAS.map((s) => `<button class="sug">${esc(s)}</button>`).join('')}</div></div>`;
  } else {
    chat.innerHTML = datos.chat.map(burbuja).join('');
  }
  chat.scrollTop = chat.scrollHeight;
}

async function enviar(cuerpo) {
  if (!tel || soloVer) return;
  try { await api('/api/mensaje', { tel, ...cuerpo }); } catch (e) { console.error(e); }
  refrescar();
}
$('form').onsubmit = (e) => { e.preventDefault(); const t = $('texto').value.trim(); if (!t) return; $('texto').value = ''; enviar({ texto: t }); };

$('chat').onclick = async (e) => {
  const re = e.target.closest('[data-reintentar]');
  if (re) { re.disabled = true; try { await api('/api/panel', { accion: 'reintentar_mensaje', tel, id: re.dataset.reintentar, quien: soy() }); toast('Mensaje entregado'); } catch (x) { toast(x.message, 'mal'); } huellaChat = ''; return refrescar(); }
  if (soloVer) return;
  const sug = e.target.closest('.sug'); if (sug) return enviar({ texto: sug.textContent });
  const pago = e.target.closest('[data-pago]');
  if (pago) { e.preventDefault(); window.open(pago.href, 'pago', 'width=460,height=720'); return; }
  const lista = e.target.closest('[data-lista]'); if (lista) return abrirLista(lista.dataset.lista);
  const b = e.target.closest('[data-id]'); if (b) enviar({ id: b.dataset.id, titulo: b.dataset.titulo });
};

function abrirLista(idMsg) {
  const m = datos.chat.find((x) => x.id === idMsg); if (!m) return;
  const filas = m.msg.sections.flatMap((s) => s.rows);
  const f = document.createElement('div'); f.className = 'hoja-fondo';
  f.innerHTML = `<div class="hoja" role="dialog" aria-label="${esc(m.msg.button)}"><h3>${esc(m.msg.sections[0].title)}</h3>${filas.map((r) => `
    <button class="fila" data-id="${esc(r.id)}" data-titulo="${esc(r.title)}"><div class="t1">${esc(r.title)}</div><div class="t2">${esc(r.description || '')}</div></button>`).join('')}</div>`;
  f.onclick = (e) => {
    const b = e.target.closest('[data-id]');
    if (b) enviar({ id: b.dataset.id, titulo: b.dataset.titulo });
    if (b || e.target === f) f.remove();
  };
  document.querySelector('.tel').appendChild(f);
  f.querySelector('.fila')?.focus();
}

// ---------------- Panel ----------------
// H27: navegación agrupada por tareas. Todas las pestañas están en la página (las de otros grupos, ocultas).
const GRUPOS = [
  ['hoy', 'Hoy', [['hoy', 'Cola de trabajo']]],
  ['atencion', 'Atención', [['avisos', 'Bandeja'], ['sinentender', 'No entendidos'], ['aprendidas', 'Respuestas aprendidas'], ['altas', 'Altas a medias']]],
  ['agenda', 'Agenda', [['sesiones', 'Sesiones'], ['excepciones', 'Excepciones'], ['horario', 'Horario'], ['reservas', 'Reservas'], ['esperas', 'Listas de espera'], ['visitas', 'Visitas'], ['pt', 'Entrenamiento personal']]],
  ['socios', 'Socios', [['ficha', 'Ficha de socio'], ['cuotas', 'Excel de cuotas'], ['familias', 'Familias y teléfonos'], ['recordatorios', 'Recordatorios']]],
  ['cobros', 'Cobros', [['cobros', 'Cobros'], ['caja', 'Caja del día'], ['conciliar', 'Conciliar banco']]],
  ['estadisticas', 'Estadísticas', [['estadisticas', 'Estadísticas']]],
  ['gestion', 'Gestión', [['calidad', 'Calidad'], ['operaciones', 'Operaciones'], ['tarifas', 'Tarifas'], ['puesta', 'Puesta en marcha']]],
];
const grupoDe = (p) => (GRUPOS.find((g) => g[2].some(([id]) => id === p)) || GRUPOS[0])[0];
/** Lo que está pendiente en cada grupo y pestaña (para las cifras de la navegación y la cola de Hoy). */
function pendientes() {
  const hoyIso = new Date().toLocaleDateString('sv');
  const n = {
    avisos: datos.avisos.filter((a) => !a.resuelto && !a.pt && !a.cambioTel).length,
    sinentender: (datos.sinEntender || []).length,
    altas: (datos.borradoresAlta || []).filter((b) => !b.recordado && Date.now() - b.ts > 3600000).length,
    esperas: (datos.esperas || []).filter((e) => e.estado === 'ofrecida').length,
    visitas: (datos.visitas || []).filter((v) => v.estado === 'confirmada' && v.fecha === hoyIso).length,
    pt: (datos.solicitudesPT || []).filter((p) => p.estado === 'pendiente').length,
    familias: (datos.cambiosTelefono || []).filter((c) => c.estado === 'pendiente').length,
    cobros: (datos.pagos || []).filter((p) => (p.estado === 'pendiente' && p.diceQuePago) || p.enCola).length,
    puesta: datos.puesta ? datos.puesta.total - datos.puesta.listos : 0,
  };
  const g = {}; for (const [id, , subs] of GRUPOS) g[id] = subs.reduce((t, [s]) => t + (s === 'puesta' || s === 'sinentender' ? 0 : n[s] || 0), 0);
  return { n, g };
}
let huellaPest = '';
function pintarPestanas() {
  const { n, g } = pendientes();
  const grupo = grupoDe(pestana);
  // solo se redibujan si cambia algo: si no, un clic justo durante el refresco (cada 1,2 s) se perdía
  const h = JSON.stringify([pestana, n, datos.reservas.length]);
  if (h === huellaPest) return; huellaPest = h;
  const cifra = (v, gris) => (v ? `<span class="cuenta ${gris ? 'gris' : ''}">${v}</span>` : '');
  $('pestanas').innerHTML = `<div class="grupos" role="tablist" aria-label="Secciones">${GRUPOS.map(([id, nom, subs]) => `<button class="gr-b ${id === grupo ? 'sel' : ''}" role="tab" aria-selected="${id === grupo}" data-g="${id}">${nom}${cifra(g[id])}</button>`).join('')}</div>
    <div class="subs">${GRUPOS.flatMap(([gid, , subs]) => subs.map(([id, nom]) => `<button class="pest ${id === pestana ? 'sel' : ''}" data-p="${id}" ${gid !== grupo || subs.length < 2 ? 'hidden' : ''}>${nom}${id === 'sinentender' ? cifra(n.sinentender, true) : id === 'puesta' ? cifra(n.puesta, true) : cifra(n[id])}${id === 'reservas' && datos.reservas.length ? ` (${datos.reservas.length})` : ''}</button>`)).join('')}</div>`;
}
$('pestanas').onclick = (e) => { const b = e.target.closest('[data-p],[data-g]'); if (!b) return; if (b.dataset.g) { const g = GRUPOS.find((x) => x[0] === b.dataset.g); irA(ultimaDe[g[0]] || g[2][0][0]); } else irA(b.dataset.p); };
const ultimaDe = {};
function irA(p) { pestana = p; ultimaDe[grupoDe(p)] = p; localStorage.setItem('pestana', p); huellaPanel = ''; pintarPestanas(); pintarPanel(); $('cont').scrollTop = 0; }

/** Lo que tiene que cambiar para volver a pintar cada pestaña. */
function baseDe(p) {
  return {
    cuotas: [datos.socios, datos.meses, todosMeses, filtroCuota], horario: [datos.horario, datos.reservas], tarifas: datos.tarifas,
    hoy: [datos.proximas, datos.apertura, datos.avisos, datos.operaciones.slice(0, 8), datos.sinEntender.slice(0, 4), datos.reservas.length, datos.pagos, datos.socios.map((s) => s.pagos[datos.mes]), pendientes(), datos.botPausado, datos.visitas],
    reservas: datos.reservas, avisos: [datos.avisos, datos.derivados], operaciones: [datos.operaciones, filtroOp, opQ], sinentender: [datos.sinEntender, ensenar],
    recordatorios: [previa, resultado, datos.mesNombre, datos.socios.filter((s) => !s.pagos[datos.mes]).length],
    aprendidas: [datos.aprendidas, ensenar], altas: datos.borradoresAlta, sesiones: [datos.agenda, datos.sesionesCanceladas, abierto],
    excepciones: [datos.excepciones, excTipo, excPrevia],
    esperas: datos.esperas, visitas: datos.visitas, pt: [datos.solicitudesPT, abierto], ficha: [fichaSel, fichaQ, datos.socios, datos.reservas, datos.pagos, datos.vinculos, datos.fichas, datos.avisos],
    familias: [datos.cambiosTelefono, datos.vinculos, datos.fichas], cobros: [datos.pagos, abierto, filtroCobro], caja: [datos.caja, datos.cierresCaja], conciliar: [conc],
    estadisticas: datos.estadisticas, calidad: datos.calidad, puesta: [datos.puesta, datos.botPausado, datos.ultimaRestauracion, purga, datos.funciones],
  }[p];
}
// H30: lo que se está escribiendo no se pierde al repintar (borradores por campo) ni mientras se escribe
const borradores = {};
let pestPintada = '', forzarProx = false;
function pintarPanel(forzar = false) {
  if (forzarProx) { forzar = true; forzarProx = false; }
  const pestPintadaAntes = pestPintada;
  if (pestPintada !== pestana) forzar = true; // otra pestaña: se pinta siempre
  const h = pestana + JSON.stringify(baseDe(pestana));
  if (h === huellaPanel && !forzar) return;
  const act = document.activeElement;
  const escribiendo = act && $('cont').contains(act) && act.matches('input:not([type=checkbox]),textarea,select');
  if (escribiendo && !forzar) return; // no molestar mientras recepción escribe
  for (const el of $('cont').querySelectorAll('[data-borrador]')) borradores[el.dataset.borrador] = el.value;
  huellaPanel = h; pestPintada = pestana;
  const foco = pestPintadaAntes === pestana ? act?.id : null; const caret = act?.selectionStart;
  const vistas = { estadisticas: vistaEstadisticas, hoy: vistaHoy, cuotas: vistaCuotas, horario: vistaHorario, tarifas: vistaTarifas, recordatorios: vistaRecordatorios, reservas: vistaReservas, avisos: vistaAvisos, sinentender: vistaSinEntender, operaciones: vistaOperaciones, aprendidas: vistaAprendidas, altas: vistaAltas, sesiones: vistaSesiones, excepciones: vistaExcepciones, esperas: vistaEsperas, visitas: vistaVisitas, pt: vistaPT, ficha: vistaFicha, familias: vistaFamilias, cobros: vistaCobros, caja: vistaCaja, conciliar: vistaConciliar, calidad: vistaCalidad, puesta: vistaPuesta };
  $('cont').innerHTML = (vistas[pestana] || vistaHoy)();
  for (const el of $('cont').querySelectorAll('[data-borrador]')) if (borradores[el.dataset.borrador] !== undefined && el.type !== 'checkbox') el.value = borradores[el.dataset.borrador];
  if (pestana === 'cuotas') aplicarBusqueda();
  if (foco && $(foco) && $('cont').contains($(foco))) { const el = $(foco); el.focus(); try { if (caret != null) el.setSelectionRange(caret, caret); } catch { /* fecha, número o lista: sin cursor */ } }
}

function vistaHoy() {
  const ahora = new Date();
  const fecha = ahora.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
  const ap = datos.apertura || {};
  const pend = datos.socios.filter((s) => !s.pagos[datos.mes]).length;
  const alDia = datos.socios.length - pend;
  const avisos = datos.avisos.filter((a) => !a.resuelto).length;
  const tile = (cls, v, k, p) => `<button class="cifra ${cls} ir" data-a="ir" data-p="${p}"><div class="v">${v}</div><div class="k">${k}</div></button>`;
  // próximas clases, agrupadas por día
  let diaAnt = '';
  // «En curso» y «Siguiente»: hoy, según la hora del ordenador de recepción
  const d0 = new Date(); const hoyIso = `${d0.getFullYear()}-${String(d0.getMonth() + 1).padStart(2, '0')}-${String(d0.getDate()).padStart(2, '0')}`; const ya = d0.toTimeString().slice(0, 5);
  const sigC = datos.proximas.find((c) => c.fecha === hoyIso && c.hora > ya)?.hora;
  const clases = datos.proximas.map((c) => {
    const marca = c.fecha !== hoyIso ? '' : c.hora <= ya && c.fin > ya ? '<b class="ya-c ahora">En curso</b>' : c.hora === sigC ? '<b class="ya-c">Siguiente</b>' : '';
    const pct = Math.round((c.ocupadas / c.aforo) * 100);
    const estado = c.ocupadas >= c.aforo ? ['llena', 'Completa'] : c.aforo - c.ocupadas <= 2 ? ['casi', `Quedan ${c.aforo - c.ocupadas}`] : ['', `Quedan ${c.aforo - c.ocupadas}`];
    const cab = c.fecha !== diaAnt ? `<div class="sec" style="margin:${diaAnt ? '12px' : '0'} 0 2px;font-weight:600;color:var(--tinta)">${esc(fechaBonita(c.fecha))}</div>` : '';
    diaAnt = c.fecha;
    const quien = c.apuntados.length ? `Por WhatsApp: ${c.apuntados.map((x) => x.nombre).join(', ')}` : 'Nadie por WhatsApp todavía';
    return `${cab}<div class="clase-fila${marca ? ' marcada' : ''}"><div class="cu">${esc(c.hora)}<span>hasta ${esc(c.fin)}</span>${marca}</div>
      <div><span class="clase c-${esc(c.actividad.toLowerCase().normalize('NFD').replace(/[^a-z]/g, ''))}">${esc(c.actividad)}</span><div class="qn" title="${esc(quien)}">${esc(quien)}</div></div>
      <div class="medidor" title="${c.ocupadas} de ${c.aforo} plazas ocupadas"><div class="tx"><b>${c.ocupadas} / ${c.aforo}</b><span>${estado[1]}</span></div><div class="barra-o ${estado[0]}"><span style="width:${pct}%"></span></div></div></div>`;
  }).join('');
  const movs = datos.operaciones.slice(0, 7).map((o) => {
    const [n, c] = TIPO_OP[o.tipo] || [o.tipo, 'av'];
    return `<div class="mov"><span class="h">${hora(o.ts)}</span><span class="pill ${c}">${esc(n)}</span><span class="d"><b>${esc(o.nombre || (o.tel ? telBonito(o.tel) : '—'))}</b> · ${esc(o.detalle)}</span></div>`;
  }).join('');
  const preg = (datos.sinEntender || []).slice(0, 4).map((x) => `<div class="preg"><span class="v">${x.veces}×</span><span>«${esc(x.texto)}»</span></div>`).join('');
  return `
  <div class="hoy-cab"><div class="fecha">${esc(mayus(fecha))}</div><div class="ap">${ap.abierto ? '<b>Abierto</b>' : '<b>Cerrado</b>'} · ${esc((ap.texto || '').replace(/[*_]/g, ''))}</div></div>
  ${colaTrabajo()}
  <div class="cifras">
    ${tile(avisos ? 'mal' : 'ok', avisos, avisos === 1 ? 'Aviso sin atender' : 'Avisos sin atender', 'avisos')}
    ${tile(datos.pagosPendientes ? 'amb' : 'ok', datos.pagosPendientes, 'Pagos por confirmar <b>(enlace o recepción)</b>', 'cobros')}
    ${tile('mor', datos.reservas.length, 'Reservas próximas por WhatsApp', 'reservas')}
    ${tile(pend ? 'mal' : 'ok', `${Math.round((alDia / (datos.socios.length || 1)) * 100)} %`, `Al día en ${esc(datos.mesNombre)} <b>(${pend} pendientes)</b>`, 'cuotas')}
  </div>
  <div class="dos">
    <div class="bloque"><h3>Próximas clases <button class="ver" data-a="ir" data-p="horario">Horario completo</button></h3>${clases || '<div class="vacio-b">No hay más clases en los próximos días.</div>'}</div>
    <div>
      <div class="bloque"><h3>Últimos movimientos <button class="ver" data-a="ir" data-p="operaciones">Ver todos</button></h3>${movs || '<div class="vacio-b">Todavía no hay movimientos: aparecerán cuando alguien reserve, se dé de alta o pague.</div>'}</div>
      <div class="bloque"><h3>Lo que el bot no supo contestar <button class="ver" data-a="ir" data-p="sinentender">Revisar</button></h3>${preg || '<div class="vacio-b">Nada pendiente: el bot lo ha entendido todo.</div>'}</div>
    </div>
  </div>
  <p class="fuente">Ocupación de cada clase: plazas ya ocupadas de ${datos.aforo || 12} (las de la demo son de ejemplo) más las reservadas por WhatsApp. Toca una cifra para ir a su pestaña.</p>`;
}

const cabMes = (k) => { const [y, m] = k.split('-').map(Number); return mayus(new Date(y, m - 1, 1).toLocaleDateString('es-ES', { month: 'short' })).replace('.', '') + ' ' + String(y).slice(2); };

/** Celda de un mes, con los colores del Excel del gimnasio. */
function celdaMes(s, m) {
  const v = s.pagos[m];
  if (!v) {
    // antes de su primera cuota todavía no era socio: esos meses van en blanco, no «pendientes»
    const primero = datos.meses.find((x) => s.pagos[x]);
    const debe = m <= datos.mes && (primero ? m >= primero : m === datos.mes);
    return debe ? '<td class="xl pend"><span class="pill mal">Pendiente</span></td>' : '<td class="xl"></td>';
  }
  if (/excedencia/i.test(v)) return '<td class="xl exc">EXCEDENCIA</td>';
  if (/medio mes/i.test(v)) return '<td class="xl medio">medio mes</td>';
  return `<td class="xl pag">${esc(v)}</td>`;
}

function aplicarBusqueda() {
  const q = busca.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  let n = 0; const filas = document.querySelectorAll('table.cuotas tbody tr');
  for (const tr of filas) {
    const ok = (!q || tr.dataset.q.includes(q)) && (filtroCuota === 'todos' || tr.dataset.est.split(' ').includes(filtroCuota));
    tr.hidden = !ok; if (ok) n++;
  }
  const c = $('cntSocios'); if (c) c.textContent = n === filas.length ? `${n} socios` : `${n} de ${filas.length} socios`;
}
function vistaCuotas() {
  const pend = datos.socios.filter((s) => !s.pagos[datos.mes]).length;
  const exc = datos.socios.filter((s) => /excedencia/i.test(s.pagos[datos.mes] || '')).length;
  const meses = todosMeses ? datos.meses : datos.meses.filter((m) => m <= datos.mes).slice(-6);
  const ocultos = datos.meses.length - meses.length;
  return `
  <div class="cifras">
    <div class="cifra mor"><div class="v">${datos.socios.length}</div><div class="k">Socios</div></div>
    <div class="cifra ok"><div class="v">${datos.socios.length - pend - exc}</div><div class="k">Al día en ${esc(datos.mesNombre)}</div></div>
    <div class="cifra mal"><div class="v">${pend}</div><div class="k">Pendientes en ${esc(datos.mesNombre)}</div></div>
    <div class="cifra"><div class="v">${exc}</div><div class="k">En excedencia</div></div>
  </div>
  <div class="filtros"><input class="buscar" id="buscar" type="search" placeholder="Buscar por nombre o número" value="${esc(busca)}" aria-label="Buscar socio">${[['todos', 'Todos'], ['pendiente', `Pendientes (${pend})`], ['domiciliado', 'Domiciliados'], ['excedencia', 'En excedencia']].map(([k, n]) => `<button class="btn mini ${filtroCuota === k ? 'p' : ''}" data-a="fcuota" data-f="${k}">${n}</button>`).join('')}<span class="cnt" id="cntSocios"></span></div>
  <div class="acciones" style="margin:0 0 10px">${ocultos || todosMeses ? `<button class="btn mini" data-a="meses">${todosMeses ? 'Ver solo los últimos 6 meses' : `Ver todos los meses (${datos.meses.length})`}</button>` : ''}</div>
  <div class="scroll-x"><table class="excel cuotas">
    <thead><tr><th>Nº</th><th>NOMBRE CLIENTE</th><th>TIPO CUOTA</th>${meses.map((m) => `<th class="${m === datos.mes ? 'hoy' : ''}">${esc(datos.cabeceras[m])}</th>`).join('')}</tr></thead>
    <tbody>${datos.socios.map((s) => `<tr data-q="${esc(`${s.numero} ${s.nombre}`.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''))}" data-est="${!s.pagos[datos.mes] ? 'pendiente' : /excedencia/i.test(s.pagos[datos.mes]) ? 'excedencia' : 'pagado'}${s.domiciliado ? ' domiciliado' : ''}"><td class="num">${s.numero}</td><td class="nom">${esc(s.nombre)}</td><td class="tipo">${esc(s.tipoCuota)}${s.domiciliado ? ' <span class="pill av">Domiciliada</span>' : ''}</td>${meses.map((m) => celdaMes(s, m)).join('')}</tr>`).join('')}</tbody>
  </table></div>
  <p class="fuente">Leído en directo del Excel <b>datos/pagos-socios.xlsx</b>, con las mismas columnas que el del gimnasio (nombres inventados). En cada mes: <b>p</b> o el importe = pagado; un trimestral marca tres meses de golpe. Si cambias el Excel y lo guardas, esta tabla se actualiza.</p>`;
}

const DIAS_H = [[1, 'Lunes'], [2, 'Martes'], [3, 'Miércoles'], [4, 'Jueves'], [5, 'Viernes'], [6, 'Sábado']];
function vistaHorario() {
  const franjas = [...new Set(Object.values(datos.horario).flatMap((fr) => fr.map((f) => `${f.hora}-${f.fin}`)))].sort();
  const cuenta = {};
  for (const r of datos.reservas) { const k = `${new Date(r.fecha + 'T12:00').getDay()}|${r.hora}|${r.actividad}`; cuenta[k] = (cuenta[k] || 0) + 1; }
  const filas = franjas.map((fr) => {
    const [hora] = fr.split('-');
    return `<tr><th class="hh">${esc(fr.replace('-', ' – '))}</th>${DIAS_H.map(([d]) => {
      const f = (datos.horario[d] || []).find((x) => x.hora === hora);
      const hc = d === new Date().getDay() ? ' class="hoy-col"' : '';
      if (!f) return `<td${hc}></td>`;
      return `<td${hc}>${f.actividades.map((a) => `<span class="clase c-${esc(a.toLowerCase().normalize('NFD').replace(/[^a-z]/g, ''))}">${esc(a)}${cuenta[`${d}|${hora}|${a}`] ? ` <b title="reservas por WhatsApp">·${cuenta[`${d}|${hora}|${a}`]}</b>` : ''}</span>`).join('')}</td>`;
    }).join('')}</tr>`;
  }).join('');
  // quién está apuntado a cada clase (próximas clases con alguna reserva)
  const porClase = {};
  for (const r of datos.reservas) (porClase[`${r.fecha}|${r.hora}|${r.actividad}`] ||= []).push(r);
  const claves = Object.keys(porClase).sort();
  let diaAnt = '';
  const apuntados = claves.map((k) => {
    const [fecha, hh, act] = k.split('|');
    const lista = porClase[k];
    const cab = fecha !== diaAnt ? `<tr class="dia"><th colspan="4">${esc(fechaBonita(fecha))}</th></tr>` : '';
    diaAnt = fecha;
    return `${cab}<tr><td class="num">${esc(hh)}</td><td><span class="clase c-${esc(act.toLowerCase().normalize('NFD').replace(/[^a-z]/g, ''))}">${esc(act)}</span></td><td>${lista.length} / ${datos.aforo || 12}</td><td class="nom">${lista.map((r) => `${esc(r.nombre)} <span class="sec">nº ${esc(r.numero)}</span>`).join(' · ')}</td></tr>`;
  }).join('');
  const lista = DIAS_H.map(([d, n]) => `<div class="dia-cab">${n}</div>${(datos.horario[d] || []).map((f) => `<div class="ses"><div class="cu">${esc(f.hora)}</div><div>${f.actividades.map((a) => `<span class="clase ${claseCss(a)}">${esc(a)}</span>`).join('')}</div></div>`).join('')}`).join('');
  return `<div class="horario-lista">${lista}</div><div class="scroll-x"><table class="horario">
    <thead><tr><th></th>${DIAS_H.map(([d, n]) => `<th class="${d === new Date().getDay() ? 'hoy-col' : ''}">${n}${d === new Date().getDay() ? ' · hoy' : ''}</th>`).join('')}</tr></thead><tbody>${filas}</tbody></table></div>
  <h3 class="tit-sec">Apuntados a cada clase</h3>
  <table class="excel apuntados"><thead><tr><th>HORA</th><th>CLASE</th><th>PLAZAS</th><th>SOCIOS APUNTADOS</th></tr></thead>
  <tbody>${apuntados || '<tr><td colspan="4">Todavía nadie se ha apuntado a las próximas clases.</td></tr>'}</tbody></table>
  <p class="fuente">Horario de clases colectivas tal y como está en el cartel del centro (con sus cambios a mano). Sale de <b>negocio.json</b>: es el mismo que usa el bot para contestar y reservar. El número tras el punto son las reservas hechas por WhatsApp para esa clase.</p>`;
}

function vistaTarifas() {
  const e = (n) => (n ? euro(n) : '—'); const o = datos.otrasTarifas; const ep = datos.entrenamiento;
  return `<table class="excel"><thead><tr><th>PLAN</th><th>CLASES</th><th>MENSUAL</th><th>TRIMESTRAL</th><th>ANUAL</th><th>ANUAL FRACCIONADO</th></tr></thead>
    <tbody>${datos.tarifas.map((t) => `<tr><td class="nom"><b>${esc(t.nombre.toUpperCase())}</b></td><td>${t.ilimitadas ? 'ilimitadas' : t.clasesSemana || 'solo sala'}</td><td>${e(t.precio)}</td><td>${e(t.trimestral)}</td><td>${e(t.anual)}</td><td>${t.anualFraccionado ? `${e(t.anualFraccionado)}/mes` : '—'}</td></tr>`).join('')}</tbody></table>
  <h3 class="tit-sec">Más servicios</h3>
  <table class="excel"><thead><tr><th></th><th>PRECIO</th><th>CONDICIONES</th></tr></thead><tbody>
    <tr><td class="nom"><b>MATRÍCULA</b></td><td>${e(datos.matricula)}</td><td>Solo con el pago mensual</td></tr>
    <tr><td class="nom"><b>ENTRADA 1 DÍA</b></td><td>${e(o.paseDia)}</td><td>Sala</td></tr>
    <tr><td class="nom"><b>BONO 1 SEMANA</b></td><td>${e(o.bonoSemana)}</td><td>7 días consecutivos</td></tr>
    <tr><td class="nom"><b>BONO 10 SESIONES</b></td><td>${e(o.bono10Clases)}</td><td>Clases del Plan Medio · caduca a los 3 meses</td></tr>
    <tr><td class="nom"><b>CARNET DE ACCESO</b></td><td>${e(o.carnet)}</td><td>Opcional</td></tr></tbody></table>
  <h3 class="tit-sec">Entrenamiento personal</h3>
  <table class="excel"><thead><tr><th></th><th>BONO 5 SESIONES</th><th>BONO 10 SESIONES</th></tr></thead><tbody>
    <tr><td class="nom"><b>PRECIO</b></td><td>${e(ep.bono5)}</td><td>${e(ep.bono10)}</td></tr>
    <tr><td class="nom"><b>CADUCIDAD</b></td><td>${esc(ep.caduca5)}</td><td>${esc(ep.caduca10)}</td></tr></tbody></table>
  <p class="fuente">Todo sale de <b>negocio.json</b>, lo mismo que usa el bot para contestar (la ficha del gimnasio). Trimestral, anual y anual fraccionado no pagan matrícula.</p>`;
}

const TIPO_SIN = { no_entendido: ['No lo entendió', 'av'], sin_dato: ['No tiene el dato', 'av'], fecha: ['Fecha que no entendió', 'av'], mal_respondido: ['Contestó mal', 'av'] };
function vistaSinEntender() {
  const lista = datos.sinEntender || [];
  const cuando = (ts) => new Date(ts).toLocaleString('es-ES', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' });
  const filas = lista.map((x) => {
    const [n, c] = TIPO_SIN[x.tipo] || ['Otro', 'av'];
    return `<tr><td class="num">${x.veces}×</td><td class="nom">«${esc(x.texto)}»</td><td><span class="pill ${c}">${n}</span>${x.paso ? `<div class="fuente">${esc(x.paso)}</div>` : ''}</td><td>${cuando(x.ts)}</td>
      <td class="acciones"><button class="btn mini" data-a="abrir" data-tel="${esc(x.tels[0])}">Ver chat</button><button class="btn mini p" data-a="ensenar" data-id="${esc(x.id)}">Enseñar respuesta</button><button class="btn mini" data-a="revisado" data-id="${esc(x.id)}">Revisado</button></td></tr>`;
  }).join('');
  return `${ensenar ? formEnsenar() : ''}<div class="caja"><p>Lo que los clientes han escrito y <b>el bot no ha sabido contestar</b>, agrupado y ordenado por veces. Revísalo cada semana: con «Enseñar respuesta» el bot aprende a contestarlo; si no hace falta, márcalo como visto con el botón de la derecha. Con «Copiar lista» se lo pasas a quien mantiene el bot.</p>
    <div class="acciones"><button class="btn mini p" data-a="copiarsin">Copiar lista</button> <span id="estadoCopia" class="fuente"></span></div>
    <textarea id="copiaSin" hidden readonly style="width:100%;min-height:120px"></textarea></div>
    <table class="excel"><thead><tr><th>VECES</th><th>MENSAJE</th><th>QUÉ PASÓ</th><th>ÚLTIMA VEZ</th><th></th></tr></thead>
    <tbody>${filas || '<tr><td colspan="5">Nada pendiente: el bot lo ha entendido todo 🎉</td></tr>'}</tbody></table>`;
}

const TIPO_OP = {
  alta: ['Alta', 'bien'], baja: ['Baja (solicitud)', 'mal'], reserva: ['Reserva', 'bien'], cancelacion: ['Cancelación', 'av'],
  pago_pedido: ['Pago pedido', 'av'], pago_cuota: ['Cuota pagada', 'bien'], cambio_tarifa: ['Cambio de tarifa', 'bien'],
  cambio_datos: ['Cambio de datos', 'av'], pago_anulado: ['Pago anulado', 'mal'], recordatorio: ['Recordatorio', 'av'], sistema: ['Sistema', 'av'],
  excepcion: ['Excepción', 'av'], espera: ['Lista de espera', 'av'], sesion_cancelada: ['Sesión cancelada', 'mal'], sesion_reabierta: ['Sesión reabierta', 'bien'], aviso_clase: ['Aviso de clase', 'av'], visita: ['Visita', 'bien'], pt: ['Entrenamiento', 'bien'],
  vinculo: ['Cuenta familiar', 'av'], cambio_telefono: ['Cambio de teléfono', 'av'], aprendida: ['Respuesta aprendida', 'bien'], rectificacion: ['Rectificación', 'mal'], caja: ['Cierre de caja', 'bien'], traspaso: ['Traspaso', 'av'],
};
let filtroOp = '', opQ = '';
function vistaOperaciones() {
  const todas = datos.operaciones || [];
  const q = opQ.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  const ops = (filtroOp ? todas.filter((o) => o.tipo === filtroOp) : todas).filter((o) => !q || `${o.nombre || ''} ${o.tel || ''} ${o.detalle || ''} ${o.quien || ''}`.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').includes(q));
  const tipos = [...new Set(todas.map((o) => o.tipo))];
  const porDia = {};
  for (const o of ops) { const d = new Date(o.ts); const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; (porDia[k] ||= []).push(o); }
  const bloques = Object.keys(porDia).sort().reverse().map((k) => `<tr class="dia"><th colspan="3">${esc(fechaBonita(k))} · ${porDia[k].length} ${porDia[k].length === 1 ? 'operación' : 'operaciones'}</th></tr>` + porDia[k].map((o) => {
    const [n, c] = TIPO_OP[o.tipo] || [o.tipo, 'av'];
    const segs = new Date(o.ts).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    return `<tr><td class="num">${segs}<div class="sec">${o.quien === 'bot' || !o.quien ? 'Chat' : o.quien === 'panel' ? 'Panel' : esc(o.quien)}</div></td><td><span class="pill ${c}">${esc(n)}</span></td><td class="det"><b>${esc(o.nombre || (o.tel ? telBonito(o.tel) : '—'))}</b>${o.tel ? ` <button class="btn mini" data-a="abrir" data-tel="${esc(o.tel)}">Ver chat</button>` : ''}<div>${esc(o.detalle)}</div></td></tr>`;
  }).join('')).join('');
  return `<div class="caja"><p>Todo lo que <b>cambia los datos</b>, con día, hora y quién: altas, bajas pedidas, reservas, cancelaciones, pagos, cambios de tarifa y de datos, recordatorios y acciones del panel. Es un registro: solo se añade, nunca se borra ni se edita (se guardan las 5000 últimas).</p>
    <div class="filtros" style="margin-top:10px"><input class="buscar" id="opQ" type="search" placeholder="Buscar por socio, clase, teléfono o persona" value="${esc(opQ)}" aria-label="Buscar operaciones"></div><div class="acciones"><button class="btn mini ${filtroOp ? '' : 'p'}" data-a="filtroop" data-t="">Todas (${todas.length})</button>${tipos.map((t) => `<button class="btn mini ${filtroOp === t ? 'p' : ''}" data-a="filtroop" data-t="${esc(t)}">${esc((TIPO_OP[t] || [t])[0])} (${todas.filter((o) => o.tipo === t).length})</button>`).join('')}</div></div>
    <div class="scroll-x"><table class="excel ops"><thead><tr><th>HORA</th><th>OPERACIÓN</th><th>QUIÉN Y QUÉ</th></tr></thead>
    <tbody>${bloques || '<tr><td colspan="3">Todavía no hay operaciones.</td></tr>'}</tbody></table></div>`;
}

function vistaRecordatorios() {
  let h = `<div class="caja"><p>El bot revisa el Excel, cruza cada socio con su teléfono y prepara los avisos de cuota pendiente. <b>No envía nada hasta que una persona lo aprueba.</b></p>
    <button class="btn p" data-a="preparar">Preparar recordatorios de ${esc(datos.mesNombre)}</button></div>`;
  if (resultado) {
    h += `<div class="caja"><p><b>${resultado.enviados.length} ${resultado.enviados.length === 1 ? 'recordatorio enviado' : 'recordatorios enviados'}.</b> ${resultado.enviados.length ? 'Los chats aparecen en la columna de la izquierda: ábrelos para ver lo que recibe cada socio.' : ''}</p>
      ${resultado.omitidos.map((o) => `<div class="sec">Socio nº ${esc(o.numero)}: no enviado (${esc(o.motivo)})</div>`).join('')}
      ${(resultado.fallidos || []).length ? `<p class="aviso-t"><b>${resultado.fallidos.length} no se ${resultado.fallidos.length === 1 ? 'ha' : 'han'} podido entregar</b> y siguen marcados para enviar: vuelve a preparar y aprobar para reintentar solo esos (a los demás no se les repite).</p>${resultado.fallidos.map((o) => `<div class="sec">${esc(o.nombre)} · nº ${esc(o.numero)}: ${esc(o.motivo)}</div>`).join('')}` : ''}</div>`;
  }
  if (previa) {
    const enviables = previa.lista.filter((s) => s.telefono && !s.enviado && !s.domiciliado);
    h += `<div class="caja"><p><b>${previa.lista.length} ${previa.lista.length === 1 ? 'socio figura' : 'socios figuran'} sin pagar ${esc(previa.mesNombre)}</b></p>
      ${previa.lista.map((s) => `<label class="lin">
        <input type="checkbox" data-n="${s.numero}" ${s.telefono && !s.enviado && !s.domiciliado ? 'checked' : 'disabled'}>
        <span class="gr"><b>${esc(s.nombre)}</b> · nº ${s.numero}<br><span class="sec">${esc(s.tarifa)} · ${euro(s.cuota)} · ${s.telefono ? esc(telBonito(s.telefono)) : 'sin teléfono'}</span></span>
        ${!s.telefono ? '<span class="pill mal">Sin teléfono</span>' : s.domiciliado ? '<span class="pill av">Domiciliada</span>' : s.enviado ? `<span class="pill bien">Enviado ${hora(s.enviado)}</span>` : ''}
      </label>`).join('') || '<div class="sin">Nadie tiene la cuota pendiente.</div>'}
      ${enviables.length ? `<div class="previa"><b>Mensaje que recibirán</b><br>${fmt(`Hola, ${mayus(enviables[0].nombre.split(' ')[0].toLowerCase())}. Te escribimos de Atalaya Fitness: nos figura pendiente tu cuota de ${previa.mesNombre} (${euro(enviables[0].cuota)}). Puedes pagarla desde el enlace o en recepción. Si ya la has abonado, dínoslo y lo revisamos. ¡Gracias!`)}<br><span class="sec">Botones: Pagar ahora · Ya he pagado</span></div>
      <button class="btn p" data-a="enviar">Aprobar y enviar</button>` : ''}
    </div>`;
  }
  return h;
}

function vistaReservas() {
  if (!datos.reservas.length) return '<div class="sin">Todavía no hay reservas hechas por WhatsApp.</div>';
  return `<table><thead><tr><th>Día</th><th>Hora</th><th>Clase</th><th>Socio</th></tr></thead><tbody>${datos.reservas.map((r) => `<tr><td>${esc(fechaBonita(r.fecha))}</td><td>${esc(r.hora)}</td><td>${esc(r.actividad)}</td><td>${esc(r.nombre)} · nº ${r.numero}</td></tr>`).join('')}</tbody></table>`;
}

const TIPO = { cambio_telefono: ['Cambio de teléfono', 'av'], pt: ['Entrenamiento personal', 'bien'], humano: ['Pide una persona', 'av'], revisar_pago: ['Revisar pago', 'av'], alta: ['Alta nueva', 'bien'], queja: ['Queja', 'av'], datos: ['Corregir datos de un socio', 'av'], pago: ['Pendiente de pago', 'av'], envio: ['Mensaje no entregado', 'av'] };
function vistaAvisos() {
  if (!datos.avisos.length) return '<div class="sin">Sin avisos. Aquí aparecen las altas nuevas, los pagos que hay que revisar y quien pide hablar con una persona.</div>';
  return datos.avisos.map((a) => {
    const [nombre, clase] = TIPO[a.tipo] || ['Aviso', 'av'];
    const enPausa = a.tipo === 'humano' && !a.resuelto && datos.derivados.some((d) => d.tel === a.tel);
    return `<div class="caja" style="${a.resuelto ? 'opacity:.55' : ''}">
      <div><span class="pill ${clase}">${nombre}</span> <span class="sec" style="color:var(--suave);font-size:12px">${hora(a.ts)}</span>${a.responsable ? ` <span class="quien">Lo atiende ${esc(a.responsable)}</span>` : ''}</div>
      <p style="margin:6px 0 0">${esc(a.texto)}</p>
      ${enPausa ? `<div class="resp"><input placeholder="Responder como recepción…" data-resp="${esc(a.tel)}" aria-label="Respuesta de recepción"><button class="btn mini p" data-a="responder" data-tel="${esc(a.tel)}">Enviar</button></div>` : ''}
      ${a.resuelto ? '' : `<div class="acciones">${!a.responsable ? `<button class="btn mini" data-a="asumir" data-id="${esc(a.id)}">Lo atiendo yo</button>` : a.responsable === soy() ? `<button class="btn mini" data-a="soltar" data-id="${esc(a.id)}">Soltar</button>` : `<button class="btn mini" data-a="forzar" data-id="${esc(a.id)}" title="Lo está atendiendo ${esc(a.responsable)}">Quedármelo</button>`}<button class="btn mini" data-a="abrir" data-tel="${esc(a.tel)}">Ver chat</button>${enPausa ? `<button class="btn mini" data-a="devolver" data-tel="${esc(a.tel)}">Devolver al bot</button>` : `${a.pago ? `<button class="btn mini p" data-a="pagado" data-pago="${esc(a.pago)}">Pago recibido</button>` : ''}<button class="btn mini" data-a="hecho" data-id="${esc(a.id)}">Marcar como hecho</button>`}</div>`}
    </div>`;
  }).join('');
}


// =====================================================================================
// Mejoras del cuaderno: vistas nuevas del panel
// =====================================================================================
let ensenar = null;            // H35: { ids, ejemplos } mientras se enseña una respuesta
let abierto = null;            // formulario abierto en una fila: { tipo, id }
let fichaSel = null, fichaQ = ''; // H16
let filtroCobro = 'pendientes';
let conc = null;               // H22: resultado del análisis de movimientos
let purga = null;              // H50: vista previa del borrado
const hace = (ts) => { const m = Math.round((Date.now() - ts) / 60000); return m < 1 ? 'ahora' : m < 60 ? `hace ${m} min` : m < 1440 ? `hace ${Math.round(m / 60)} h` : `hace ${Math.round(m / 1440)} d`; };
const nomSocio = (n) => datos.socios.find((s) => s.numero === n)?.nombre || `nº ${n}`;
const claseCss = (a) => `c-${String(a).toLowerCase().normalize('NFD').replace(/[^a-z]/g, '')}`;
const campo = (k, ph, extra = '', cls = 'campo') => `<input class="${cls}" data-borrador="${esc(k)}" id="b-${esc(k)}" placeholder="${esc(ph)}" ${extra}>`;
const area = (k, ph, filas = 3) => `<textarea class="campo" data-borrador="${esc(k)}" id="b-${esc(k)}" rows="${filas}" placeholder="${esc(ph)}"></textarea>`;
const valor = (k) => ($(`b-${k}`)?.value || '').trim();
const limpiaBorr = (...ks) => { for (const k of ks) { delete borradores[k]; const el = $(`b-${k}`); if (el) el.value = ''; } };
const vacio = (t) => `<div class="sin">${t}</div>`;
const intro = (t) => `<p class="intro">${t}</p>`;
const verChat = (t) => (t ? `<button class="btn mini" data-a="abrir" data-tel="${esc(t)}">Ver chat</button>` : '');

// ---- H26 · Cola de trabajo de Hoy: lo que hay que hacer, ordenado por urgencia
function colaTrabajo() {
  const t = [];
  const hoyIso = new Date().toLocaleDateString('sv');
  if (datos.botPausado) t.push({ u: 0, tipo: 'Bot en pausa', txt: `Todas las conversaciones pasan a recepción desde ${hace(datos.botPausado.ts)} (${esc(datos.botPausado.quien)}).`, acc: '<button class="btn mini p" data-a="pausa" data-v="0">Reactivar el bot</button>' });
  const conTarea = (a) => (a.pago && datos.pagos.some((p) => p.id === a.pago && p.estado === 'pendiente' && p.diceQuePago)) || (a.cambioTel && datos.cambiosTelefono.some((c) => c.id === a.cambioTel && c.estado === 'pendiente')) || (a.pt && datos.solicitudesPT.some((p) => p.id === a.pt && p.estado === 'pendiente'));
  for (const a of datos.avisos.filter((x) => !x.resuelto && !conTarea(x))) {
    const [nombre] = TIPO[a.tipo] || ['Aviso'];
    const u = a.tipo === 'humano' || a.tipo === 'queja' ? 1 : a.tipo === 'envio' ? 2 : 3;
    t.push({ u, ts: a.ts, tipo: nombre, txt: `<b>${esc(a.nombre)}</b> · ${esc(a.texto.length > 240 ? `${a.texto.slice(0, 240)}…` : a.texto)}`, quien: a.responsable,
      acc: `${a.responsable ? '' : `<button class="btn mini p" data-a="asumir" data-id="${esc(a.id)}">Lo atiendo yo</button>`}${verChat(a.tel)}<button class="btn mini" data-a="ir" data-p="avisos">Ir a la bandeja</button>` });
  }
  for (const p of datos.pagos.filter((x) => x.estado === 'pendiente' && x.diceQuePago)) t.push({ u: 2, ts: p.ts, tipo: 'Dice que ha pagado', txt: `${esc(p.concepto)} · <b>${euro(p.importe)}</b> · código ${esc(p.ref)}. Compruébalo en el banco antes de confirmar.`, acc: '<button class="btn mini p" data-a="ir" data-p="cobros">Revisar en Cobros</button>' });
  const cola = datos.pagos.filter((p) => p.enCola);
  if (cola.length) t.push({ u: 1, tipo: 'Excel abierto', txt: `${cola.length} ${cola.length === 1 ? 'pago confirmado espera' : 'pagos confirmados esperan'} para anotarse en el Excel. Cierra el Excel de cuotas: se anotan solos en menos de un minuto.`, acc: '' });
  for (const c of datos.cambiosTelefono.filter((x) => x.estado === 'pendiente')) t.push({ u: 3, ts: c.ts, tipo: 'Cambio de teléfono', txt: `+${esc(c.tel)} dice: «${esc(c.texto)}»`, acc: '<button class="btn mini p" data-a="ir" data-p="familias">Comprobar</button>' });
  for (const p of datos.solicitudesPT.filter((x) => x.estado === 'pendiente')) t.push({ u: 3, ts: p.ts, tipo: 'Entrenamiento personal', txt: `<b>${esc(p.nombre)}</b> · ${esc(p.tipo)}${p.companero ? ` con ${esc(p.companero)}` : ''} · «${esc(p.preferencia)}»`, acc: '<button class="btn mini p" data-a="ir" data-p="pt">Dar cita</button>' });
  for (const v of datos.visitas.filter((x) => x.estado === 'confirmada' && x.fecha === hoyIso)) t.push({ u: 4, ts: v.ts, tipo: 'Visita hoy', txt: `<b>${esc(v.nombre)}</b> a las ${esc(v.hora)}`, acc: '<button class="btn mini" data-a="ir" data-p="visitas">Ver visitas</button>' });
  for (const e of (datos.esperas || []).filter((x) => x.estado === 'ofrecida')) { const [f, h, ac] = e.clave.split('|'); t.push({ u: 4, ts: e.oferta.desde, tipo: 'Plaza ofrecida', txt: `<b>${esc(e.nombre)}</b> tiene hasta las ${hora(e.oferta.hasta)} para confirmar ${esc(ac)} del ${esc(fechaBonita(f))} a las ${esc(h)}. Si no, pasa al siguiente de la lista.`, acc: '<button class="btn mini" data-a="ir" data-p="esperas">Ver listas de espera</button>' }); }
  for (const b of datos.borradoresAlta.filter((x) => !x.recordado && Date.now() - x.ts > 3600000)) t.push({ u: 5, ts: b.ts, tipo: 'Alta a medias', txt: `<b>${esc(b.nombre || telBonito(b.tel))}</b> lo dejó en el paso «${esc(b.paso || '?')}» ${hace(b.ts)}.`, acc: '<button class="btn mini" data-a="ir" data-p="altas">Ver altas a medias</button>' });
  t.sort((a, b) => a.u - b.u || (a.ts || 0) - (b.ts || 0));
  const URG = ['urg', 'urg', 'alta', 'media', 'baja', 'baja'];
  return `<div class="bloque cola"><h3>Cola de trabajo <span class="sec">${t.length ? `${t.length} ${t.length === 1 ? 'tarea' : 'tareas'}, de más a menos urgente` : ''}</span></h3>
    ${t.length ? t.slice(0, 12).map((x) => `<div class="tarea ${URG[x.u]}"><div class="tt"><span class="tipo">${esc(x.tipo)}</span>${x.ts ? `<span class="sec">${hace(x.ts)}</span>` : ''}${x.quien ? `<span class="quien">Lo atiende ${esc(x.quien)}</span>` : ''}</div><div class="tx">${x.txt}</div>${x.acc ? `<div class="acciones">${x.acc}</div>` : ''}</div>`).join('') + (t.length > 12 ? `<div class="sec">Y ${t.length - 12} más.</div>` : '')
      : '<div class="vacio-b">Nada pendiente. Cuando alguien pida una persona, diga que ha pagado o deje un alta a medias, aparecerá aquí.</div>'}</div>`;
}

// ---- H35 · Respuestas aprendidas
function formEnsenar() {
  if (!ensenar) return '';
  return `<div class="caja form"><h4>Enseñar una respuesta al bot</h4>
    <label>Preguntas de ejemplo <span class="sec">(una por línea; cuantas más formas distintas, mejor)</span>${area('ens-ej', 'tenéis rocódromo\n¿hay zona de escalada?', 3)}</label>
    <label>Respuesta que dará el bot${area('ens-tx', 'Escribe la respuesta tal y como la leerá el cliente', 3)}</label>
    <label>Probar con otras frases <span class="sec">(opcional: comprueba qué activaría la respuesta antes de publicarla)</span>${area('ens-pr', '¿se puede escalar?\n¿cuánto cuesta el gimnasio?', 2)}</label>
    <div id="ens-res">${ensenar.resultados ? ensenar.resultados.map((r) => `<div class="lin"><span class="pill ${r.encaja ? 'bien' : 'av'}">${r.encaja ? 'Usaría esta respuesta' : 'No la usaría'}</span> «${esc(r.frase)}»</div>`).join('') : ''}</div>
    <div class="acciones"><button class="btn mini" data-a="ens-probar">Probar</button><button class="btn mini p" data-a="ens-publicar">Publicar respuesta</button><button class="btn mini" data-a="ens-cerrar">Descartar</button></div></div>`;
}
function vistaAprendidas() {
  const l = datos.aprendidas || [];
  return `${intro('Respuestas que ha añadido recepción para preguntas que el bot no sabía. El bot las usa cuando una pregunta se parece mucho a los ejemplos; si no está seguro, sigue pasándolo a «No entendidos».')}
    ${ensenar ? formEnsenar() : '<div class="acciones" style="margin:0 0 12px"><button class="btn mini p" data-a="ensenar">Añadir una respuesta</button></div>'}
    ${l.length ? l.map((a) => `<div class="caja"><div class="tt"><b>${a.ejemplos.map((e) => `«${esc(e)}»`).join(' · ')}</b></div><p class="resp-ap">${fmt(a.texto)}</p><div class="sec">Añadida por ${esc(a.quien)} ${hace(a.ts)}</div><div class="acciones"><button class="btn mini" data-a="aprendida-borrar" data-id="${esc(a.id)}">Retirar</button></div></div>`).join('') : vacio('Todavía no hay respuestas aprendidas. Desde «No entendidos», «Enseñar respuesta» crea una a partir de lo que preguntó el cliente.')}`;
}

// ---- H38 · Altas a medias
function vistaAltas() {
  const l = [...(datos.borradoresAlta || [])].sort((a, b) => b.ts - a.ts);
  return `${intro('Personas que empezaron el alta por WhatsApp y no la terminaron. Si vuelven a escribir, el bot les ofrece seguir donde lo dejaron. Recordárselo es opcional y lo decide una persona: el bot nunca insiste por su cuenta.')}
    ${l.length ? `<table class="excel"><thead><tr><th>CONTACTO</th><th>PASO</th><th>TARIFA</th><th>CUÁNDO</th><th></th></tr></thead><tbody>${l.map((b) => `<tr><td class="nom">${esc(b.nombre || telBonito(b.tel))}</td><td>${esc(b.paso || '—')}</td><td>${esc((datos.tarifas.find((t) => t.id === b.planId) || {}).nombre || '—')}</td><td>${hace(b.ts)}</td>
      <td class="acciones">${verChat(b.tel)}${b.recordado ? `<span class="pill bien">Recordado ${hace(b.recordado)}</span>` : `<button class="btn mini p" data-a="recordar-alta" data-tel="${esc(b.tel)}">Recordárselo</button>`}</td></tr>`).join('')}</tbody></table>` : vacio('No hay altas a medias.')}`;
}

// ---- H14 · Sesiones: cancelar, reabrir y avisar a los apuntados
function vistaSesiones() {
  const canc = Object.entries(datos.sesionesCanceladas || {});
  let diaAnt = '';
  const filas = (datos.agenda || datos.proximas).map((c) => {
    const clave = `${c.fecha}|${c.hora}|${c.actividad}`;
    const cab = c.fecha !== diaAnt ? `<div class="dia-cab">${esc(fechaBonita(c.fecha))}</div>` : ''; diaAnt = c.fecha;
    const form = abierto?.id === clave ? `<div class="form-linea">${abierto.tipo === 'avisar' ? `${campo(`av-${clave}`, 'Ej.: hoy la clase la da Marta')}<button class="btn mini p" data-a="ses-avisar" data-clave="${esc(clave)}">Enviar a ${c.apuntados.length}</button>` : `<span class="sec" style="flex-basis:100%">${c.apuntados.length ? `Se avisará a: ${esc(c.apuntados.map((x) => x.nombre).join(', '))}` : 'Nadie la ha reservado por WhatsApp: no hay que avisar a nadie.'}</span>${campo(`ca-${clave}`, 'Motivo (lo verán los apuntados)')}<button class="btn mini peligro" data-a="ses-cancelar" data-clave="${esc(clave)}">Cancelar la sesión</button>`}<button class="btn mini" data-a="cerrar">Volver</button></div>` : '';
    return `${cab}<div class="ses"><div class="cu">${esc(c.hora)}</div><div><span class="clase ${claseCss(c.actividad)}">${esc(c.actividad)}</span><div class="sec">${c.ocupadas} de ${c.aforo} plazas · ${c.apuntados.length ? `por WhatsApp: ${esc(c.apuntados.map((x) => x.nombre).join(', '))}` : 'nadie por WhatsApp'}</div></div>
      <div class="acciones">${c.apuntados.length ? `<button class="btn mini" data-a="abrir-form" data-tipo="avisar" data-id="${esc(clave)}">Avisar</button>` : ''}<button class="btn mini" data-a="abrir-form" data-tipo="cancelar" data-id="${esc(clave)}">Cancelar</button></div></div>${form}`;
  }).join('');
  return `${intro('Las sesiones de los próximos días. <b>Cancelar</b> anula solo esa sesión (no el horario): avisa a quien tenía plaza y deja de ofrecerla. <b>Avisar</b> manda un mensaje a los apuntados (cambio de monitor, de sala…).')}
    ${canc.length ? `<div class="caja"><h4>Sesiones canceladas</h4>${canc.map(([k, v]) => { const [f, h, a] = k.split('|'); return `<div class="lin"><span class="gr"><b>${esc(a)}</b> · ${esc(fechaBonita(f))} ${esc(h)}<br><span class="sec">${esc(v.motivo || 'sin motivo')} · ${esc(v.quien)} ${hace(v.ts)}</span></span><button class="btn mini" data-a="ses-reabrir" data-clave="${esc(k)}">Reabrir</button></div>`; }).join('')}</div>` : ''}
    ${filas || vacio('No hay sesiones en los próximos días.')}`;
}

// ---- H11 · Listas de espera
function vistaEsperas() {
  const por = {}; for (const e of datos.esperas || []) (por[e.clave] ||= []).push(e);
  const claves = Object.keys(por).sort();
  return `${intro(`Socios esperando plaza en clases completas. Cuando alguien cancela, el bot ofrece la plaza al primero durante ${datos.minutosOferta} minutos; si no la confirma, pasa al siguiente. Mientras está ofrecida, nadie más puede quitársela.`)}
    ${claves.length ? claves.map((k) => { const [f, h, a] = k.split('|'); return `<div class="caja"><h4><span class="clase ${claseCss(a)}" style="display:inline">${esc(a)}</span> · ${esc(fechaBonita(f))} ${esc(h)}</h4>${por[k].map((e, i) => `<div class="lin"><span class="num">${i + 1}</span><span class="gr"><b>${esc(e.nombre)}</b> · nº ${esc(e.numero)}</span>${e.estado === 'ofrecida' ? `<span class="pill av">Plaza ofrecida hasta las ${hora(e.oferta.hasta)}</span>` : '<span class="pill">Esperando</span>'}${verChat(e.tel)}</div>`).join('')}</div>`; }).join('') : vacio('Nadie está en lista de espera.')}`;
}

// ---- H36 · Visitas
function vistaVisitas() {
  const l = [...(datos.visitas || [])].sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora));
  const EST = { confirmada: ['Confirmada', 'av'], hecha: ['Hecha', 'bien'], no_vino: ['No vino', 'mal'], cancelada: ['Cancelada', ''] };
  return `${intro('Visitas guiadas al centro pedidas por WhatsApp (no son clases de prueba). Marca cómo fue cada una: sirve para medir cuántas visitas acaban en alta.')}
    ${l.length ? `<table class="excel"><thead><tr><th>DÍA</th><th>HORA</th><th>NOMBRE</th><th>ESTADO</th><th></th></tr></thead><tbody>${l.map((v) => `<tr><td>${esc(fechaBonita(v.fecha))}</td><td class="num">${esc(v.hora)}</td><td class="nom">${esc(v.nombre)}${v.socio ? ' <span class="sec">(ya es socio)</span>' : ''}</td><td><span class="pill ${EST[v.estado]?.[1] || ''}">${EST[v.estado]?.[0] || esc(v.estado)}</span></td>
      <td class="acciones">${verChat(v.tel)}${v.estado === 'confirmada' ? `<button class="btn mini" data-a="visita" data-id="${esc(v.id)}" data-e="hecha">Hecha</button><button class="btn mini" data-a="visita" data-id="${esc(v.id)}" data-e="no_vino">No vino</button><button class="btn mini" data-a="visita" data-id="${esc(v.id)}" data-e="cancelada">Cancelada</button>` : ''}</td></tr>`).join('')}</tbody></table>` : vacio('No hay visitas pedidas.')}`;
}

// ---- H20 · Entrenamiento personal
function vistaPT() {
  const l = [...(datos.solicitudesPT || [])].reverse();
  const man = new Date(Date.now() + 86400000).toLocaleDateString('sv');
  return `${intro('Solicitudes de entrenamiento personal. Recepción lo habla con el entrenador y aquí pone día, hora y entrenador: el cliente recibe la cita por WhatsApp. Un dúo ocupa al entrenador una sola vez.')}
    ${l.length ? l.map((p) => `<div class="caja"><div class="tt"><b>${esc(p.nombre)}</b> · ${esc(p.tipo)}${p.companero ? ` con ${esc(p.companero)}` : ''} <span class="sec">${hace(p.ts)}</span>
      <span class="pill ${p.estado === 'confirmada' ? 'bien' : p.estado === 'rechazada' ? 'mal' : 'av'}">${p.estado === 'confirmada' ? 'Cita dada' : p.estado === 'rechazada' ? 'No disponible' : 'Pendiente'}</span></div>
      <p>Le viene bien: «${esc(p.preferencia)}»</p>
      ${p.cita ? `<div class="sec">Cita: ${esc(fechaBonita(p.cita.fecha))} a las ${esc(p.cita.hora)} con ${esc(p.cita.entrenador)}</div>` : ''}
      ${p.estado === 'pendiente' ? `<div class="form-linea">${campo(`pt-e-${p.id}`, 'Entrenador')}<input class="campo corto" type="date" data-borrador="pt-f-${esc(p.id)}" id="b-pt-f-${esc(p.id)}" value="${man}" aria-label="Día"><input class="campo corto" type="time" data-borrador="pt-h-${esc(p.id)}" id="b-pt-h-${esc(p.id)}" value="18:00" step="900" aria-label="Hora"><button class="btn mini p" data-a="pt-ok" data-id="${esc(p.id)}">Dar cita</button></div>
        <div class="form-linea">${campo(`pt-m-${p.id}`, 'Si no se puede: motivo para el cliente')}<button class="btn mini" data-a="pt-no" data-id="${esc(p.id)}">No disponible</button>${verChat(p.tel)}</div>` : ''}</div>`).join('') : vacio('No hay solicitudes de entrenamiento personal.')}`;
}

// ---- H16 · Ficha del socio
function vistaFicha() {
  const q = fichaQ.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
  const telDe = (n) => datos.fichas.find((f) => f.numero === n)?.telefono || '';
  const lista = q ? datos.socios.filter((s) => `${s.numero} ${s.nombre} ${telDe(s.numero)}`.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').includes(q)).slice(0, 12) : [];
  const s = datos.socios.find((x) => x.numero === fichaSel);
  let ficha = '';
  if (s) {
    const tel = telDe(s.numero);
    const meses = datos.meses.filter((m) => m <= datos.mes).slice(-6);
    const res = datos.reservas.filter((r) => r.numero === s.numero);
    const pagos = datos.pagos.filter((p) => p.numero === s.numero);
    const vinc = datos.vinculos.filter((v) => v.numero === s.numero);
    const ops = datos.operaciones.filter((o) => (o.nombre || '').includes(`nº ${s.numero})`) || (tel && o.tel === tel)).slice(0, 8);
    const avs = datos.avisos.filter((a) => !a.resuelto && tel && a.tel === tel);
    ficha = `<div class="ficha"><div class="ficha-cab"><div class="avatar g">${esc(iniciales(s.nombre))}</div><div><h3>${esc(s.nombre)}</h3><div class="sec">Socio nº ${s.numero} · ${esc(s.tipoCuota)}${s.domiciliado ? ' · domiciliada' : ''} · ${tel ? esc(telBonito(tel)) : 'sin teléfono'}</div></div><span class="hueco"></span>${verChat(tel)}</div>
      <div class="ficha-g"><div><h4>Cuotas</h4><div class="meses">${meses.map((m) => { const v = s.pagos[m]; return `<div class="mes ${!v ? 'pend' : /excedencia/i.test(v) ? 'exc' : 'pag'}"><span>${esc(datos.cabeceras[m])}</span><b>${!v ? 'Pendiente' : esc(v)}</b></div>`; }).join('')}</div></div>
      <div><h4>Próximas reservas</h4>${res.length ? res.map((r) => `<div class="lin"><span class="clase ${claseCss(r.actividad)}" style="display:inline">${esc(r.actividad)}</span> ${esc(fechaBonita(r.fecha))} ${esc(r.hora)}</div>`).join('') : '<div class="sec">Ninguna</div>'}</div>
      <div><h4>Pagos recientes</h4>${pagos.length ? pagos.map((p) => `<div class="lin"><span class="gr">${esc(p.concepto)} · ${euro(p.importe)}</span><span class="pill ${p.estado === 'pagado' ? 'bien' : p.estado === 'rectificado' ? 'mal' : 'av'}">${p.estado === 'pagado' ? `Pagado · ${esc(p.metodo || '')}` : p.estado === 'rectificado' ? 'Rectificado' : 'Pendiente'}</span></div>`).join('') : '<div class="sec">Ninguno en los últimos 45 días</div>'}</div>
      <div><h4>Teléfonos que lo gestionan</h4>${vinc.length ? vinc.map((v) => `<div class="lin"><span class="gr">${esc(telBonito(v.tel))} <span class="sec">vinculado por ${esc(v.quien)}</span></span><button class="btn mini" data-a="desvincular" data-tel="${esc(v.tel)}" data-n="${v.numero}">Quitar</button></div>`).join('') : '<div class="sec">Solo el suyo</div>'}
        <div class="form-linea">${campo(`vin-${s.numero}`, 'Otro teléfono (familiar), p. ej. 34600111222', 'inputmode="numeric"')}<button class="btn mini" data-a="vincular" data-n="${s.numero}">Vincular</button></div></div></div>
      ${avs.length ? `<h4>Avisos abiertos</h4>${avs.map((a) => `<div class="lin"><span class="pill av">${esc((TIPO[a.tipo] || ['Aviso'])[0])}</span><span class="gr">${esc(a.texto.slice(0, 200))}</span><button class="btn mini" data-a="ir" data-p="avisos">Bandeja</button></div>`).join('')}` : ''}
      ${ops.length ? `<h4>Últimas operaciones</h4>${ops.map((o) => `<div class="mov"><span class="h">${esc(cuandoCorto(o.ts))}</span><span class="pill ${(TIPO_OP[o.tipo] || [, 'av'])[1]}">${esc((TIPO_OP[o.tipo] || [o.tipo])[0])}</span><span class="d">${esc(o.detalle)}</span></div>`).join('')}` : ''}</div>`;
  }
  return `<div class="filtros"><input class="buscar" id="fichaQ" type="search" placeholder="Nombre, número de socio o teléfono" value="${esc(fichaQ)}" aria-label="Buscar socio"></div>
    ${lista.length ? `<div class="resultados">${lista.map((x) => `<button class="res ${x.numero === fichaSel ? 'sel' : ''}" data-a="ficha" data-n="${x.numero}"><b>${esc(x.nombre)}</b><span class="sec">nº ${x.numero} · ${esc(x.tipoCuota)}</span></button>`).join('')}</div>` : q ? vacio('Ningún socio coincide.') : ''}
    ${ficha || (q ? '' : vacio('Busca un socio para ver su ficha completa: cuotas, reservas, pagos, teléfonos y operaciones.'))}`;
}

// ---- H19 · H48 · Familias y cambios de teléfono
function vistaFamilias() {
  const pend = datos.cambiosTelefono.filter((c) => c.estado === 'pendiente');
  const hechos = datos.cambiosTelefono.filter((c) => c.estado !== 'pendiente').slice(-8).reverse();
  return `<h3 class="tit-sec" style="margin-top:0">Cambios de teléfono</h3>
    ${intro('Alguien escribe desde un número nuevo y dice ser socio. Comprueba que es esa persona (por ejemplo, llamando al teléfono anterior o con el DNI en recepción) antes de pasar su ficha: el número antiguo deja de tener acceso.')}
    ${pend.length ? pend.map((c) => `<div class="caja"><div class="tt"><b>+${esc(c.tel)}</b> <span class="sec">${hace(c.ts)}</span></div><p>«${esc(c.texto)}»</p>
      <div class="form-linea"><select class="campo" data-borrador="ct-${esc(c.id)}" id="b-ct-${esc(c.id)}" aria-label="Socio"><option value="">Elige el socio…</option>${c.candidatos.map((n) => `<option value="${n}">${esc(nomSocio(n))} · nº ${n}</option>`).join('')}${datos.socios.filter((s) => !c.candidatos.includes(s.numero)).map((s) => `<option value="${s.numero}">${esc(s.nombre)} · nº ${s.numero}</option>`).join('')}</select><button class="btn mini p" data-a="ct-ok" data-id="${esc(c.id)}">Comprobado: pasar ficha</button></div>
      <div class="form-linea">${campo(`ctm-${c.id}`, 'Si no se acepta: motivo para la persona')}<button class="btn mini" data-a="ct-no" data-id="${esc(c.id)}">No aceptar</button>${verChat(c.tel)}</div></div>`).join('') : vacio('No hay cambios de teléfono pendientes.')}
    ${hechos.length ? `<div class="sec" style="margin-top:8px">${hechos.map((c) => `${esc(c.estado === 'aceptado' ? `+${c.tel} → ${nomSocio(c.numero)}` : `+${c.tel}: no aceptado`)} (${esc(c.quien || '')})`).join(' · ')}</div>` : ''}
    <h3 class="tit-sec">Cuentas familiares</h3>
    ${intro('Un teléfono puede gestionar a otros socios (por ejemplo, una madre con sus hijos). Al reservar o consultar la cuota, el bot le pregunta para quién es. Se vinculan desde la ficha del socio o aquí.')}
    <div class="form-linea">${campo('vin-tel', 'Teléfono que gestionará, p. ej. 34600111222', 'inputmode="numeric"')}${campo('vin-num', 'Nº de socio', 'inputmode="numeric"', 'campo corto')}<button class="btn mini p" data-a="vincular">Vincular</button></div>
    ${datos.vinculos.length ? `<table class="excel"><thead><tr><th>TELÉFONO</th><th>GESTIONA A</th><th>DESDE</th><th></th></tr></thead><tbody>${datos.vinculos.map((v) => `<tr><td>${esc(telBonito(v.tel))}</td><td class="nom">${esc(nomSocio(v.numero))} <span class="sec">nº ${v.numero}</span></td><td>${hace(v.ts)} · ${esc(v.quien)}</td><td><button class="btn mini" data-a="desvincular" data-tel="${esc(v.tel)}" data-n="${v.numero}">Quitar</button></td></tr>`).join('')}</tbody></table>` : vacio('Ningún teléfono gestiona a otros socios.')}`;
}

// ---- H21 · H23 · H42 · H43 · Cobros
const METODOS = ['Tarjeta (enlace)', 'Tarjeta (recepción)', 'Efectivo'];
function vistaCobros() {
  const todos = datos.pagos || [];
  const l = filtroCobro === 'pendientes' ? todos.filter((p) => p.estado === 'pendiente') : todos.filter((p) => p.estado !== 'pendiente');
  l.sort((a, b) => (b.diceQuePago - a.diceQuePago) || ((b.pagadoEl || b.ts) - (a.pagadoEl || a.ts)));
  const cont = (k) => todos.filter((p) => (k === 'pendientes' ? p.estado === 'pendiente' : p.estado !== 'pendiente')).length;
  return `${intro('El bot nunca cobra: da un código para el concepto y recepción confirma cuando el pago con tarjeta ha entrado o se paga en el mostrador. Al confirmar se apunta el método y quién lo confirma. Un pago confirmado por error se <b>rectifica</b> con motivo, sin borrar nada.')}
    <div class="filtros">${[['pendientes', 'Por confirmar'], ['confirmados', 'Confirmados (45 días)']].map(([k, n]) => `<button class="btn mini ${filtroCobro === k ? 'p' : ''}" data-a="fcobro" data-f="${k}">${n} (${cont(k)})</button>`).join('')}</div>
    ${l.length ? `<table class="excel"><thead><tr><th>CÓDIGO</th><th>CONCEPTO</th><th>IMPORTE</th><th>ESTADO</th><th></th></tr></thead><tbody>${l.map((p) => {
      const est = p.estado === 'pendiente' ? (p.diceQuePago ? '<span class="pill av">Dice que ha pagado</span>' : '<span class="pill">Esperando pago</span>')
        : p.estado === 'rectificado' ? `<span class="pill mal">Rectificado</span><div class="sec">${esc(p.rectificacion?.motivo || '')} · ${esc(p.rectificacion?.quien || '')}</div>`
        : `<span class="pill bien">Pagado · ${esc(p.metodo || 'sin indicar')}</span><div class="sec">${esc(p.confirmadoPor || '')} ${p.pagadoEl ? hace(p.pagadoEl) : ''}</div>${p.enCola ? '<div class="sec aviso-t">Esperando a que se cierre el Excel para anotarlo</div>' : ''}`;
      const acc = p.estado === 'pendiente' ? `<select class="campo corto" data-borrador="met-${esc(p.id)}" id="b-met-${esc(p.id)}" aria-label="Método de pago">${METODOS.map((m) => `<option>${m}</option>`).join('')}</select><button class="btn mini p" data-a="cobrar" data-pago="${esc(p.id)}">Confirmar pago</button>`
        : p.estado === 'pagado' ? (abierto?.id === p.id ? `${campo(`rec-${p.id}`, 'Motivo de la rectificación')}<button class="btn mini peligro" data-a="rectificar" data-pago="${esc(p.id)}">Rectificar</button><button class="btn mini" data-a="cerrar">Volver</button>` : `<button class="btn mini" data-a="abrir-form" data-tipo="rect" data-id="${esc(p.id)}">Rectificar…</button>`) : '';
      return `<tr><td class="num">${esc(p.ref)}</td><td class="nom">${esc(p.concepto)}<div class="sec">${esc(p.numero ? nomSocio(p.numero) : telBonito(p.tel))} · ${hace(p.ts)}</div></td><td class="imp">${euro(p.importe)}</td><td>${est}</td><td><div class="form-linea">${acc}${verChat(p.tel)}</div></td></tr>`;
    }).join('')}</tbody></table>` : vacio(filtroCobro === 'pendientes' ? 'No hay pagos por confirmar.' : 'No hay pagos confirmados en los últimos 45 días.')}`;
}

// ---- H25 · Caja del día
function vistaCaja() {
  const c = datos.caja;
  const metodos = Object.entries(c.porMetodo);
  return `${intro('Lo cobrado hoy según lo confirmado en el panel, separado por método, para cuadrarlo con el datáfono, el efectivo y el banco. El cierre deja constancia con notas; una rectificación posterior al cierre se señala aparte.')}
    <div class="cifras">
      <div class="cifra ok"><div class="v">${euro(c.totales.confirmado)}</div><div class="k">Confirmado hoy</div></div>
      ${metodos.map(([m, v]) => `<div class="cifra"><div class="v">${euro(v)}</div><div class="k">${esc(m)}</div></div>`).join('')}
      <div class="cifra ${c.totales.rectificado ? 'mal' : ''}"><div class="v">${euro(c.totales.rectificado)}</div><div class="k">Rectificado</div></div>
      <div class="cifra amb"><div class="v">${euro(c.totales.pendiente)}</div><div class="k">Pendiente de cobro (total)</div></div>
    </div>
    ${c.movimientos.length ? `<table class="excel"><thead><tr><th>HORA</th><th>CÓDIGO</th><th>CONCEPTO</th><th>MÉTODO</th><th>QUIÉN</th><th>IMPORTE</th></tr></thead><tbody>${c.movimientos.map((m) => `<tr class="${m.estado === 'rectificado' ? 'tachado' : ''}"><td class="num">${hora(m.ts)}</td><td>${esc(m.ref)}</td><td class="nom">${esc(m.concepto)}</td><td>${esc(m.metodo)}</td><td>${esc(m.quien)}</td><td class="imp">${euro(m.importe)}</td></tr>`).join('')}</tbody></table>` : vacio('Hoy todavía no se ha confirmado ningún pago.')}
    ${c.rectificados.some((r) => r.posterior) ? `<div class="caja aviso-c">Hay rectificaciones posteriores al cierre: ${c.rectificados.filter((r) => r.posterior).map((r) => `${esc(r.ref)} (${euro(r.importe)}, ${esc(r.motivo)})`).join(', ')}.</div>` : ''}
    ${c.cierre ? `<div class="caja"><b>Caja cerrada</b> por ${esc(c.cierre.quien)} ${hace(c.cierre.ts)}${c.cierre.notas ? ` · «${esc(c.cierre.notas)}»` : ''}</div>`
      : `<div class="form-linea" style="margin-top:12px">${campo('caja-notas', 'Notas del cierre (opcional): diferencias, efectivo contado…')}<button class="btn mini p" data-a="cerrar-caja">Cerrar la caja de hoy</button></div>`}
    ${(datos.cierresCaja || []).length ? `<h3 class="tit-sec">Cierres anteriores</h3><table class="excel"><thead><tr><th>DÍA</th><th>CONFIRMADO</th><th>QUIÉN</th><th>NOTAS</th></tr></thead><tbody>${[...datos.cierresCaja].reverse().map((x) => `<tr><td>${esc(fechaBonita(x.fecha))}</td><td class="imp">${euro(x.totales.confirmado)}</td><td>${esc(x.quien)}</td><td>${esc(x.notas || '')}</td></tr>`).join('')}</tbody></table>` : ''}`;
}

// ---- H22 · Conciliar movimientos del banco
function vistaConciliar() {
  const EST = { coincide: ['Coincide', 'bien'], dudoso: ['Revisar a mano', 'av'], sin_coincidencia: ['Sin coincidencia', ''], ya_importado: ['Ya importado', ''], ya_pagado: ['Ya estaba pagado', ''] };
  return `${intro('Pega los movimientos del banco (copiados del extracto o un CSV). El panel los cruza con los pagos pendientes por <b>código y importe</b>. Solo se confirma lo que marques; lo dudoso queda aparte y un mismo movimiento nunca se aplica dos veces.')}
    ${area('conc', 'Fecha;Concepto;Importe\n27/11/2026;BIZUM HEC-1A2B3 cuota;36,50', 6)}
    <div class="acciones"><button class="btn mini p" data-a="conc-analizar">Analizar movimientos</button></div>
    ${conc ? `<div class="cifras" style="margin-top:14px">${Object.entries(conc.resumen).filter(([, v]) => v).map(([k, v]) => `<div class="cifra ${k === 'coincide' ? 'ok' : k === 'dudoso' ? 'amb' : ''}"><div class="v">${v}</div><div class="k">${EST[k][0]}</div></div>`).join('')}</div>
      <table class="excel"><thead><tr><th></th><th>MOVIMIENTO</th><th>IMPORTE</th><th>RESULTADO</th></tr></thead><tbody>${conc.movimientos.map((m, i) => `<tr><td>${m.estado === 'coincide' ? `<input type="checkbox" data-mov="${i}" checked aria-label="Aplicar">` : ''}</td><td class="nom">${esc(m.linea)}</td><td class="imp">${m.importe != null ? euro(m.importe) : '—'}</td><td><span class="pill ${EST[m.estado][1]}">${EST[m.estado][0]}</span>${m.concepto ? `<div class="sec">${esc(m.concepto)}</div>` : ''}${m.motivo ? `<div class="sec">${esc(m.motivo)}</div>` : ''}</td></tr>`).join('')}</tbody></table>
      ${conc.movimientos.some((m) => m.estado === 'coincide') ? '<div class="acciones"><button class="btn p" data-a="conc-aplicar">Confirmar los marcados</button></div>' : ''}` : ''}`;
}


// ---- Estadísticas: socios, dinero, clases y WhatsApp, con gráficas
const fechaCorta = (iso) => `${Number(iso.slice(8, 10))}/${Number(iso.slice(5, 7))}`;
const MES_C = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const mesCorto = (k) => MES_C[Number(k.slice(5, 7)) - 1];
const DIAS_C = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
function delta(v, antes, suf = '') {
  if (antes == null) return '';
  const d = v - antes; if (!d) return '<small class="igual linea">igual que el mes pasado</small>';
  return `<small class="linea ${d > 0 ? 'sube' : 'baja'}">${d > 0 ? '▲' : '▼'} ${Math.abs(d)}${suf} vs mes pasado</small>`;
}
// barras de altas (arriba) y bajas (abajo) con la línea de socios activos
function grafSocios(ev) {
  const W = 760, H = 260, iz = 30, de = 40, n = ev.length || 1, paso = (W - iz - de) / n;
  const xC = (i) => iz + i * paso + paso / 2;
  // arriba: socios activos (línea con área); abajo: altas (verde, hacia arriba) y bajas (rojo, hacia abajo)
  const lt = 16, lb = 128; const maxS = Math.max(5, ...ev.map((e) => e.activos)); const minS = Math.max(0, Math.min(...ev.map((e) => e.activos)) - 3);
  const yS = (v) => lt + (1 - (v - minS) / (maxS - minS || 1)) * (lb - lt);
  const y0 = 196, alto = 40; const maxA = Math.max(2, ...ev.map((e) => Math.max(e.altas || 0, e.bajas || 0)));
  let g = `<line class="guia" x1="${iz}" x2="${W - de}" y1="${lb}" y2="${lb}"/><line class="eje" x1="${iz}" x2="${W - de}" y1="${y0}" y2="${y0}"/>`;
  g += `<text x="${iz - 4}" y="${y0 - alto + 4}" text-anchor="end">altas</text><text x="${iz - 4}" y="${y0 + alto}" text-anchor="end">bajas</text>`;
  const pts = ev.map((e, i) => [xC(i), yS(e.activos)]);
  g += `<path d="M${pts[0][0]},${lb} ${pts.map((q) => `L${q[0]},${q[1]}`).join(' ')} L${pts.at(-1)[0]},${lb} Z" fill="var(--morado-hi)" opacity=".13"/>`;
  g += `<polyline points="${pts.map((q) => q.join(',')).join(' ')}" fill="none" stroke="var(--morado-hi)" stroke-width="2.5" stroke-linejoin="round"/>`;
  ev.forEach((e, i) => {
    g += `<circle cx="${xC(i)}" cy="${yS(e.activos)}" r="3.5" fill="var(--morado-hi)"/>`;
    if (i === n - 1 || i === 0 || e.activos === maxS) g += `<text class="val" x="${xC(i)}" y="${yS(e.activos) - 8}" text-anchor="middle">${e.activos}</text>`;
    const w = Math.min(18, paso * 0.32);
    if (e.altas) { const h = (e.altas / maxA) * alto; g += `<rect x="${xC(i) - w - 1}" y="${y0 - h}" width="${w}" height="${h}" rx="3" fill="var(--verde-txt)"/><text class="val" x="${xC(i) - w / 2 - 1}" y="${y0 - h - 4}" text-anchor="middle">${e.altas}</text>`; }
    if (e.bajas) { const h = (e.bajas / maxA) * alto; g += `<rect x="${xC(i) + 1}" y="${y0}" width="${w}" height="${h}" rx="3" fill="var(--rojo)"/><text class="val" x="${xC(i) + w / 2 + 1}" y="${y0 + h + 12}" text-anchor="middle">${e.bajas}</text>`; }
    g += `<text x="${xC(i)}" y="${H - 2}" text-anchor="middle">${mesCorto(e.mes)}</text>`;
  });
  const pl = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
  ev.forEach((e, i) => { g += `<rect class="hit" x="${xC(i) - paso / 2}" y="${lt - 8}" width="${paso}" height="${H - lt - 6}" fill="transparent"><title>${mesCorto(e.mes)}${i === n - 1 ? ' (en curso)' : ''}
${pl(e.activos, 'socio activo', 'socios activos')}
${pl(e.altas || 0, 'alta', 'altas')} · ${pl(e.bajas || 0, 'baja', 'bajas')}</title></rect>`; });
  return `<svg class="graf" viewBox="0 0 ${W} ${H}" role="img" aria-label="Socios activos, altas y bajas por mes">${g}</svg>`;
}
function grafBarras(pares, { color = 'var(--morado-hi)', fmt = (v) => v, alto = 170, marcaUlt = true } = {}) {
  const W = 420, H = alto, ab = 22, ar = 18, n = pares.length || 1, paso = (W - 10) / n, max = Math.max(1, ...pares.map((p) => p[1]));
  let g = '';
  pares.forEach(([k, v], i) => {
    const h = (v / max) * (H - ab - ar); const x = 5 + i * paso + paso * 0.15; const w = paso * 0.7;
    const ult = marcaUlt && i === n - 1;
    g += `<rect x="${x}" y="${H - ab - h}" width="${w}" height="${Math.max(h, 1)}" rx="3" fill="${color}" opacity="${ult ? 0.55 : 1}"><title>${k}: ${fmt(v)}</title></rect>`;
    if (n <= 14) g += `<text class="val" x="${x + w / 2}" y="${H - ab - h - 4}" text-anchor="middle">${fmt(v)}</text>`;
    g += `<text x="${x + w / 2}" y="${H - 6}" text-anchor="middle">${k}</text>`;
  });
  return `<svg class="graf" viewBox="0 0 ${W} ${H}" role="img">${g}</svg>`;
}
const colorPct = (p) => (p >= 95 ? 'var(--rojo)' : p >= 75 ? 'var(--ambar)' : p >= 40 ? 'var(--verde-txt)' : `color-mix(in srgb,var(--verde-txt) ${25 + p}%,var(--sup3))`);
function mapaClases(mapa) {
  const dias = [1, 2, 3, 4, 5, 6].filter((d) => mapa.some((m) => m.dia === d));
  const horas = [...new Set(mapa.map((m) => m.hora))].sort();
  if (!horas.length) return '<p class="sec">No hay clases en los próximos 7 días.</p>';
  const idx = Object.fromEntries(mapa.map((m) => [`${m.dia}|${m.hora}`, m]));
  let h = `<div class="calor" style="grid-template-columns:54px repeat(${dias.length},1fr)"><span></span>${dias.map((d) => `<span style="text-align:center">${DIAS_C[d]}</span>`).join('')}`;
  for (const hora of horas) {
    h += `<span class="eti">${hora}</span>`;
    for (const d of dias) {
      const m = idx[`${d}|${hora}`];
      h += m ? `<div class="c" style="background:${colorPct(m.pct)}" title="${esc(m.actividades)} · ${m.pct}% ocupado">${m.pct}%</div>` : '<div class="c v">·</div>';
    }
  }
  return `${h}</div><div class="leyenda-g" style="margin-top:8px"><span><i style="background:color-mix(in srgb,var(--verde-txt) 40%,var(--sup3))"></i>bastante sitio (menos del 40 %)</span><span><i style="background:var(--verde-txt)"></i>40-75 %</span><span><i style="background:var(--ambar)"></i>casi llena (75 %+)</span><span><i style="background:var(--rojo)"></i>llena</span></div>`;
}
function calorWhatsapp(calor) {
  const max = Math.max(1, ...calor.flat());
  const orden = [1, 2, 3, 4, 5, 6, 0];
  let h = `<div class="calor-wa"><span></span>${Array.from({ length: 24 }, (_, i) => `<span style="text-align:center">${i % 3 === 0 ? i : ''}</span>`).join('')}`;
  for (const d of orden) {
    h += `<span>${DIAS_C[d]}</span>` + calor[d].map((v, hh) => `<div class="c" title="${DIAS_C[d]} ${hh}:00 · ${v} mensajes" style="background:${v ? `color-mix(in srgb,var(--morado-hi) ${Math.round(15 + (v / max) * 85)}%,var(--sup3))` : 'var(--sup3)'}"></div>`).join('');
  }
  return h + '</div>';
}
function anilloV(partes, centro, sub) {
  const total = partes.reduce((t, p) => t + p[1], 0) || 1; const L = 2 * Math.PI * 40; let off = 0;
  const arcos = partes.filter((p) => p[1]).map(([, v, c]) => { const a = `<circle cx="55" cy="55" r="40" fill="none" stroke="${c}" stroke-width="13" stroke-dasharray="${(v / total) * L} ${L}" stroke-dashoffset="${-off}" transform="rotate(-90 55 55)"/>`; off += (v / total) * L; return a; }).join('');
  return `<svg viewBox="0 0 110 110"><circle cx="55" cy="55" r="40" fill="none" stroke="var(--sup3)" stroke-width="13"/>${arcos}<text x="55" y="58" text-anchor="middle" style="font:800 italic 22px 'Fira Sans';fill:var(--tinta)">${centro}</text><text x="55" y="74" text-anchor="middle" style="font:500 10px 'Fira Sans';fill:var(--tenue)">${sub}</text></svg>`;
}
// mini tendencia de las últimas semanas/meses cerrados para las cifras
function mini(vals, color, fmt = (x) => x, unidad = 'semanas') {
  if (!vals || vals.length < 3) return '';
  const W = 84, H = 26, max = Math.max(...vals), min = Math.min(...vals), r = max - min || 1;
  const pts = vals.map((v, i) => [(i / (vals.length - 1)) * (W - 4) + 2, H - 3 - ((v - min) / r) * (H - 6)]);
  const u = pts.at(-1);
  return `<svg class="graf mini" viewBox="0 0 ${W} ${H}"><title>Últimos ${vals.length} meses: de ${fmt(vals[0])} a ${fmt(vals.at(-1))} (máximo ${fmt(max)})</title><polyline points="${pts.map((q) => q.map((n) => n.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${color}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${u[0]}" cy="${u[1]}" r="2.6" fill="${color}"/></svg>`;
}
function vistaEstadisticas() {
  const e = datos.estadisticas; if (!e) return intro('Aún no hay datos.');
  const k = e.kpi; const wa = e.whatsapp; const v = e.visitas;
  const pctCobro = k.previsto ? Math.round((k.ingresos / k.previsto) * 100) : 0;
  const tarifaMax = Math.max(1, ...e.porTarifa.map((t) => t[1]));
  const reservas30 = wa.reservasDia.reduce((t, [, n]) => t + n, 0);
  const pctFuera = wa.mensajes ? Math.round((wa.fueraDeHorario / wa.mensajes) * 100) : 0;
  const horaPunta = wa.porHora.indexOf(Math.max(...wa.porHora));
  return `${intro(`Cómo va el gimnasio en ${esc(datos.mesNombre)}. Socios, altas y bajas salen del Excel de cuotas (el primer mes pagado de cada socio cuenta como alta); las clases, de las reservas; WhatsApp, de los mensajes de los últimos 30 días.`)}
  <div class="cifras est-kpi">
    <div class="cifra mor">${mini(e.evolucion.slice(0, -1).map((x) => x.activos), 'var(--morado-hi)', (x) => `${x} socios`, 'meses')}<div class="v">${k.activos}${delta(k.activos, k.activosAntes)}</div><div class="k">Socios activos <b>(${k.excedencia} en excedencia)</b></div></div>
    <div class="cifra ok"><div class="v">+${k.altas} <span class="baja" style="font-size:20px">−${k.bajas}</span></div><div class="k">Altas y bajas este mes <b>(${k.bajaPct} % de bajas)</b></div></div>
    <div class="cifra ${pctCobro >= 90 ? 'ok' : 'amb'}"><div class="v">${euro(k.ingresos)}<small class="igual">de ${euro(k.previsto)}</small></div><div class="k">Cuotas cobradas este mes <b>(${pctCobro} %)</b></div></div>
    <button class="cifra ir ${k.pendientes ? 'mal' : 'ok'}" data-a="ir" data-p="cuotas"><div class="v">${k.pendientes}<small class="igual">${euro(k.importePendiente)}</small></div><div class="k">Cuotas pendientes este mes <b>→ ver el Excel</b></div></button>
  </div>
  <div class="bloque"><h3>Socios mes a mes</h3>
    <div class="leyenda-g"><span><i style="background:var(--morado-hi)"></i>Socios activos</span><span><i style="background:var(--verde-txt)"></i>Altas</span><span><i style="background:var(--rojo)"></i>Bajas</span></div>
    ${grafSocios(e.evolucion)}</div>
  <div class="dos" style="margin-top:16px">
    <div class="bloque"><h3>Cuotas cobradas por mes <span class="sec">equivalente mensual</span></h3>${grafBarras(e.evolucion.map((x) => [mesCorto(x.mes), x.ingresos]), { fmt: (n) => (n >= 1000 ? `${(n / 1000).toFixed(1).replace('.', ',')}k` : n) })}<div class="sec">El mes en curso va más claro: aún faltan cuotas por cobrar.</div></div>
    <div class="bloque"><h3>Socios por tarifa</h3>${e.porTarifa.map(([t, n]) => `<div class="fila-b"><span>${esc(t)}</span><b>${n}</b><div class="barra-o"><span style="width:${(n / tarifaMax) * 100}%"></span></div></div>`).join('')}</div>
  </div>
  <h3 class="tit-sec">Clases: cuánta gente va a cada una</h3>
  <div class="dos"><div class="bloque"><h3>Ocupación de los próximos 7 días <span class="sec">por día y hora</span></h3>${mapaClases(e.mapa)}</div>
    <div class="bloque"><h3>Por actividad</h3>${e.clases.map((c) => `<div class="fila-b"><span>${esc(c.actividad)} <span class="sec">· ${c.media} personas/clase${c.llenas ? ` · ${c.llenas} llena${c.llenas > 1 ? 's' : ''}` : ''}</span></span><b>${c.pct}%</b><div class="barra-o ${c.pct >= 95 ? 'llena' : c.pct >= 75 ? 'casi' : ''}"><span style="width:${c.pct}%"></span></div></div>`).join('')}
      ${e.esperas.length ? `<div class="sec" style="margin-top:10px">En lista de espera: ${e.esperas.map(([a, n]) => `${esc(a)} <span class="chip-n">${n}</span>`).join(' ')}</div>` : '<div class="sec" style="margin-top:10px">Nadie en lista de espera.</div>'}
      <div class="sec" style="margin-top:6px">Si una clase está siempre llena, se puede abrir otra a la misma hora; si va casi vacía, moverla o juntarla.</div></div></div>
  <h3 class="tit-sec">WhatsApp</h3>
  <div class="dos"><div class="bloque"><h3>Cuándo escribe la gente <span class="sec">${wa.mensajes} mensajes de ${wa.personas} personas</span></h3>${calorWhatsapp(wa.calor)}
      <div class="sec" style="margin-top:8px">Hora punta: <b>${horaPunta}:00</b>. <b>${pctFuera} %</b> de los mensajes llegan antes de las 8 o después de las 22, cuando recepción está cerrada: esos los contesta solo el bot.</div></div>
    <div class="bloque"><h3>Reservas hechas con el bot <span class="sec">${reservas30} en 30 días</span></h3>${grafBarras(wa.reservasDia.map(([f, n]) => [Number(f.slice(8)) % 5 === 0 ? f.slice(8) : '', n]), { color: 'var(--verde-txt)', marcaUlt: false, alto: 150 })}</div></div>
  <h3 class="tit-sec">Para actuar</h3>
  <div class="tres">
    <div class="bloque"><h3>Pagan clases y no vienen <span class="chip-n">${e.totalRiesgo}</span></h3><p class="sec" style="margin:0 0 8px">Tienen tarifa con clases y llevan 3 semanas sin reservar: son los que más se dan de baja. Un mensaje a tiempo ayuda.</p>
      <div class="lista-r">${e.riesgo.map((s) => `<div><b>${esc(s.nombre)}</b><span>${s.ultima ? `última ${fechaCorta(s.ultima)}` : 'sin reservas'}</span></div>`).join('') || '<p class="sec">Ninguno.</p>'}</div></div>
    <div class="bloque"><h3>Dos meses sin pagar <span class="chip-n">${e.dosSinPagar.length}</span></h3>
      <div class="lista-r">${e.dosSinPagar.map((s) => `<div><b>${esc(s.nombre)}</b><span>${esc(s.tarifa)} · ${euro(s.cuota)}</span></div>`).join('') || '<p class="sec">Nadie lleva dos meses sin pagar.</p>'}</div></div>
    <div class="bloque"><h3>Visitas de prueba <span class="sec">90 días</span></h3>
      <div class="anillo-v">${anilloV([['Vinieron', v.hechas, 'var(--verde-txt)'], ['No vinieron', v.noVino, 'var(--rojo)'], ['Canceladas', v.canceladas, 'var(--tenue)']], v.pedidas, 'pedidas')}
        <div class="sec" style="display:grid;gap:4px"><span><b style="color:var(--verde-txt)">${v.hechas}</b> vinieron</span><span><b style="color:var(--rojo)">${v.noVino}</b> no vinieron</span><span><b>${v.canceladas}</b> canceladas</span><span><b style="color:var(--morado-txt)">${v.conAlta}</b> acabaron en alta</span></div></div></div>
  </div>`;
}

// ---- H56 · H57 · H58 · H37 · Calidad
function vistaCalidad() {
  const c = datos.calidad; const r = c.resolucion; const a = c.atencion; const e = c.embudo;
  const min = (m) => (m == null ? '—' : m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`);
  const barra = (v, max) => `<div class="barra-o"><span style="width:${max ? Math.round((v / max) * 100) : 0}%"></span></div>`;
  const pasos = [['Contactos nuevos', e.contactos], ['Preguntaron el precio', e.preguntaronPrecio], ['Pidieron visita', e.visitas], ['Empezaron el alta', e.altasEmpezadas], ['Pagaron el alta', e.altasPagadas]];
  return `${intro('Cifras de los últimos 30 días para saber si el bot ayuda de verdad. Son orientativas: cuentan lo que pasa por WhatsApp, no lo que pasa en el mostrador.')}
    <div class="cifras">
      <div class="cifra ok"><div class="v">${r.altas + r.reservas + r.cancelaciones + r.cuotas + r.visitas}</div><div class="k">Gestiones resueltas por el bot <b>(altas ${r.altas}, reservas ${r.reservas}, cancelaciones ${r.cancelaciones}, cuotas ${r.cuotas}, visitas ${r.visitas})</b></div></div>
      <div class="cifra amb"><div class="v">${r.aPersona}</div><div class="k">Pasaron a una persona</div></div>
      <div class="cifra"><div class="v">${min(a.medianaHorarioMin)}</div><div class="k">Hasta la primera respuesta humana <b>(mediana, en horario; ${a.casos} casos)</b></div></div>
      <div class="cifra ${a.sinRespuesta ? 'mal' : 'ok'}"><div class="v">${a.sinRespuesta}</div><div class="k">Piden una persona y aún sin respuesta</div></div>
    </div>
    <div class="dos"><div class="bloque"><h3>Embudo de contactos nuevos</h3>${pasos.map(([k, v]) => `<div class="fila-b"><span>${k}</span><b>${v}</b>${barra(v, e.contactos)}</div>`).join('')}
      ${Object.keys(e.origen).length ? `<div class="sec" style="margin-top:10px">De dónde dicen venir: ${Object.entries(e.origen).map(([k, v]) => `${esc(k)} ${v}`).join(' · ')}</div>` : ''}
      <div class="sec" style="margin-top:6px">Altas abandonadas más de un día: ${r.altasAbandonadas} · Mensajes que el bot no entendió: ${r.sinEntender}</div></div>
    <div class="bloque"><h3>Ocupación de los próximos 7 días</h3><table><thead><tr><th>FRANJA</th><th>PLAZAS</th><th>OCUPADAS</th><th>POR WHATSAPP</th><th></th></tr></thead><tbody>${c.ocupacion.slice(0, 14).map((o) => `<tr><td><span class="clase ${claseCss(o.franja.split(' · ')[0])}" style="display:inline">${esc(o.franja)}</span> <span class="sec">${o.sesiones} ses.</span></td><td>${o.plazas}</td><td>${o.ocupadas}</td><td>${o.whatsapp}</td><td style="width:90px">${barra(o.ocupadas, o.plazas)}</td></tr>`).join('')}</tbody></table>
      <div class="sec" style="margin-top:6px">«Ocupadas» incluye las plazas que ya estaban cogidas en el centro; «por WhatsApp» solo las reservadas con el bot.</div></div></div>`;
}

// ---- H01 · H45 · H50 · H54 · Puesta en marcha y mantenimiento
function vistaPuesta() {
  const p = datos.puesta;
  const ch = (x, manual) => `<div class="check ${x.ok ? 'ok' : ''}">${manual ? `<input type="checkbox" data-a="puesta" data-k="${esc(x.k)}" ${x.ok ? 'checked' : ''} aria-label="${esc(x.t)}">` : `<span class="marca" aria-hidden="true">${x.ok ? '✓' : '·'}</span>`}<div><b>${esc(x.t)}</b>${x.d ? `<div class="sec">${esc(x.d)}</div>` : ''}${x.por ? `<div class="sec">Marcado por ${esc(x.por.quien)} ${hace(x.por.ts)}</div>` : ''}${!manual ? `<div class="sec">${x.ok ? 'Comprobado' : 'Falta'}</div>` : ''}</div></div>`;
  return `<div class="progreso"><b>${p.listos} de ${p.total}</b> pasos listos para atender clientes reales${barraP(p.listos, p.total)}</div>
    <div class="dos"><div class="bloque"><h3>Se comprueba solo</h3>${p.auto.map((x) => ch(x, false)).join('')}</div>
    <div class="bloque"><h3>Se marca a mano</h3>${p.manual.map((x) => ch(x, true)).join('')}</div></div>
    <h3 class="tit-sec">Funciones del bot</h3>
    <div class="caja"><p>Cada función nueva se puede apagar en <b>negocio.json → funciones</b> (por ejemplo, para probarla primero unas semanas). Apagada, el bot se comporta como antes.</p><div class="funcs">${Object.entries(datos.funciones || {}).map(([k, v]) => `<span class="pill ${v ? 'bien' : ''}">${esc(NOM_FUNC[k] || k)}: ${v ? 'activa' : 'apagada'}</span>`).join(' ')}</div></div>
    <h3 class="tit-sec">Mantenimiento</h3>
    <div class="caja"><h4>Pausar el bot</h4><p>Si el bot falla o hay un problema, en pausa todas las conversaciones pasan a recepción por el mismo chat. No se pierde nada.</p>
      ${datos.botPausado ? `<button class="btn p" data-a="pausa" data-v="0">Reactivar el bot</button> <span class="sec">En pausa desde ${hace(datos.botPausado.ts)} (${esc(datos.botPausado.quien)})</span>` : '<button class="btn peligro" data-a="pausa" data-v="1">Poner el bot en pausa</button>'}</div>
    <div class="caja"><h4>Ensayar la restauración</h4><p>Hace una copia, la restaura en una carpeta aparte y comprueba que coinciden socios, fichas, pagos, reservas y operaciones. Los datos reales no se tocan.</p>
      <button class="btn" data-a="restaurar">Ensayar ahora</button> ${datos.ultimaRestauracion ? `<span class="sec">Último ensayo correcto ${hace(datos.ultimaRestauracion.ts)} (${esc(datos.ultimaRestauracion.quien)})</span>` : '<span class="sec">Nunca se ha ensayado</span>'}</div>
    <div class="caja"><h4>Conversaciones antiguas</h4><p>Borra los mensajes de chat más antiguos que los días indicados. Las fichas, el Excel, los pagos y las operaciones no se tocan.</p>
      <div class="form-linea"><input class="campo corto" type="number" min="30" max="3650" value="365" data-borrador="purga-dias" id="b-purga-dias" aria-label="Días"><span class="sec">días</span><button class="btn mini" data-a="purga-ver">Ver cuántos</button>${purga && purga.mensajes ? `<button class="btn mini peligro" data-a="purga-borrar">Borrar ${purga.mensajes} mensajes de ${purga.chats} chats</button>` : ''}</div>
      ${purga ? `<div class="sec">${purga.mensajes ? `${purga.mensajes} mensajes de más de ${purga.dias} días en ${purga.chats} chats.` : `No hay mensajes de más de ${purga.dias} días.`}</div>` : ''}</div>`;
}
const NOM_FUNC = { menuSegunRelacion: 'Menú según la relación', listaEspera: 'Lista de espera', visitas: 'Visitas al centro', cuentasFamiliares: 'Cuentas familiares', citasEntrenamiento: 'Citas de entrenamiento', cambioTelefono: 'Cambio de teléfono', respuestasAprendidas: 'Respuestas aprendidas', retomarAlta: 'Retomar el alta' };
const barraP = (v, t) => `<div class="barra-o"><span style="width:${Math.round((v / (t || 1)) * 100)}%"></span></div>`;

// ---- H46 · Vista de monitor: solo la agenda
function vistaMonitor() {
  let diaAnt = '';
  return `<div class="hoy-cab"><div class="fecha">Agenda de clases</div><div class="ap">${esc(datos.apertura?.texto || '')}</div></div>${datos.proximas.map((c) => {
    const cab = c.fecha !== diaAnt ? `<div class="dia-cab">${esc(fechaBonita(c.fecha))}</div>` : ''; diaAnt = c.fecha;
    return `${cab}<div class="ses"><div class="cu">${esc(c.hora)}</div><div><span class="clase ${claseCss(c.actividad)}">${esc(c.actividad)}</span><div class="sec">${c.ocupadas} de ${c.aforo} plazas${c.apuntados.length ? ` · ${esc(c.apuntados.map((x) => x.nombre).join(', '))}` : ''}</div></div></div>`;
  }).join('')}<p class="fuente">Acceso de monitor: solo la agenda. Cuotas, cobros y conversaciones quedan fuera.</p>`;
}

// ---- Excepciones: casos fuera de lo normal que deciden los dueños
let excTipo = 'sin_clase', excPrevia = null;
const EXC = {
  sin_clase: ['Una clase no se da', 'La monitora no puede, la sala está ocupada… Se quita de lo reservable, se avisa a quien tenía plaza y el bot lo explica si preguntan.'],
  cierre: ['El centro cierra u abre distinto', 'Obras, fiesta local, inventario. Todo el día o con otro horario: el bot lo dice y las clases que no caben se anulan avisando.'],
  nota: ['Cambio en una clase', 'Otra monitora, otra sala, traer esterilla… La clase se mantiene; se avisa a los apuntados y el bot lo enseña junto a la clase.'],
  aviso: ['Aviso para todos', 'Un mensaje corto que el bot añade a su saludo durante esos días.'],
};
function leeExc() {
  const v = (k) => ($(`b-exc-${k}`)?.value || '').trim();
  const tr = [[v('a1'), v('c1')], [v('a2'), v('c2')]].filter(([a, c]) => a && c);
  return { tipo: excTipo, desde: v('desde'), hasta: v('hasta') || v('desde'), actividad: v('act'), franja: v('franja') || 'todas', motivo: v('motivo'), texto: v('texto'), tramos: excTipo === 'cierre' && v('modo') === 'horario' ? tr : [] };
}
function vistaExcepciones() {
  const hoyIso = new Date().toLocaleDateString('sv');
  const horas = [...new Set(Object.values(datos.horario).flatMap((fr) => fr.map((f) => f.hora)))].sort();
  const sel = (k, ops, et) => `<select class="campo corto" data-borrador="exc-${k}" id="b-exc-${k}" aria-label="${et}">${ops.map(([v, n]) => `<option value="${esc(v)}">${esc(n)}</option>`).join('')}</select>`;
  const fecha = (k, et) => `<label class="sec">${et} <input class="campo corto" type="date" min="${hoyIso}" data-borrador="exc-${k}" id="b-exc-${k}" ${k === 'desde' ? `value="${hoyIso}"` : ''}></label>`;
  const campos = {
    sin_clase: `${sel('act', [['', 'Todas las actividades'], ...datos.actividades.map((a) => [a, a])], 'Actividad')}${sel('franja', [['todas', 'Todo el día'], ['manana', 'Solo por la mañana'], ['tarde', 'Solo por la tarde'], ...horas.map((h) => [h, `La de las ${h}`])], 'Franja')}</div><div class="form-linea">${campo('exc-motivo', 'Motivo (lo leerán los apuntados): la monitora no puede venir')}`,
    cierre: `${sel('modo', [['cerrado', 'Cerrado todo el día'], ['horario', 'Abre con otro horario']], 'Cómo')}<span class="sec">si abre: de</span><input class="campo corto" type="time" data-borrador="exc-a1" id="b-exc-a1" aria-label="Abre"><span class="sec">a</span><input class="campo corto" type="time" data-borrador="exc-c1" id="b-exc-c1" aria-label="Cierra"><span class="sec">y de</span><input class="campo corto" type="time" data-borrador="exc-a2" id="b-exc-a2" aria-label="Abre por la tarde"><span class="sec">a</span><input class="campo corto" type="time" data-borrador="exc-c2" id="b-exc-c2" aria-label="Cierra por la tarde"></div><div class="form-linea">${campo('exc-motivo', 'Motivo (opcional): obras en la sala, fiesta local…')}`,
    nota: `${sel('act', [['', 'Todas las actividades'], ...datos.actividades.map((a) => [a, a])], 'Actividad')}${sel('franja', [['todas', 'Todo el día'], ['manana', 'Solo por la mañana'], ['tarde', 'Solo por la tarde'], ...horas.map((h) => [h, `La de las ${h}`])], 'Franja')}</div><div class="form-linea">${campo('exc-texto', 'Qué cambia: la da Marta en lugar de Javier')}`,
    aviso: `</div><div class="form-linea">${campo('exc-texto', 'El aviso: esta semana el aparcamiento de atrás está cerrado por obras')}`,
  }[excTipo];
  const TIPO_E = { sin_clase: ['Sin clase', 'mal'], cierre: ['Cierre', 'mal'], nota: ['Cambio', 'av'], aviso: ['Aviso', 'bien'] };
  const dias = (e) => (e.desde === e.hasta ? fechaBonita(e.desde) : `${fechaBonita(e.desde)} → ${fechaBonita(e.hasta)}`);
  const lista = (datos.excepciones || []).slice().sort((a, b) => a.desde.localeCompare(b.desde)).map((e) => `<div class="lin"><span class="pill ${TIPO_E[e.tipo][1]}">${e.tipo === 'cierre' && (e.tramos || []).length ? 'Horario especial' : TIPO_E[e.tipo][0]}</span><span class="gr"><b>${esc(dias(e))}</b>${e.actividad ? ` · ${esc(e.actividad)}` : ''}${e.franja && e.franja !== 'todas' ? ` · ${esc({ manana: 'mañana', tarde: 'tarde' }[e.franja] || e.franja)}` : ''}${(e.tramos || []).length ? ` · abre ${e.tramos.map(([a, c]) => `${a}–${c}`).join(' y ')}` : ''}<br><span class="sec">${esc(e.motivo || e.texto || 'sin motivo')} · ${(e.claves || []).length ? `${e.claves.length} sesiones · ` : ''}${esc(e.quien)} ${hace(e.ts)}</span></span><button class="btn mini" data-a="exc-quitar" data-id="${esc(e.id)}">Deshacer</button></div>`).join('');
  return `${intro('Para lo que se sale de lo normal. Lo decide siempre una persona: aquí se ve <b>a quién afecta antes de aplicarlo</b>, el bot avisa a cada socio con plaza y contesta bien a quien pregunte. Se puede deshacer.')}
    <div class="tipos-exc">${Object.entries(EXC).map(([k, [n, d]]) => `<button class="tipo-exc ${k === excTipo ? 'sel' : ''}" data-a="exc-tipo" data-t="${k}"><b>${n}</b><span>${d}</span></button>`).join('')}</div>
    <div class="caja form"><h4>${EXC[excTipo][0]}</h4>
      <div class="form-linea">${fecha('desde', 'Desde')}${fecha('hasta', 'Hasta (si son varios días)')}${campos}</div>
      <div class="acciones">${excTipo === 'aviso' ? '' : '<button class="btn mini" data-a="exc-previa">Ver a quién afecta</button>'}<button class="btn mini p" data-a="exc-crear">${excTipo === 'aviso' ? 'Publicar el aviso' : 'Aplicar y avisar'}</button></div>
      ${excPrevia ? `<div class="previa"><b>${excPrevia.sesiones} ${excPrevia.sesiones === 1 ? 'sesión' : 'sesiones'}</b> · <b>${excPrevia.reservas} ${excPrevia.reservas === 1 ? 'persona con plaza recibirá' : 'personas con plaza recibirán'} un mensaje</b>${excPrevia.apuntados.length ? `: ${esc(excPrevia.apuntados.join(', '))}` : ''}<div class="sec">${excPrevia.lista.map((s) => `${esc(s.actividad)} ${esc(s.fecha.slice(8))}/${esc(s.fecha.slice(5, 7))} ${esc(s.hora)}`).join(' · ')}${excPrevia.sesiones > excPrevia.lista.length ? ' …' : ''}</div></div>` : ''}</div>
    <h3 class="tit-sec">Excepciones en vigor</h3>
    ${lista ? `<div class="caja">${lista}</div>` : vacio('Ninguna. El horario y la apertura son los de siempre.')}`;
}
async function accionExcepcion(a, b) {
  const panel = (accion, d = {}) => api('/api/panel', { accion, quien: soy(), ...d });
  if (a === 'exc-tipo') { excTipo = b.dataset.t; excPrevia = null; return true; }
  if (a === 'exc-previa') { excPrevia = (await panel('exc_previa', leeExc())).previa; return true; }
  if (a === 'exc-crear') {
    const d = leeExc();
    const v = d.tipo === 'aviso' ? { reservas: 0 } : (await panel('exc_previa', d)).previa;
    if (v.reservas && !confirm(`${v.reservas} ${v.reservas === 1 ? 'persona recibirá' : 'personas recibirán'} un mensaje por WhatsApp. ¿Aplicar?`)) return 'sin-refresco';
    const r = await panel('exc_crear', d); excPrevia = null;
    limpiaBorr('exc-motivo', 'exc-texto');
    toast(d.tipo === 'aviso' ? 'Aviso publicado: el bot ya lo dice' : `Aplicado: ${r.previa.sesiones} sesiones, ${r.previa.reservas} personas avisadas`);
    return true;
  }
  if (a === 'exc-quitar') { const r = await panel('exc_quitar', { id: b.dataset.id }); toast(r.reabiertas ? `Deshecho: ${r.reabiertas} sesiones vuelven a estar disponibles` : 'Excepción retirada'); return true; }
  return false;
}

// ---- Acciones de las vistas nuevas. Devuelve true si la ha atendido.
async function accionNueva(a, b) {
  { const r = await accionExcepcion(a, b); if (r) return r; }
  const panel = (accion, d = {}) => api('/api/panel', { accion, quien: soy(), ...d });
  switch (a) {
    case 'asumir': await panel('asumir', { id: b.dataset.id }); toast('Aviso asignado a ti'); return true;
    case 'forzar': await panel('asumir', { id: b.dataset.id, forzar: true }); toast('Te lo quedas tú (traspaso registrado)'); return true;
    case 'soltar': await panel('soltar', { id: b.dataset.id }); return true;
    case 'ensenar': {
      const x = b.dataset.id ? datos.sinEntender.find((s) => s.id === b.dataset.id) : null;
      ensenar = { ids: x ? [x.id] : [] }; borradores['ens-ej'] = x ? x.texto : ''; borradores['ens-tx'] = ''; borradores['ens-pr'] = '';
      if (pestana !== 'aprendidas' && pestana !== 'sinentender') irA('aprendidas'); return true;
    }
    case 'ens-cerrar': ensenar = null; limpiaBorr('ens-ej', 'ens-tx', 'ens-pr'); return true;
    case 'ens-probar': { const r = await panel('probar_aprendida', { ejemplos: valor('ens-ej').split('\n'), pruebas: valor('ens-pr').split('\n') }); ensenar.resultados = r.resultados; return true; }
    case 'ens-publicar': await panel('aprender', { texto: $('b-ens-tx')?.value || '', ejemplos: valor('ens-ej').split('\n'), ids: ensenar?.ids || [] }); ensenar = null; limpiaBorr('ens-ej', 'ens-tx', 'ens-pr'); toast('Respuesta publicada: el bot ya la usa'); return true;
    case 'aprendida-borrar': await panel('aprendida_borrar', { id: b.dataset.id }); return true;
    case 'recordar-alta': b.disabled = true; await panel('recordar_alta', { tel: b.dataset.tel }); toast('Recordatorio enviado'); return true;
    case 'abrir-form': abierto = { tipo: b.dataset.tipo, id: b.dataset.id }; huellaPanel = ''; pintarPanel(true); $('cont').querySelector('.form-linea .campo')?.focus(); return 'sin-refresco';
    case 'cerrar': abierto = null; return true;
    case 'ses-avisar': { const k = `av-${b.dataset.clave}`; const r = await panel('avisar_sesion', { clave: b.dataset.clave, texto: valor(k) }); limpiaBorr(k); abierto = null; toast(`Aviso enviado a ${r.avisados}`); return true; }
    case 'ses-cancelar': { const k = `ca-${b.dataset.clave}`; const r = await panel('cancelar_sesion', { clave: b.dataset.clave, motivo: valor(k) }); limpiaBorr(k); abierto = null; toast(`Sesión cancelada${r.avisados ? `: avisados ${r.avisados}` : ''}`); return true; }
    case 'ses-reabrir': await panel('reabrir_sesion', { clave: b.dataset.clave }); toast('Sesión reabierta'); return true;
    case 'visita': await panel('visita_estado', { id: b.dataset.id, estado: b.dataset.e }); return true;
    case 'pt-ok': { const id = b.dataset.id; await panel('pt_confirmar', { id, entrenador: valor(`pt-e-${id}`), fecha: valor(`pt-f-${id}`), hora: valor(`pt-h-${id}`) }); limpiaBorr(`pt-e-${id}`); toast('Cita enviada al cliente'); return true; }
    case 'pt-no': { const id = b.dataset.id; await panel('pt_rechazar', { id, motivo: valor(`pt-m-${id}`) }); limpiaBorr(`pt-m-${id}`); return true; }
    case 'ficha': fichaSel = Number(b.dataset.n); return true;
    case 'vincular': {
      const n = b.dataset.n ? Number(b.dataset.n) : Number(valor('vin-num'));
      const k = b.dataset.n ? `vin-${n}` : 'vin-tel';
      await panel('vincular', { tel: valor(k).replace(/\D/g, ''), numero: n }); limpiaBorr(k, 'vin-num'); toast('Teléfono vinculado'); return true;
    }
    case 'desvincular': await panel('desvincular', { tel: b.dataset.tel, numero: Number(b.dataset.n) }); toast('Vínculo retirado'); return true;
    case 'ct-ok': { const n = Number(valor(`ct-${b.dataset.id}`)); if (!n) { toast('Elige primero el socio', 'mal'); return 'sin-refresco'; } await panel('cambio_tel_aceptar', { id: b.dataset.id, numero: n }); toast('Ficha pasada al número nuevo'); return true; }
    case 'ct-no': await panel('cambio_tel_rechazar', { id: b.dataset.id, motivo: valor(`ctm-${b.dataset.id}`) }); return true;
    case 'fcobro': filtroCobro = b.dataset.f; return true;
    case 'cobrar': { b.disabled = true; const r = await api(`/api/pago/${b.dataset.pago}`, { metodo: valor(`met-${b.dataset.pago}`) || 'Tarjeta (enlace)', quien: soy() }); toast(r.aviso || 'Pago confirmado y notificado', r.aviso ? 'aviso' : 'ok'); return true; }
    case 'rectificar': { const k = `rec-${b.dataset.pago}`; await panel('rectificar_pago', { id: b.dataset.pago, motivo: valor(k) }); limpiaBorr(k); abierto = null; toast('Pago rectificado'); return true; }
    case 'cerrar-caja': await panel('cierre_caja', { notas: valor('caja-notas') }); limpiaBorr('caja-notas'); toast('Caja cerrada'); return true;
    case 'conc-analizar': conc = await panel('conciliar', { texto: $('b-conc')?.value || '' }); return true;
    case 'conc-aplicar': {
      const marcados = [...$('cont').querySelectorAll('input[data-mov]:checked')].map((i) => conc.movimientos[Number(i.dataset.mov)]).map((m) => ({ pago: m.pago, huella: m.huella }));
      const r = await panel('conciliar_aplicar', { movimientos: marcados }); toast(`${r.confirmados.length} pagos confirmados`); conc = await panel('conciliar', { texto: $('b-conc')?.value || '' }); return true;
    }
    case 'puesta': await panel('puesta_marcar', { clave: b.dataset.k, hecho: b.checked }); return true;
    case 'pausa': if (b.dataset.v === '1' && !confirm('Con el bot en pausa, recepción tendrá que contestar todas las conversaciones. ¿Pausar el bot?')) return 'sin-refresco'; await panel('pausar_bot', { pausado: b.dataset.v === '1' }); toast(b.dataset.v === '1' ? 'Bot en pausa' : 'Bot reactivado'); return true;
    case 'restaurar': { b.disabled = true; const r = await panel('probar_restauracion'); toast(r.correcto ? 'Restauración correcta: la copia coincide' : `La copia NO coincide: ${r.cotejo.filter((x) => !x.ok).map((x) => x.que).join(', ')}`, r.correcto ? 'ok' : 'mal'); return true; }
    case 'purga-ver': purga = await panel('purgar_chats', { dias: Number(valor('purga-dias')) || 365 }); return true;
    case 'purga-borrar': if (!confirm(`Se borrarán ${purga.mensajes} mensajes de chat. Las fichas, el Excel, los pagos y las operaciones no se tocan. ¿Borrar?`)) return 'sin-refresco'; purga = await panel('purgar_chats', { dias: purga.dias, ejecutar: true }); toast('Mensajes antiguos borrados'); purga = null; return true;
    default: return false;
  }
}

$('cont').addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.target.matches('[data-resp]')) e.target.parentElement.querySelector('button').click();
  if (e.key === 'Enter' && e.target.matches('input.campo')) e.target.closest('.form-linea')?.querySelector('.btn.p,.btn.peligro')?.click();
  if (e.key === 'Escape' && abierto) { abierto = null; huellaPanel = ''; pintarPanel(true); }
});
$('cont').oninput = (e) => {
  if (e.target.id === 'buscar') { busca = e.target.value; aplicarBusqueda(); }
  if (e.target.id === 'fichaQ') { fichaQ = e.target.value; huellaPanel = ''; pintarPanel(true); }
  if (e.target.id === 'opQ') { opQ = e.target.value; huellaPanel = ''; pintarPanel(true); }
};
$('cont').onclick = async (e) => {
  const b = e.target.closest('[data-a]'); if (!b) return;
  const a = b.dataset.a;
  try {
    const nueva = await accionNueva(a, b);
    if (nueva === 'sin-refresco') return;
    if (nueva) { huellaPanel = ''; huellaPest = ''; forzarProx = true; return refrescar(); }
    if (a === 'preparar') { resultado = null; previa = await api('/api/recordatorios'); }
    if (a === 'enviar') {
      const numeros = [...$('cont').querySelectorAll('input[data-n]:checked')].map((i) => Number(i.dataset.n));
      if (!numeros.length) return;
      b.disabled = true;
      resultado = await api('/api/recordatorios', { numeros });
      previa = await api('/api/recordatorios');
    }
    if (a === 'abrir') { versionTel++; tel = b.dataset.tel; localStorage.setItem('tel', tel); huellaChat = ''; }
    if (a === 'hecho') await api('/api/aviso/resolver', { id: b.dataset.id });
    if (a === 'revisado') await api('/api/sin-entender/revisado', { id: b.dataset.id });
    if (a === 'fcuota') { filtroCuota = b.dataset.f; huellaPanel = ''; pintarPanel(); return; }
    if (a === 'ir') { irA(b.dataset.p); return; }
    if (a === 'meses') { todosMeses = !todosMeses; huellaPanel = ''; pintarPanel(); return; }
    if (a === 'filtroop') { filtroOp = b.dataset.t || ''; huellaPanel = ''; pintarPanel(); return; }
  if (a === 'copiarsin') {
      const t = (datos.sinEntender || []).map((x) => `${x.veces}× ${x.texto}  [${(TIPO_SIN[x.tipo] || ['otro'])[0]}${x.paso ? ` · ${x.paso}` : ''}]`).join('\n');
      try { await navigator.clipboard.writeText(t); $('estadoCopia').textContent = 'Copiado'; } catch { const ta = $('copiaSin'); ta.value = t; ta.hidden = false; ta.select(); $('estadoCopia').textContent = 'Selecciona y copia'; }
      return;
    }
    if (a === 'pagado') { b.disabled = true; const r = await api(`/api/pago/${b.dataset.pago}`, { quien: soy() }); if (r.aviso) toast(r.aviso, 'aviso'); }
    if (a === 'devolver') await api('/api/staff/devolver', { tel: b.dataset.tel });
    if (a === 'responder') {
      const i = b.parentElement.querySelector('input'); const t = i.value.trim(); if (!t) return;
      i.value = ''; i.blur();
      await api('/api/staff/mensaje', { tel: b.dataset.tel, texto: t });
    }
  } catch (x) { toast(x.message, 'mal'); }
  huellaPanel = ''; forzarProx = true; refrescar();
};

$('reiniciar').onclick = async () => {
  if (!confirm('Se borran las conversaciones y se vuelve a generar el Excel de demostración. ¿Continuar?')) return;
  try { await api('/api/reiniciar', {}); } catch (x) { toast(x.message, 'mal'); return; }
  previa = resultado = null; tel = ''; localStorage.removeItem('tel'); huellaChat = huellaPanel = huellaContactos = ''; refrescar();
};

refrescar();
setInterval(refrescar, 1200);
