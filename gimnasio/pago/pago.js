// generado por fuente/generar.mjs a partir de fuente/gimnasio/pago.html: no editar aquí
/* Pasarela de DEMOSTRACIÓN: no se cobra nada, no se escribe ningún dato y nada sale de este navegador.
   En un gimnasio de verdad este enlace lleva a la pasarela del banco (Redsys, Stripe…) y el bot recibe la confirmación. */
(async () => {
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const euros = (n) => `${Number(n).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;
  const id = (location.hash.match(/pago\/([a-z0-9]+)/) || [])[1];
  const fin = (ok, tit, txt) => { $('cuerpo').innerHTML = `<div class="estado${ok ? '' : ' mal'}"><div class="ico" aria-hidden="true">${ok ? '✅' : '⚠️'}</div><h1>${esc(tit)}</h1><p>${esc(txt)}</p><a class="volver" href="../">← Volver a la web</a></div>`; };
  if (!id) return fin(false, 'Enlace no válido', 'Este enlace de pago no está completo. Pídele uno nuevo al asistente.');
  await window.BOT.listo;
  const p = await (await fetch(`../api/pago/${id}`)).json();
  if (!p || p.error) return fin(false, 'Pago no encontrado', 'Puede que el enlace haya caducado. Escribe al asistente y te manda otro.');
  if (p.estado === 'pagado' || p.estado === 'rectificado') return fin(true, 'Ya está pagado', `El pago ${p.ref} ya figura como pagado. No tienes que hacer nada más.`);
  if (p.estado !== 'pendiente') return fin(false, 'Este enlace ya no vale', p.motivo || 'El pago se anuló. Escribe al asistente si necesitas otro.');
  // sin campos de tarjeta: la demostración no pide ni guarda datos de pago, solo simula que el banco lo confirma
  $('cuerpo').innerHTML = `<p class="concepto">${esc(p.concepto)}</p><p class="importe">${euros(p.importe)}</p><p class="ref">Referencia <b>${esc(p.ref)}</b></p>
    <button id="pagar">Simular el pago</button>
    <p class="nota">En un gimnasio de verdad aquí estaría la pasarela del banco.</p>`;
  $('pagar').onclick = async (e) => {
    const b = e.currentTarget; b.disabled = true; b.textContent = 'Procesando…';
    await new Promise((r) => setTimeout(r, 900));
    const r = await (await fetch(`../api/pago/${id}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ metodo: 'Tarjeta (enlace)', quien: 'Pasarela' }) })).json();
    if (r.error) return fin(false, 'No se ha podido completar', r.error);
    fin(true, 'Pago completado', `Te hemos confirmado el pago ${p.ref} por el chat. Vuelve a la web para verlo.`);
  };
})();
