// generado por fuente/generar.mjs a partir de public/index.html del bot: no editar aquí
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = (s) => esc(s).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>').replace(/\*([^*\n]+)\*/g, '<b>$1</b>').replace(/\n/g, '<br>');
const hora = (ts) => new Date(ts).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
const euro = (n) => `${Number(n).toFixed(Number.isInteger(Number(n)) ? 0 : 2).replace('.', ',')} €`;
const iniciales = (n) => n.split(' ').slice(0, 2).map((p) => p[0]).join('').toUpperCase();
const telBonito = (t) => `+${t.slice(0, 2)} ${t.slice(2, 5)} ${t.slice(5, 8)} ${t.slice(8)}`;
const cuandoCorto = (ts) => { const d = new Date(ts); return d.toDateString() === new Date().toDateString() ? hora(ts) : d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }).replace('.', ''); };
const mayus = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const fechaBonita = (iso) => { const [y, m, d] = iso.split('-').map(Number); return mayus(new Date(y, m - 1, d).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'numeric' })); };
const isoDe = (ts) => { const d = new Date(ts); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

let tel = localStorage.getItem('tel') || '';
let soloVer = false; let pestana = 'hoy'; let datos = null;
let huellaChat = '', huellaContactos = '', huellaPanel = '', huellaEstado = '';
let previa = null, resultado = null, busca = '', filtroAl = 'todos', diaAgenda = '', filtroOp = '';

async function api(ruta, cuerpo) {
  const r = await fetch(ruta, cuerpo === undefined ? {} : { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Quien': encodeURIComponent(soy()) }, body: JSON.stringify(cuerpo) });
  const d = await r.json();
  if (!r.ok) throw new Error(d.error || 'Error');
  return d;
}
let versionTel = 0;
async function refrescar() {
  const v = versionTel; let nuevos;
  try { nuevos = await api(`/api/estado?tel=${encodeURIComponent(tel)}`); } catch { return; }
  if (v !== versionTel) return;
  datos = nuevos;
  if (!tel || !datos.contactos.some((c) => c.tel === tel)) { tel = datos.contactos[0]?.tel || ''; if (tel) return refrescar(); }
  if (!diaAgenda || diaAgenda < datos.hoy) diaAgenda = (datos.dias || []).find((x) => (x.horas || x.tramos || []).length && !x.cerrado)?.fecha || datos.hoy; // el primer día que abre
  pintarEstado(); pintarContactos(); pintarChat(); pintarPestanas(); pintarPanel();
}

function pintarEstado() {
  const ap = datos.apertura || {};
  const h = JSON.stringify([ap, datos.whatsappReal, datos.nombre]);
  if (h === huellaEstado) return; huellaEstado = h;
  $('nombreNegocio').textContent = datos.nombre; $('nombreChat').textContent = datos.nombre; document.title = `${datos.nombre} · panel del restaurante`;
  $('estado').innerHTML = `<span class="est ${ap.abierto ? 'ok' : 'off'}"><i></i><b>${ap.abierto ? 'Abierto' : 'Cerrado'}</b></span>
    <span class="est ${datos.whatsappReal ? 'ok' : ''}"><i></i>${datos.whatsappReal ? '<b>WhatsApp conectado</b>' : 'Solo simulador'}</span>`;
}

function pintarContactos() {
  const h = JSON.stringify([datos.contactos, tel]);
  if (h === huellaContactos) return; huellaContactos = h;
  const fila = (c) => `<button class="contacto ${c.tel === tel ? 'sel' : ''}" data-tel="${esc(c.tel)}">
      <div class="avatar">${esc(c.cliente || c.canal === 'whatsapp' ? iniciales(c.nombre) || '?' : '?')}</div>
      <div class="txt"><div class="fila1"><div class="n">${esc(c.nombre)}</div>${c.ts ? `<span class="cuando">${esc(cuandoCorto(c.ts))}</span>` : ''}</div><div class="e">${esc(c.ultimo || c.etiqueta || telBonito(c.tel))}</div></div>
      ${c.derivado ? '<span class="punto" title="Atendido por la oficina"></span>' : ''}</button>`;
  const reales = datos.contactos.filter((c) => c.canal === 'whatsapp');
  const prueba = datos.contactos.filter((c) => c.canal !== 'whatsapp');
  $('contactos').innerHTML = `<div class="grupo">Pruebas en el simulador</div>${prueba.map(fila).join('')}` + (reales.length ? `<div class="grupo">WhatsApp real · ${reales.length}</div>${reales.map(fila).join('')}` : '');
  const yo = datos.contactos.find((c) => c.tel === tel);
  soloVer = yo?.canal === 'whatsapp';
  $('quien').textContent = yo ? (soloVer ? `WhatsApp real · ${telBonito(yo.tel)} · solo lectura` : `Escribes como ${yo.nombre} · ${telBonito(yo.tel)}`) : '';
  $('form').hidden = soloVer; $('lectura').hidden = !soloVer; $('pausa').hidden = !yo?.derivado;
}
$('contactos').onclick = (e) => { const b = e.target.closest('[data-tel]'); if (!b) return; versionTel++; tel = b.dataset.tel; localStorage.setItem('tel', tel); huellaChat = ''; refrescar(); };
$('nuevo').onclick = async () => { const r = await api('/api/contacto', {}); versionTel++; tel = r.tel; localStorage.setItem('tel', tel); huellaChat = ''; refrescar(); };

const SUGERENCIAS = ['Hola', '¿Qué hay de menú del día?', 'Mesa para 4 el viernes a las 21:00', 'Quiero reservar', '¿Tenéis opciones sin gluten?', '¿Hacéis pedidos a domicilio?', 'Mis reservas', '¿Abrís el lunes?'];
function burbuja(m) {
  const msg = m.msg; const mio = m.dir === 'in';
  const etiqueta = m.autor === 'staff' ? '<div class="tag">Oficina</div>' : '';
  let extra = '';
  if (msg.type === 'buttons') extra = (msg.buttons || []).map((b) => `<button class="acc" data-id="${esc(b.id)}" data-titulo="${esc(b.title)}" ${soloVer ? 'disabled' : ''}>${esc(b.title)}</button>`).join('');
  else if (msg.type === 'list') extra = `<button class="acc" data-lista="${esc(m.id)}" ${soloVer ? 'disabled' : ''}>☰ ${esc(msg.button)}</button>`;
  const fallo = m.fallo ? `<div class="fallo">⚠ No entregado: ${esc(m.fallo)}<button class="btn" data-reintentar="${esc(m.id)}">Reintentar</button></div>` : '';
  return `<div class="m ${mio ? 'in' : 'out'}"><div class="b">${etiqueta}${fmt(msg.text)}<div class="h">${hora(m.ts)}</div>${fallo}</div>${extra}</div>`;
}
function pintarChat() {
  const h = `${tel}:${datos.chat.length}:${soloVer}:${datos.chat.filter((x) => x.fallo).length}`;
  if (h === huellaChat) return; huellaChat = h;
  const chat = $('chat');
  chat.innerHTML = datos.chat.length ? datos.chat.map(burbuja).join('') : (soloVer ? '<div class="vacio">Todavía no hay mensajes.</div>' : `<div class="vacio">Escribe algo o prueba una de estas frases:<div class="sugerencias">${SUGERENCIAS.map((s) => `<button class="sug">${esc(s)}</button>`).join('')}</div></div>`);
  chat.scrollTop = chat.scrollHeight;
}
async function enviar(cuerpo) { if (!tel || soloVer) return; try { await api('/api/mensaje', { tel, ...cuerpo }); } catch (e) { console.error(e); } refrescar(); }
$('form').onsubmit = (e) => { e.preventDefault(); const t = $('texto').value.trim(); if (!t) return; $('texto').value = ''; enviar({ texto: t }); };
$('chat').onclick = async (e) => {
  const re = e.target.closest('[data-reintentar]');
  if (re) { re.disabled = true; try { await api('/api/kit', { accion: 'reintentar_mensaje', tel, id: re.dataset.reintentar }); toast('Mensaje entregado'); } catch (x) { toast(x.message, 'mal'); } huellaChat = ''; return refrescar(); }
  if (soloVer) return;
  const sug = e.target.closest('.sug'); if (sug) return enviar({ texto: sug.textContent });
  const lista = e.target.closest('[data-lista]'); if (lista) return abrirLista(lista.dataset.lista);
  const b = e.target.closest('[data-id]'); if (b) enviar({ id: b.dataset.id, titulo: b.dataset.titulo });
};
function abrirLista(idMsg) {
  const m = datos.chat.find((x) => x.id === idMsg); if (!m) return;
  const filas = m.msg.sections.flatMap((s) => s.rows);
  const f = document.createElement('div'); f.className = 'hoja-fondo';
  f.innerHTML = `<div class="hoja" role="dialog" aria-label="${esc(m.msg.button)}"><h3>${esc(m.msg.sections[0].title)}</h3>${filas.map((r) => `<button class="fila" data-id="${esc(r.id)}" data-titulo="${esc(r.title)}"><div class="t1">${esc(r.title)}</div><div class="t2">${esc(r.description || '')}</div></button>`).join('')}</div>`;
  f.onclick = (e) => { const b = e.target.closest('[data-id]'); if (b) enviar({ id: b.dataset.id, titulo: b.dataset.titulo }); if (b || e.target === f) f.remove(); };
  document.querySelector('.tel').appendChild(f); f.querySelector('.fila')?.focus();
}

// ---------------- Panel ----------------
let pestPintada = '';

// ===================================================================================================
// Plantilla nueva (de Hecsport): «Soy», avisos breves, solo panel, secciones agrupadas, cola de trabajo,
// bandeja asignable, respuestas aprendidas, pausa del bot y reintento de mensajes.
// ===================================================================================================
/** Quién está en el panel. Se recuerda en este navegador y va con cada orden (cabecera X-Quien). */
const soy = () => $('soy').value.trim() || '';
$('soy').value = localStorage.getItem('soy') || '';
$('soy').onchange = () => localStorage.setItem('soy', $('soy').value.trim());
function toast(texto, tipo = 'ok') {
  const t = document.createElement('div'); t.className = `toast ${tipo}`; t.textContent = texto;
  $('toast').appendChild(t); setTimeout(() => t.remove(), tipo === 'mal' ? 7000 : 3500);
}
if (localStorage.getItem('soloPanel') === '1') document.body.classList.add('solo-panel');
const textoSolo = () => { $('vistaPanel').textContent = document.body.classList.contains('solo-panel') ? 'Ver simulador' : 'Solo panel'; };
$('vistaPanel').onclick = () => { localStorage.setItem('soloPanel', document.body.classList.toggle('solo-panel') ? '1' : '0'); textoSolo(); };
textoSolo();

const GRUPOS = [["hoy","Hoy",[["hoy","Hoy"]]],["sala","Sala",[["reservas","Reservas"],["mesas","Mesas"]]],["atencion","Atención",[["avisos","Avisos"],["sinentender","No entendidos"],["recordatorios","Recordatorios"]]],["cocina","Carta y novedades",[["novedades","Novedades"],["carta","Carta"]]],["registro","Registro",[["operaciones","Operaciones"]]],["estadisticas","Estadísticas",[["estadisticas","Estadísticas"]]]];
const grupoDe = (p) => (GRUPOS.find((g) => g[2].some(([id]) => id === p)) || GRUPOS[0])[0];
const ultimaDe = {};
function cuentaDe(id) {
  if (id === 'avisos') return datos.avisos.filter((a) => !a.resuelto).length;
  if (id === 'sinentender') return -(datos.sinEntender || []).length; // en gris
  return 0;
}
let huellaPest = '';
function pintarPestanas() {
  const grupo = grupoDe(pestana);
  const h = JSON.stringify([pestana, datos.avisos.filter((a) => !a.resuelto).length, (datos.sinEntender || []).length]);
  if (h === huellaPest) return; huellaPest = h;
  const cifra = (v) => (v > 0 ? `<span class="cuenta">${v}</span>` : v < 0 ? `<span class="cuenta gris">${-v}</span>` : '');
  $('pestanas').innerHTML = `<div class="grupos" role="tablist" aria-label="Secciones">${GRUPOS.map(([id, nom, subs]) => `<button class="gr-b ${id === grupo ? 'sel' : ''}" role="tab" aria-selected="${id === grupo}" data-g="${id}">${nom}${cifra(subs.reduce((n, [s]) => n + Math.max(0, cuentaDe(s)), 0))}</button>`).join('')}</div>
    <div class="subs">${GRUPOS.flatMap(([gid, , subs]) => subs.map(([id, nom]) => `<button class="pest ${id === pestana ? 'sel' : ''}" data-p="${id}" ${gid !== grupo || subs.length < 2 ? 'hidden' : ''}>${nom}${cifra(cuentaDe(id))}</button>`)).join('')}</div>`;
}
function irA(p) { pestana = p; ultimaDe[grupoDe(p)] = p; localStorage.setItem('pestana', p); huellaPanel = ''; huellaPest = ''; pintarPestanas(); pintarPanel(); $('cont').scrollTop = 0; }
$('pestanas').onclick = (e) => {
  const b = e.target.closest('[data-p],[data-g]'); if (!b) return;
  if (b.dataset.g) { const g = GRUPOS.find((x) => x[0] === b.dataset.g); irA(ultimaDe[g[0]] || g[2][0][0]); } else irA(b.dataset.p);
};
{ const guardada = localStorage.getItem('pestana'); if (guardada && GRUPOS.some((g) => g[2].some(([id]) => id === guardada))) pestana = guardada; }

const haceKit = (ts) => { const m = Math.round((Date.now() - ts) / 60000); return m < 1 ? 'ahora' : m < 60 ? `hace ${m} min` : m < 1440 ? `hace ${Math.round(m / 60)} h` : `hace ${Math.round(m / 1440)} d`; };
/** «Hoy» como cola de trabajo: lo que hay que hacer, de más a menos urgente. */
function colaTrabajo() {
  const t = [];
  if (datos.botPausado) t.push({ u: 0, tipo: 'Bot en pausa', txt: `Todas las conversaciones pasan a una persona desde ${haceKit(datos.botPausado.ts)}.`, acc: '<button class="btn mini p" data-a="kit-pausa" data-v="0">Reactivar el bot</button>' });
  for (const a of datos.avisos.filter((x) => !x.resuelto)) {
    const u = a.tipo === 'humano' || a.tipo === 'envio' ? 1 : 2;
    t.push({ u, ts: a.ts, tipo: (TIPO_AV[a.tipo] || ['Aviso'])[0], txt: esc(a.texto.length > 220 ? `${a.texto.slice(0, 220)}…` : a.texto), quien: a.responsable,
      acc: `${a.responsable ? '' : `<button class="btn mini p" data-a="kit-asumir" data-id="${esc(a.id)}">Lo atiendo yo</button>`}${a.tel ? `<button class="btn mini" data-a="abrir" data-tel="${esc(a.tel)}">Ver chat</button>` : ''}<button class="btn mini" data-a="kit-ir" data-p="avisos">Ir a avisos</button>` });
  }
  // tareas del mismo tipo: si son muchas, una sola con los primeros nombres (lo urgente no queda enterrado)
  const propias = colaPropia(); const porTipo = {};
  for (const x of propias) (porTipo[x.tipo] ||= []).push(x);
  for (const [tipo, l] of Object.entries(porTipo)) {
    if (l.length <= 2) { t.push(...l); continue; }
    const nombres = l.slice(0, 3).map((x) => (x.txt.match(/<b>([^<]+)<\/b>/) || [])[1]).filter(Boolean);
    t.push({ u: l[0].u, ts: l[0].ts, tipo: `${tipo} (${l.length})`, txt: `${nombres.map((n) => `<b>${n}</b>`).join(', ')} y ${l.length - nombres.length} más están sin marcar.`, acc: `<button class="btn mini p" data-a="kit-ir" data-p="${IR_PROPIAS[0]}">${IR_PROPIAS[1]}</button>` });
  }
  const sin = (datos.sinEntender || []).length;
  if (sin) t.push({ u: 4, tipo: 'Preguntas sin respuesta', txt: `El bot no supo contestar ${sin} ${sin === 1 ? 'pregunta' : 'preguntas'}. Enséñale la respuesta y la próxima vez contestará solo.`, acc: '<button class="btn mini" data-a="kit-ir" data-p="sinentender">Revisar</button>' });
  t.sort((a, b) => a.u - b.u || (a.ts || 0) - (b.ts || 0));
  const URG = ['urg', 'urg', 'alta', 'media', 'baja'];
  return `<div class="cola"><div class="cola-cab"><b>Para hacer ahora</b><span>${t.length ? `${t.length} ${t.length === 1 ? 'tarea' : 'tareas'}, de más a menos urgente` : 'al día'}</span></div>
    ${t.length ? t.slice(0, 10).map((x) => `<div class="tarea ${URG[x.u] || 'baja'}"><div class="tt"><span class="tipo">${esc(x.tipo)}</span>${x.ts ? `<span class="sec">${haceKit(x.ts)}</span>` : ''}${x.quien ? `<span class="quien">Lo atiende ${esc(x.quien)}</span>` : ''}</div><div class="tx">${x.txt}</div>${x.acc ? `<div class="acciones">${x.acc}</div>` : ''}</div>`).join('') + (t.length > 10 ? `<div class="tarea"><div class="tx">Y ${t.length - 10} más.</div></div>` : '')
      : '<div class="cola-vacia">Nada pendiente. Cuando alguien pida hablar con vosotros o haya algo que revisar, aparecerá aquí.</div>'}</div>`;
}
/** Ajustes al final de «Hoy»: pausar el bot. */
function ajustesKit() {
  return `<div class="caja ajuste"><p><b>Pausar el bot</b> · si algo falla, en pausa todas las conversaciones pasan a una persona por el mismo chat. No se pierde nada.</p>${datos.botPausado ? '<button class="btn p" data-a="kit-pausa" data-v="0">Reactivar el bot</button>' : '<button class="btn r" data-a="kit-pausa" data-v="1">Poner el bot en pausa</button>'}</div>`;
}

// ---- respuestas aprendidas (en «No entendidos»)
let ensenar = null;
const borradoresKit = {};
function formEnsenar() {
  if (!ensenar) return '';
  return `<div class="caja form"><h4>Enseñar una respuesta al bot</h4>
    <label>Preguntas de ejemplo <span class="sec">(una por línea; cuantas más formas distintas, mejor)</span><textarea class="campo" id="ens-ej" rows="3">${esc(borradoresKit.ej ?? ensenar.ej)}</textarea></label>
    <label>Respuesta que dará el bot<textarea class="campo" id="ens-tx" rows="3" placeholder="Tal y como la leerá el cliente">${esc(borradoresKit.tx ?? '')}</textarea></label>
    <label>Probar con otras frases <span class="sec">(opcional)</span><textarea class="campo" id="ens-pr" rows="2">${esc(borradoresKit.pr ?? '')}</textarea></label>
    ${ensenar.resultados ? ensenar.resultados.map((r) => `<div class="lin"><span class="pill ${r.encaja ? 'bien' : 'av'}">${r.encaja ? 'Usaría esta respuesta' : 'No la usaría'}</span> «${esc(r.frase)}»</div>`).join('') : ''}
    <div class="acciones"><button class="btn mini" data-a="kit-probar">Probar</button><button class="btn mini p" data-a="kit-publicar">Publicar respuesta</button><button class="btn mini" data-a="kit-descartar">Descartar</button></div></div>`;
}
function listaAprendidas() {
  const l = datos.aprendidas || [];
  return `<div class="titulo">Respuestas que ya ha aprendido (${l.length})</div>${l.length ? l.map((a) => `<div class="caja"><b>${a.ejemplos.map((e) => `«${esc(e)}»`).join(' · ')}</b><p style="margin:6px 0">${fmt(a.texto)}</p><div class="sec">Añadida ${haceKit(a.ts)}${a.quien && a.quien !== 'panel' ? ` por ${esc(a.quien)}` : ''} · usada ${a.usos || 0} ${a.usos === 1 ? 'vez' : 'veces'}</div><div class="acciones"><button class="btn mini r" data-a="kit-olvidar" data-id="${esc(a.id)}">Retirar</button></div></div>`).join('') : '<div class="sin">Todavía ninguna. Con «Enseñar respuesta» en una pregunta de arriba, el bot aprende a contestarla.</div>'}`;
}
const guardarBorradoresKit = () => { for (const [k, id] of [['ej', 'ens-ej'], ['tx', 'ens-tx'], ['pr', 'ens-pr']]) if ($(id)) borradoresKit[k] = $(id).value; };

/** Acciones de la plantilla. Devuelve true si la ha atendido. */
async function accionKit(a, b) {
  const kit = (accion, d = {}) => api('/api/kit', { accion, ...d });
  switch (a) {
    case 'kit-ir': irA(b.dataset.p); return 'sin-refresco';
    case 'kit-asumir': await kit('asumir', { id: b.dataset.id }); toast('Aviso asignado a ti'); return true;
    case 'kit-forzar': await kit('forzar', { id: b.dataset.id }); toast('Te lo quedas tú'); return true;
    case 'kit-soltar': await kit('soltar', { id: b.dataset.id }); return true;
    case 'kit-ensenar': { const x = datos.sinEntender.find((s) => s.id === b.dataset.id); ensenar = { ids: x ? [x.id] : [], ej: x ? x.texto : '' }; for (const k in borradoresKit) delete borradoresKit[k]; return true; }
    case 'kit-descartar': ensenar = null; for (const k in borradoresKit) delete borradoresKit[k]; return true;
    case 'kit-probar': guardarBorradoresKit(); { const r = await kit('probar_aprendida', { ejemplos: $('ens-ej').value.split('\n'), pruebas: $('ens-pr').value.split('\n') }); ensenar.resultados = r.resultados; } return true;
    case 'kit-publicar': guardarBorradoresKit(); await kit('aprender', { texto: $('ens-tx').value, ejemplos: $('ens-ej').value.split('\n'), ids: ensenar?.ids || [] }); ensenar = null; for (const k in borradoresKit) delete borradoresKit[k]; toast('Respuesta publicada: el bot ya la usa'); return true;
    case 'kit-olvidar': await kit('aprendida_borrar', { id: b.dataset.id }); toast('Respuesta retirada'); return true;
    case 'kit-pausa': if (b.dataset.v === '1' && !confirm('Con el bot en pausa, una persona tendrá que contestar todas las conversaciones. ¿Pausar el bot?')) return 'sin-refresco'; await kit('pausar_bot', { pausado: b.dataset.v === '1' }); toast(b.dataset.v === '1' ? 'Bot en pausa' : 'Bot reactivado'); return true;
    default: return false;
  }
}

const IR_PROPIAS = ["reservas","Marcar en Reservas"];
function colaPropia() {
  const ahoraHm = new Date().toTimeString().slice(0, 5);
  const mas15 = (h) => { const [a, b] = h.split(':').map(Number); const m = a * 60 + b + 15; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
  return datos.reservas.filter((r) => r.fecha === datos.hoy && r.estado === 'confirmada' && mas15(r.hora) <= ahoraHm).map((r) => ({ u: 3, tipo: '¿Han llegado?', txt: `<b>${esc(r.nombre)}</b> · ${r.personas} pers. · mesa ${esc(r.mesa)} · reservaron a las ${esc(r.hora)}`, acc: `<button class="btn mini v" data-a="llego" data-id="${esc(r.id)}">Han llegado</button><button class="btn mini r" data-a="no_vino" data-id="${esc(r.id)}">No vinieron</button>` }));
}

function pintarPanel() {
  const base = { estadisticas: datos.estadisticas, hoy: [datos.reservas.filter((r) => r.fecha === datos.hoy), datos.avisos, datos.operaciones.slice(0, 6), datos.activos], reservas: [datos.reservas, diaAgenda, datos.esperasMesa], mesas: [datos.reservas, diaAgenda], novedades: [datos.menuDia, datos.anuncios, datos.cierres], carta: datos.carta, recordatorios: [previa, resultado], avisos: [datos.avisos, datos.derivados], sinentender: [datos.sinEntender, datos.aprendidas, ensenar], operaciones: [datos.operaciones, filtroOp] }[pestana];
  const h = pestana + JSON.stringify(base);
  if (h === huellaPanel) return;
  if (pestPintada === pestana && document.activeElement?.closest?.('.resp, .formex, textarea, .form')) return;
  pestPintada = pestana; // no molestar mientras alguien escribe
  huellaPanel = h;
  $('cont').innerHTML = { estadisticas: vistaEstadisticas, hoy: vistaHoy, reservas: vistaReservas, mesas: vistaMesas, novedades: vistaNovedades, carta: vistaCarta, recordatorios: vistaRecordatorios, avisos: vistaAvisos, sinentender: vistaSinEntender, operaciones: vistaOperaciones }[pestana]();
}

const ESTADO_R = { confirmada: ['Confirmada', 'az'], llego: ['Han llegado', 'bien'], no_vino: ['No vinieron', 'mal'], cancelada: ['Cancelada', ''] };
const servicioNombre = (id) => datos.servicios[id]?.nombre || id;
function filaReserva(r, marca = {}) {
  const [n, c] = ESTADO_R[r.estado] || [r.estado, ''];
  return `<tr class="mov${marca.siguiente ? ' siguiente' : ''}"><td class="num"><b>${esc(r.hora)}</b>${marca.siguiente ? '<span class="chip-sig">La siguiente</span>' : marca.tarde ? '<span class="chip-pas">¿Han venido?</span>' : ''}<div class="sec">${esc(servicioNombre(r.servicio))}</div></td><td><b>${esc(r.nombre)}</b> <span class="sec">· ${r.personas} pers.</span>${r.nota ? `<div class="sec">📝 ${esc(r.nota)}</div>` : ''}</td><td>Mesa ${esc(r.mesa)}</td><td><span class="pill ${c}">${n}</span></td>
    <td>${r.estado === 'confirmada' ? `<div class="acciones"><button class="btn mini v" data-a="llego" data-id="${esc(r.id)}">Han llegado</button><button class="btn mini r" data-a="no_vino" data-id="${esc(r.id)}">No vinieron</button><button class="btn mini" data-a="cancelar" data-id="${esc(r.id)}">Cancelar</button><button class="btn mini" data-a="abrir" data-tel="${esc(r.tel)}">Chat</button></div>` : `<button class="btn mini" data-a="abrir" data-tel="${esc(r.tel)}">Chat</button>`}</td></tr>`;
}

// ---- Estadísticas del restaurante: comensales, turnos, grupos, mesas que fallan, notas, clientes y WhatsApp
const MES_E = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const DIA_E = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
const fCorta = (iso) => `${Number(iso.slice(8, 10))}/${Number(iso.slice(5, 7))}${iso.slice(0, 4) !== String(new Date().getFullYear()) ? `/${iso.slice(2, 4)}` : ''}`;
function deltaE(v, antes) {
  if (!antes) return '';
  const pct = Math.round(((v - antes) / antes) * 100);
  if (!pct) return '<small class="igual">igual que los 30 días anteriores</small>';
  return `<small class="${pct > 0 ? 'sube' : 'baja'}">${pct > 0 ? '▲' : '▼'} ${Math.abs(pct)} % vs 30 días antes</small>`;
}
function barrasE(pares, { color = 'var(--azul)', alto = 160, W = 420, etiqueta = (k) => k } = {}) {
  const H = alto, ab = 22, ar = 16, n = pares.length || 1, paso = (W - 10) / n, max = Math.max(1, ...pares.map((p) => p[1]));
  return `<svg class="graf" viewBox="0 0 ${W} ${H}" role="img">${pares.map(([k, v], i) => { const h = (v / max) * (H - ab - ar); const x = 5 + i * paso + paso * 0.18; const w = paso * 0.64;
    return `<rect x="${x}" y="${H - ab - h}" width="${w}" height="${Math.max(h, 1)}" rx="3" fill="${color}"><title>${k}: ${v}</title></rect>${n <= 16 ? `<text class="val" x="${x + w / 2}" y="${H - ab - h - 4}" text-anchor="middle">${v}</text>` : ''}<text x="${x + w / 2}" y="${H - 6}" text-anchor="middle">${etiqueta(k, i)}</text>`; }).join('')}</svg>`;
}
function grafSemanasR(sem) {
  const W = 680, H = 200, ab = 22, ar = 22, n = sem.length, paso = (W - 16) / n, max = Math.max(1, ...sem.map((x) => x.comensales));
  let g = '';
  sem.forEach((x, i) => { const h = (x.comensales / max) * (H - ab - ar); const X = 8 + i * paso + paso * 0.18; const w = paso * 0.64;
    g += `<rect x="${X}" y="${H - ab - h}" width="${w}" height="${Math.max(h, 1)}" rx="3" fill="var(--azul)" opacity="${i === n - 1 ? 0.5 : 0.85}"/>`;
    if (x.noVino) g += `<circle cx="${X + w / 2}" cy="${H - ab - h - 8}" r="${3 + Math.min(4, x.noVino)}" fill="var(--rojo)"/>`;
    if (i % 2 === 0 || i === n - 1) g += `<text x="${X + w / 2}" y="${H - 6}" text-anchor="middle">${fCorta(x.semana)}</text>`; });
  sem.forEach((x, i) => { g += `<rect class="hit" x="${8 + i * paso}" y="${ar - 14}" width="${paso}" height="${H - ab - ar + 14}" fill="transparent"><title>Semana del ${fCorta(x.semana)}${i === n - 1 ? ' (en curso)' : ''}
${x.comensales} comensales en ${x.reservas} mesas
${x.noVino ? `${x.noVino} ${x.noVino === 1 ? 'mesa no vino' : 'mesas no vinieron'}` : 'Todas las mesas vinieron'}</title></rect>`; });
  return `<svg class="graf" viewBox="0 0 ${W} ${H}" role="img" aria-label="Comensales por semana">${g}</svg>`;
}
function calorWa(calor) {
  const max = Math.max(1, ...calor.flat());
  let h = `<div class="calor-g" style="grid-template-columns:34px repeat(24,1fr)"><span></span>${Array.from({ length: 24 }, (_, i) => `<span style="text-align:center">${i % 3 === 0 ? i : ''}</span>`).join('')}`;
  for (const d of [1, 2, 3, 4, 5, 6, 0]) h += `<span>${DIA_E[d]}</span>` + calor[d].map((v, hh) => `<div class="c" style="height:14px;${v ? `background:color-mix(in srgb,var(--azul) ${Math.round(15 + (v / max) * 85)}%,#fff)` : ''}" title="${DIA_E[d]} ${hh}:00 · ${v} mensajes"></div>`).join('');
  return `${h}</div>`;
}
// mini tendencia de las últimas semanas/meses cerrados para las cifras
function mini(vals, color, fmt = (x) => x, unidad = 'semanas') {
  if (!vals || vals.length < 3) return '';
  const W = 84, H = 26, max = Math.max(...vals), min = Math.min(...vals), r = max - min || 1;
  const pts = vals.map((v, i) => [(i / (vals.length - 1)) * (W - 4) + 2, H - 3 - ((v - min) / r) * (H - 6)]);
  const u = pts.at(-1);
  return `<svg class="graf mini" viewBox="0 0 ${W} ${H}"><title>Últimos ${vals.length} semanas: de ${fmt(vals[0])} a ${fmt(vals.at(-1))} (máximo ${fmt(max)})</title><polyline points="${pts.map((q) => q.map((n) => n.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${color}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${u[0]}" cy="${u[1]}" r="2.6" fill="${color}"/></svg>`;
}
function vistaEstadisticas() {
  const e = datos.estadisticas; if (!e) return '<div class="sin">Aún no hay datos.</div>';
  const k = e.kpi;
  const maxN = Math.max(1, ...e.notas.map((x) => x[1])); const maxM = Math.max(1, ...e.mesas.map((x) => x[1]));
  return `<p class="sec" style="margin:0 0 12px">Cifras de las reservas (las que llegaron, no vinieron o se cancelaron), las mesas y WhatsApp. El local tiene <b>${e.plazas} plazas</b>.</p>
  <div class="cifras est-cifras">
    <div class="cifra">${mini(e.semanas.slice(0, -1).map((x) => x.comensales), 'var(--azul)', (x) => `${x} comensales`)}<b>${k.comensales30}${deltaE(k.comensales30, k.comensales60)}</b><span>Comensales en 30 días (${k.reservas30} mesas, ${k.mediaGrupo} por mesa)</span></div>
    <div class="cifra ${k.noVinoPct > 6 ? 'ro' : 'am'}"><b>${k.noVinoPct} %<small class="igual">${k.noVino30} mesas · ${k.plazasPerdidas} plazas vacías</small></b><span>No se presentaron</span></div>
    <div class="cifra ${k.ultimaHora > 3 ? 'ro' : 'am'}"><b>${k.ultimaHora}<small class="igual">de ${k.cancelaciones30} cancelaciones</small></b><span>Cancelan con menos de 6 h</span></div>
    <div class="cifra ve"><b>${k.esperas30}<small class="igual">${k.personasEspera} personas</small></b><span>En lista de espera (30 días): demanda que no cupo</span></div>
    <div class="cifra ve"><b>${k.repiten}<small class="igual">de ${k.clientes} clientes</small></b><span>Han vuelto más de una vez</span></div>
  </div>
  <div class="est-b"><h3>Comensales por semana <span class="sec">16 semanas · los puntos rojos, mesas que no vinieron</span></h3>${grafSemanasR(e.semanas)}</div>
  <p class="titulo-e">Cuándo se llena</p>
  <div class="est-g">
    ${e.turnos.map((t) => `<div class="est-b"><h3>${esc(t.nombre)}: comensales de media <span class="sec">90 días</span></h3>${t.dias.map((d) => `<div class="fb"><span>${DIA_E[d.dia]} <span class="sec">· ${d.media} comensales</span></span><b>${d.pct}%</b><div class="bo ${d.pct > 85 ? 'ro' : d.pct > 60 ? 'am' : ''}"><span style="width:${d.pct}%"></span></div></div>`).join('')}<p class="sec" style="margin:6px 0 0">% de las ${e.plazas} plazas. Los días flojos son buenos para un menú especial o una oferta por WhatsApp.</p></div>`).join('')}
    <div class="est-b"><h3>Próximos 7 días <span class="sec">comensales ya reservados</span></h3>${e.proximos.map((d) => `<div class="fb"><span>${DIA_E[new Date(`${d.fecha}T12:00:00`).getDay()]} ${fCorta(d.fecha)} <span class="sec">${d.abierto ? d.porTurno.map(([t, n]) => `· ${t} ${n}`).join(' ') : '· cerrado'}</span></span><b>${d.porTurno.reduce((t, x) => t + x[1], 0)}</b><div class="bo"><span style="width:${Math.min(100, (d.porTurno.reduce((t, x) => t + x[1], 0) / (e.plazas * Math.max(1, d.porTurno.length))) * 100)}%"></span></div></div>`).join('')}</div>
    <div class="est-b"><h3>Horas más pedidas <span class="sec">90 días</span></h3>${barrasE(e.porHora, { color: 'var(--amarillo)' })}</div>
  </div>
  <p class="titulo-e">Las mesas</p>
  <div class="est-g">
    <div class="est-b"><h3>Tamaño de los grupos <span class="sec">90 días</span></h3>${barrasE(e.grupos.map(([g, n]) => [`${g} pers.`, n]))}<p class="sec" style="margin:6px 0 0">Si llegan muchos grupos grandes, conviene poder juntar mesas.</p></div>
    <div class="est-b"><h3>Mesas más usadas <span class="sec">30 días</span></h3>${e.mesas.map(([m, n]) => `<div class="fb"><span>${esc(m)}</span><b>${n}</b><div class="bo"><span style="width:${(n / maxM) * 100}%"></span></div></div>`).join('') || '<p class="sec">Sin datos.</p>'}</div>
    <div class="est-b"><h3>Lo que piden en las notas <span class="sec">90 días</span></h3>${e.notas.map(([n, c]) => `<div class="fb"><span>${esc(n)}</span><b>${c}</b><div class="bo am"><span style="width:${(c / maxN) * 100}%"></span></div></div>`).join('')}<p class="sec" style="margin:6px 0 0">Las alergias llegan a cocina con la reserva; las celebraciones son buena ocasión para un detalle.</p></div>
  </div>
  <p class="titulo-e">Clientes y WhatsApp</p>
  <div class="est-g">
    <div class="est-b"><h3>Clientes distintos por mes <span class="sec">${e.meses.at(-2) ? `${e.meses.at(-2).nuevos} nuevos el mes pasado` : ''}</span></h3>
      ${barrasE(e.meses.map((m) => [MES_E[Number(m.mes.slice(5)) - 1], m.nuevos + m.repiten]))}</div>
    <div class="est-b"><h3>Los más fieles</h3><div class="lista-e">${e.fieles.map((c) => `<div><b>${esc(c.nombre)}</b><span>${c.veces} veces · última ${fCorta(c.ultima)}</span></div>`).join('') || '<p class="sec">Aún nadie ha repetido 3 veces.</p>'}</div></div>
    <div class="est-b"><h3>Cuándo escribe la gente <span class="sec">${e.whatsapp.mensajes} mensajes de ${e.whatsapp.personas} personas</span></h3>${calorWa(e.whatsapp.calor)}
      <p class="sec" style="margin:6px 0 0"><b>${e.whatsapp.mensajes ? Math.round((e.whatsapp.fuera / e.whatsapp.mensajes) * 100) : 0} %</b> llegan antes de las 12 o de madrugada, sin nadie para coger el teléfono: los atiende el bot.</p></div>
  </div>`;
}

function vistaHoy() {
  const hoy = datos.reservas.filter((r) => r.fecha === datos.hoy && r.estado !== 'cancelada');
  const avisos = datos.avisos.filter((a) => !a.resuelto);
  const comensales = hoy.reduce((n, r) => n + r.personas, 0);
  const plazas = datos.mesas.reduce((n, m) => n + m.plazas, 0);
  const activos = datos.anuncios.filter((a) => datos.activos.includes(a.id));
  return `${colaTrabajo()}<div class="cifras">
      <div class="cifra"><b>${hoy.length}</b><span>Reservas hoy</span></div>
      <div class="cifra ve"><b>${comensales}</b><span>Comensales hoy · ${plazas} plazas por turno</span></div>
      <div class="cifra ro"><b>${avisos.length}</b><span>Avisos sin atender</span></div>
      <div class="cifra am"><b>${datos.clientes.length}</b><span>Clientes · ${datos.noVinieron} no se presentaron</span></div></div>
    <div class="titulo">Reservas de hoy · ${esc(fechaBonita(datos.hoy))}</div>
    ${hoy.length ? `<table><thead><tr><th>Hora</th><th>Cliente</th><th>Mesa</th><th>Estado</th><th></th></tr></thead><tbody>${(() => { const ya = new Date().toTimeString().slice(0, 5); const hm15 = (h) => { const [a, b] = h.split(':').map(Number); const m = a * 60 + b + 15; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; }; const sig = hoy.filter((r) => r.estado === 'confirmada' && r.hora >= ya).sort((x, y) => x.hora.localeCompare(y.hora))[0]?.hora; return hoy.map((r) => filaReserva(r, { siguiente: r.estado === 'confirmada' && r.hora === sig, tarde: r.estado === 'confirmada' && hm15(r.hora) <= ya })).join(''); })()}</tbody></table>` : '<div class="sin">Hoy no hay reservas.</div>'}
    <div class="titulo">Novedades que ven los clientes</div>
    ${activos.length ? activos.map((a) => `<div class="caja">📢 ${esc(a.texto)}</div>`).join('') : '<div class="sin">Ninguna. Publícalas en «Novedades».</div>'}
    <div class="titulo">Últimos movimientos</div>
    <table><tbody>${datos.operaciones.slice(0, 6).map((o) => `<tr class="mov"><td class="num">${hora(o.ts)}</td><td><span class="pill ${(TIPO_OP[o.tipo] || ['', 'av'])[1]}">${esc((TIPO_OP[o.tipo] || [o.tipo])[0])}</span></td><td><b>${esc(o.nombre || 'Panel')}</b><div class="sec">${esc(o.detalle)}</div></td></tr>`).join('') || '<tr><td>Todavía no hay movimientos.</td></tr>'}</tbody></table>${ajustesKit()}`;
}
function selectorDias() {
  return `<div class="acciones">${datos.dias.filter((d) => d.horas.length || d.cerrado).slice(0, 9).map((d) => `<button class="btn mini ${d.fecha === diaAgenda ? 'p' : ''}" data-a="dia" data-d="${d.fecha}">${esc(fechaBonita(d.fecha))}${d.cerrado ? ' · cerrado' : ` (${datos.reservas.filter((r) => r.fecha === d.fecha && r.estado !== 'cancelada').length})`}</button>`).join('')}</div>`;
}
function esperasDelDia(f) {
  const l = (datos.esperasMesa || []).filter((x) => x.fecha === f);
  return l.length ? `<div class="caja"><b>Lista de espera de este día (${l.length})</b><div class="sec">Si se libera una mesa que les sirve, el bot les avisa solo.</div>${l.map((x) => `<div class="lin"><span style="flex:1">${esc(x.nombre || telBonito(x.tel))} · ${x.personas} pers.</span><button class="btn mini" data-a="abrir" data-tel="${esc(x.tel)}">Chat</button></div>`).join('')}</div>` : '';
}
function vistaReservas() {
  const del = datos.reservas.filter((r) => r.fecha === diaAgenda);
  const pers = del.filter((r) => r.estado !== 'cancelada').reduce((n, r) => n + r.personas, 0);
  return `<div class="caja"><p>Las reservas que hacen los clientes por WhatsApp. Al llegar, marca <b>Han llegado</b>; si no aparecen, <b>No vinieron</b>. Si cancelas desde aquí, el cliente recibe un mensaje.</p>${selectorDias()}</div>
    ${esperasDelDia(diaAgenda)}
    <div class="titulo">${esc(fechaBonita(diaAgenda))} · ${del.filter((r) => r.estado !== 'cancelada').length} reservas · ${pers} comensales</div>
    ${del.length ? `<table><thead><tr><th>Hora</th><th>Cliente</th><th>Mesa</th><th>Estado</th><th></th></tr></thead><tbody>${del.map(filaReserva).join('')}</tbody></table>` : '<div class="sin">Ese día no hay reservas.</div>'}`;
}
function vistaMesas() {
  const dia = datos.dias.find((d) => d.fecha === diaAgenda) || { horas: [] };
  const del = datos.reservas.filter((r) => r.fecha === diaAgenda && r.estado !== 'cancelada');
  const min = (h) => { const [a, b] = h.split(':').map(Number); return a * 60 + b; };
  const filas = datos.mesas.map((m) => `<tr><td class="mesa">Mesa ${esc(m.id)} <span>· ${m.plazas} · ${esc(m.zona)}</span></td>${dia.horas.map((h) => {
    const r = del.find((x) => x.mesa === m.id && x.hora === h);
    if (r) return `<td class="ini ${r.estado}" title="${esc(`${r.nombre} · ${r.personas} pers.${r.nota ? ` · ${r.nota}` : ''}`)}">${esc(r.nombre.split(' ')[0])} · ${r.personas}</td>`;
    const ocupa = del.some((x) => x.mesa === m.id && min(h) > min(x.hora) && min(h) - min(x.hora) < datos.duracion);
    return `<td class="${ocupa ? 'oc' : ''}">${ocupa ? '·' : ''}</td>`;
  }).join('')}</tr>`).join('');
  return `<div class="caja"><p>Ocupación de cada mesa. Una reserva ocupa su mesa ${datos.duracion} minutos; el bot solo ofrece horas con mesa libre y asigna la más pequeña en la que caben.</p>${selectorDias()}</div>
    ${dia.horas.length ? `<div style="overflow-x:auto"><table class="plano"><thead><tr><th></th>${dia.horas.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${filas}</tbody></table></div>` : '<div class="sin">Ese día el restaurante no abre.</div>'}`;
}
function vistaNovedades() {
  const hoy = datos.hoy;
  return `<div class="caja"><p><b>Menú del día</b> · lo que el bot contesta cuando preguntan «¿qué hay de menú?»</p>
      <textarea class="menu" id="menuDia" aria-label="Menú del día">${esc(datos.menuDia)}</textarea>
      <div class="acciones"><button class="btn p" data-a="menu">Guardar menú</button></div></div>
    <div class="caja"><p><b>Novedades y anuncios</b> · salen en el saludo del bot y cuando preguntan por novedades</p>
      <div class="formex"><input id="novTexto" style="flex:1;min-width:260px" placeholder="Ej.: Este sábado, jornadas de cocido madrileño" aria-label="Texto de la novedad"><label class="sec">hasta <input id="novHasta" type="date" min="${hoy}"></label><button class="btn p" data-a="anuncio">Publicar</button></div>
      ${datos.anuncios.map((a) => `<div class="nov"><span>📢</span><div class="tx">${esc(a.texto)}<div class="sec">${a.hasta ? `hasta el ${esc(fechaBonita(a.hasta))}` : 'sin fecha de fin'} · ${datos.activos.includes(a.id) ? '<span class="pill bien">Visible</span>' : '<span class="pill">Caducada</span>'}</div></div><button class="btn mini r" data-a="anuncio_borrar" data-id="${esc(a.id)}">Retirar</button></div>`).join('') || '<div class="sin">No hay novedades publicadas.</div>'}</div>
    <div class="caja"><p><b>Días cerrados</b> · el bot no ofrece reservas esos días y avisa a quien pregunte</p>
      <div class="formex"><input id="cierreFecha" type="date" min="${hoy}" aria-label="Día cerrado"><input id="cierreMotivo" placeholder="Motivo (opcional)" aria-label="Motivo"><button class="btn p" data-a="cierre">Cerrar ese día</button></div>
      ${datos.cierres.map((c) => `<div class="nov"><span>🚫</span><div class="tx"><b>${esc(fechaBonita(c.fecha))}</b>${c.motivo ? ` · ${esc(c.motivo)}` : ''}</div><button class="btn mini" data-a="cierre_borrar" data-id="${esc(c.id)}">Reabrir</button></div>`).join('') || '<div class="sin">Ningún día cerrado.</div>'}</div>`;
}
function vistaCarta() {
  return `<div class="caja"><p>La carta que enseña el bot (se cambia en <b>negocio.json</b>; el menú del día se cambia en «Novedades»).</p></div>
    ${datos.carta.map((sec) => `<div class="titulo">${esc(sec.seccion)}</div><table><tbody>${sec.platos.map(([n, p]) => `<tr><td>${esc(n)}</td><td class="num" style="text-align:right">${euro(p)}</td></tr>`).join('')}</tbody></table>`).join('')}`;
}
function vistaRecordatorios() {
  let h = `<div class="caja"><p>El bot prepara el recordatorio de las <b>reservas de mañana</b>, con botones para confirmar o cancelar. Así se liberan mesas de quien no va a venir. <b>No envía nada hasta que lo apruebas.</b></p><button class="btn p" data-a="preparar">Preparar recordatorios de mañana</button></div>`;
  if (resultado) h += `<div class="caja"><p><b>${resultado.enviados.length} ${resultado.enviados.length === 1 ? 'recordatorio enviado' : 'recordatorios enviados'}.</b></p>${resultado.omitidos.map((o) => `<div class="sec">No enviado: ${esc(o.motivo)}</div>`).join('')}</div>`;
  if (previa) {
    h += `<div class="caja"><p><b>${previa.lista.length} reservas mañana</b> (${esc(fechaBonita(previa.fecha))})</p>
      ${previa.lista.map((s) => `<label class="lin"><input type="checkbox" data-n="${esc(s.numero)}" ${s.enviado ? 'disabled' : 'checked'}><span style="flex:1"><b>${esc(s.hora)} · ${esc(s.nombre)}</b><br><span class="sec">${s.personas} personas · ${esc(telBonito(s.telefono))}</span></span>${s.enviado ? `<span class="pill bien">Enviado ${hora(s.enviado)}</span>` : ''}</label>`).join('') || '<div class="sin">Mañana no hay reservas.</div>'}
      ${previa.lista.some((s) => !s.enviado) ? `<div class="previa"><b>Mensaje que recibirán</b><br>🍽️ Hola, ${esc(previa.lista[0].nombre.split(' ')[0])}. Te recordamos tu reserva en ${esc(datos.nombre)} mañana, <b>a las ${esc(previa.lista[0].hora)}</b>, para ${previa.lista[0].personas}. ¿Seguís viniendo?<br><span class="sec">Botones: Sí, allí estaremos · Cancelar reserva</span></div><button class="btn p" data-a="enviar">Aprobar y enviar</button>` : ''}</div>`;
  }
  return h;
}
const TIPO_AV = { queja: ['Queja', 'mal'], humano: ['Quiere hablar con vosotros', 'av'], cancelacion: ['Cancelación de última hora', 'mal'], grupo: ['Grupo grande', 'az'], cierre: ['Día cerrado con reservas', 'mal'], envio: ['Mensaje no entregado', 'mal'], privacidad: ['Pide borrar sus datos', 'mal'] };
function cajaAviso(a) {
  const [nombre, clase] = TIPO_AV[a.tipo] || ['Aviso', 'av'];
  const enPausa = a.tipo === 'humano' && !a.resuelto && datos.derivados.some((d) => d.tel === a.tel);
  return `<div class="caja" style="${a.resuelto ? 'opacity:.55' : ''}"><div><span class="pill ${clase}">${nombre}</span> <span class="sec">${hora(a.ts)}</span>${a.responsable ? ` <span class="quien">Lo atiende ${esc(a.responsable)}</span>` : ''}</div><p style="margin:6px 0 0">${fmt(a.texto)}</p>
    ${enPausa ? `<div class="resp"><input placeholder="Responder como restaurante…" data-resp="${esc(a.tel)}" aria-label="Respuesta del restaurante"><button class="btn mini p" data-a="responder" data-tel="${esc(a.tel)}">Enviar</button></div>` : ''}
    ${a.resuelto ? '' : `<div class="acciones">${!a.responsable ? `<button class="btn mini" data-a="kit-asumir" data-id="${esc(a.id)}">Lo atiendo yo</button>` : a.responsable === soy() ? `<button class="btn mini" data-a="kit-soltar" data-id="${esc(a.id)}">Soltar</button>` : `<button class="btn mini" data-a="kit-forzar" data-id="${esc(a.id)}">Quedármelo</button>`}${a.tel ? `<button class="btn mini" data-a="abrir" data-tel="${esc(a.tel)}">Ver chat</button>` : ''}${enPausa ? `<button class="btn mini" data-a="devolver" data-tel="${esc(a.tel)}">Devolver al bot</button>` : `<button class="btn mini" data-a="resuelto" data-id="${esc(a.id)}">Marcar como hecho</button>`}</div>`}</div>`;
}
function vistaAvisos() { return datos.avisos.length ? datos.avisos.map(cajaAviso).join('') : '<div class="sin">Sin avisos. Aquí llegan los grupos grandes, quien quiere hablar con vosotros y las cancelaciones de última hora.</div>'; }
function vistaSinEntender() {
  return `${formEnsenar()}<div class="caja"><p>Lo que los clientes han escrito y <b>el bot no ha sabido contestar</b>, agrupado. Revísalo cada semana: con <b>Enseñar respuesta</b> el bot aprende a contestarlo; si no hace falta, márcalo como revisado.</p></div>
    <table><thead><tr><th>Veces</th><th>Mensaje</th><th>Última vez</th><th></th></tr></thead><tbody>
    ${datos.sinEntender.map((x) => `<tr><td class="num">${x.veces}×</td><td>«${esc(x.texto)}»${x.tipo !== 'texto' ? ` <span class="pill av">${esc(x.tipo)}</span>` : ''}</td><td class="num">${cuandoCorto(x.ts)}${new Date(x.ts).toDateString() === new Date().toDateString() ? '' : ` ${hora(x.ts)}`}</td><td><div class="acciones"><button class="btn mini" data-a="abrir" data-tel="${esc(x.tels[0])}">Ver chat</button><button class="btn mini p" data-a="kit-ensenar" data-id="${esc(x.id)}">Enseñar respuesta</button><button class="btn mini" data-a="revisado" data-id="${esc(x.id)}">Revisado</button></div></td></tr>`).join('') || '<tr><td colspan="4">Nada pendiente: el bot lo ha entendido todo.</td></tr>'}</tbody></table>${listaAprendidas()}`;
}
const TIPO_OP = { espera: ['Lista de espera', 'av'], aprendida: ['Respuesta aprendida', 'bien'], traspaso: ['Traspaso', 'av'], cambio: ['Cambio', 'az'], reserva: ['Reserva', 'az'], cancelacion: ['Cancelación', 'av'], llegada: ['Han llegado', 'bien'], no_vino: ['No vinieron', 'mal'], novedad: ['Novedad', 'az'], cierre: ['Día cerrado', 'av'], recordatorio: ['Recordatorio', 'av'], sistema: ['Sistema', 'av'] };
function vistaOperaciones() {
  const todas = datos.operaciones; const ops = filtroOp ? todas.filter((o) => o.tipo === filtroOp) : todas;
  const porDia = {}; for (const o of ops) (porDia[isoDe(o.ts)] ||= []).push(o);
  const tipos = [...new Set(todas.map((o) => o.tipo))];
  return `<div class="caja"><p>Todo lo que <b>cambia los datos</b>, con día, hora y quién: reservas, cancelaciones, llegadas, novedades, días cerrados y recordatorios. Es un registro: solo se añade, nunca se borra.</p>
    <div class="acciones"><button class="btn mini ${filtroOp ? '' : 'p'}" data-a="fop" data-t="">Todas (${todas.length})</button>${tipos.map((t) => `<button class="btn mini ${filtroOp === t ? 'p' : ''}" data-a="fop" data-t="${esc(t)}">${esc((TIPO_OP[t] || [t])[0])} (${todas.filter((o) => o.tipo === t).length})</button>`).join('')}</div></div>
    <table><thead><tr><th>Hora</th><th>Operación</th><th>Quién y qué</th></tr></thead><tbody>
    ${Object.keys(porDia).sort().reverse().map((k) => `<tr class="dia"><th colspan="3">${esc(fechaBonita(k))} · ${porDia[k].length}</th></tr>` + porDia[k].map((o) => `<tr><td class="num">${new Date(o.ts).toLocaleTimeString('es-ES')}<div class="sec">${o.quien === 'bot' ? 'Chat' : o.quien === 'panel' || !o.quien ? 'Panel' : esc(o.quien)}</div></td><td><span class="pill ${(TIPO_OP[o.tipo] || ['', 'av'])[1]}">${esc((TIPO_OP[o.tipo] || [o.tipo])[0])}</span></td><td><b>${esc(o.nombre || (o.tel ? telBonito(o.tel) : 'Panel'))}</b><div>${esc(o.detalle)}</div></td></tr>`).join('')).join('') || '<tr><td colspan="3">Todavía no hay operaciones.</td></tr>'}</tbody></table>`;
}

$('cont').addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('[data-resp]')) e.target.parentElement.querySelector('button').click(); });
$('cont').onclick = async (e) => {
  const b = e.target.closest('[data-a]'); if (!b) return;
  const a = b.dataset.a;
  const panel = (cuerpo) => api('/api/panel', cuerpo);
  try {
    const nueva = await accionKit(a, b);
    if (nueva === 'sin-refresco') return;
    if (nueva) { huellaPanel = ''; huellaPest = ''; return refrescar(); }
    if (a === 'abrir') { versionTel++; tel = b.dataset.tel; localStorage.setItem('tel', tel); huellaChat = ''; }
    if (a === 'dia') diaAgenda = b.dataset.d;
    if (a === 'fop') filtroOp = b.dataset.t || '';
    if (a === 'llego' || a === 'no_vino') { b.disabled = true; await panel({ accion: a, id: b.dataset.id }); }
    if (a === 'cancelar') { if (!confirm('¿Cancelar esta reserva? El cliente recibirá un mensaje.')) return; b.disabled = true; await panel({ accion: 'cancelar', id: b.dataset.id }); }
    if (a === 'menu') { b.disabled = true; await panel({ accion: 'menu', texto: $('menuDia').value }); $('menuDia').blur(); }
    if (a === 'anuncio') { const t = $('novTexto').value.trim(); if (!t) return; b.disabled = true; await panel({ accion: 'anuncio', texto: t, hasta: $('novHasta').value }); $('novTexto').value = ''; b.blur(); }
    if (a === 'anuncio_borrar') await panel({ accion: 'anuncio_borrar', id: b.dataset.id });
    if (a === 'cierre') { if (!$('cierreFecha').value) return; b.disabled = true; const r = await panel({ accion: 'cierre', fecha: $('cierreFecha').value, motivo: $('cierreMotivo').value }); b.blur(); if (r.afectadas) toast(`Ese día hay ${r.afectadas} reserva(s) confirmada(s). Tienes un aviso para cancelarlas y que les llegue el mensaje.`); }
    if (a === 'cierre_borrar') await panel({ accion: 'cierre_borrar', id: b.dataset.id });
    if (a === 'resuelto') await api('/api/aviso/resolver', { id: b.dataset.id });
    if (a === 'revisado') await api('/api/sin-entender/revisado', { id: b.dataset.id });
    if (a === 'devolver') await api('/api/staff/devolver', { tel: b.dataset.tel });
    if (a === 'responder') { const i = b.parentElement.querySelector('input'); const t = i.value.trim(); if (!t) return; i.value = ''; i.blur(); await api('/api/staff/mensaje', { tel: b.dataset.tel, texto: t }); }
    if (a === 'preparar') { resultado = null; previa = await api('/api/recordatorios'); }
    if (a === 'enviar') { const numeros = [...$('cont').querySelectorAll('input[data-n]:checked')].map((i) => i.dataset.n); if (!numeros.length) return; b.disabled = true; resultado = await api('/api/recordatorios', { numeros }); previa = await api('/api/recordatorios'); }
  } catch (x) { toast(x.message, 'mal'); }
  huellaPanel = ''; refrescar();
};
$('reiniciar').onclick = async () => {
  if (!confirm('Se borran las conversaciones y se vuelven a generar los datos de demostración (antes se guarda una copia). ¿Continuar?')) return;
  try { await api('/api/reiniciar', {}); } catch (x) { toast(x.message, 'mal'); return; }
  previa = resultado = null; tel = ''; localStorage.removeItem('tel'); huellaChat = huellaPanel = huellaContactos = ''; refrescar();
};
refrescar();
setInterval(refrescar, 1200);
