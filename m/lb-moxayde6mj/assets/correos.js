/* Correos de la tienda. En la MUESTRA no se mandan: se guardan y se ven en el panel («Correos») y al terminar el pedido.
   En la tienda de verdad salen desde su dominio con un servicio de correo con plan gratis (Brevo o Resend). */
(function () {
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
  const eur = (n) => window.LB.eur(n)
  const fechaLarga = (iso) => new Date(iso).toLocaleString('es-ES', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })

  function tabla(p) {
    const filas = p.lineas
      .map(
        (l) => `<tr><td style="padding:8px 0;border-bottom:1px solid #eee">${esc(l.t)}<br><span style="color:#666;font-size:14px">${esc(l.var)} · ${l.n} ud.</span></td>
        <td style="padding:8px 0;border-bottom:1px solid #eee;text-align:right;white-space:nowrap">${eur(l.p * l.n)}</td></tr>`
      )
      .join('')
    return `<table style="width:100%;border-collapse:collapse;font-size:16px">${filas}
      <tr><td style="padding:8px 0;color:#666">Envío</td><td style="padding:8px 0;text-align:right">${p.entrega === 'envio' ? eur(p.envio) : 'Recogida en tienda · gratis'}</td></tr>
      <tr><td style="padding:8px 0;font-weight:600">Total (IVA incluido)</td><td style="padding:8px 0;text-align:right;font-weight:600">${eur(p.total)}</td></tr></table>`
  }

  function marco(titulo, cuerpo) {
    const a = window.LB.ajustes().tienda
    return `<div style="font-family:Jost,Arial,sans-serif;color:#1c1c1c;max-width:560px;margin:0 auto;font-size:16px;line-height:1.5">
      <div style="text-align:center;padding:18px 0;border-bottom:1px solid #eee;font-size:22px;letter-spacing:.04em">La Boutique</div>
      <h1 style="font-size:22px;font-weight:500;margin:22px 0 10px">${titulo}</h1>${cuerpo}
      <p style="color:#666;font-size:14px;margin-top:28px;border-top:1px solid #eee;padding-top:14px">${esc(a.direccion)} · ${esc(a.pueblo)}<br>WhatsApp ${esc(a.telefono)} · ${esc(a.correo)}</p></div>`
  }

  function entregaTexto(p) {
    if (p.entrega === 'envio') {
      const d = p.direccion
      return `<p><b>Envío a:</b> ${esc(d.nombre)}, ${esc(d.calle)}, ${esc(d.cp)} ${esc(d.ciudad)} (${esc(d.provincia)})</p>`
    }
    return `<p><b>Recogida en tienda.</b> Te avisamos por WhatsApp en cuanto esté lista (normalmente en 24 horas).</p>`
  }

  function pagoTexto(p) {
    const a = window.LB.ajustes()
    if (p.metodo === 'transferencia')
      return `<p><b>Pago por transferencia.</b> Haz la transferencia de <b>${eur(p.total)}</b> a <b>${esc(a.iban)}</b> con el concepto <b>Pedido ${p.num}</b>. Preparamos el pedido en cuanto llegue.</p>`
    if (p.metodo === 'tienda') return `<p><b>Pagas en la tienda al recogerlo</b> (efectivo, tarjeta o Bizum).</p>`
    return `<p><b>Pagado</b> con ${esc(window.LB.METODOS[p.metodo])}.</p>`
  }

  const LBCorreos = {
    pedidoNuevo(p) {
      const nombre = (p.cliente.nombre || '').split(' ')[0]
      window.LB.guardarCorreo({
        para: p.cliente.email,
        quien: 'cliente',
        pedido: p.id,
        asunto: `Pedido ${p.num} recibido · La Boutique`,
        html: marco(
          `¡Gracias${nombre ? ', ' + esc(nombre) : ''}! Tenemos tu pedido ${p.num}`,
          `<p>Lo hiciste el ${fechaLarga(p.fecha)}. Esto es lo que has pedido:</p>${tabla(p)}${entregaTexto(p)}${pagoTexto(p)}
           <p>¿Dudas con la talla o con el pedido? Escríbenos por WhatsApp al ${esc(window.LB.ajustes().tienda.telefono)}.</p>`
        ),
      })
      const c = p.cliente
      window.LB.guardarCorreo({
        para: window.LB.ajustes().tienda.correo,
        quien: 'tienda',
        pedido: p.id,
        asunto: `🛍️ Pedido nuevo ${p.num} · ${eur(p.total)} · ${p.entrega === 'envio' ? 'envío' : 'recogida'}`,
        html: marco(
          `Pedido nuevo ${p.num}`,
          `<p><b>${esc(c.nombre)}</b> · ${esc(c.telefono)} · ${esc(c.email)}</p>${tabla(p)}${entregaTexto(p)}${pagoTexto(p)}
           ${p.nota ? `<p><b>Nota de la clienta:</b> ${esc(p.nota)}</p>` : ''}
           <p>Lo ves y lo marcas en tu panel: <b>Pedidos</b>.</p>`
        ),
      })
    },
    enviado(p) {
      window.LB.guardarCorreo({
        para: p.cliente.email,
        quien: 'cliente',
        pedido: p.id,
        asunto: `Tu pedido ${p.num} ya va de camino`,
        html: marco(
          `Tu pedido ${p.num} ha salido`,
          `<p>Lo tienes en ${esc(window.LB.ajustes().plazoEnvio)}.</p>${p.seguimiento ? `<p><b>Número de seguimiento:</b> ${esc(p.seguimiento)}</p>` : ''}${tabla(p)}`
        ),
      })
    },
    listoRecoger(p) {
      const a = window.LB.ajustes().tienda
      window.LB.guardarCorreo({
        para: p.cliente.email,
        quien: 'cliente',
        pedido: p.id,
        asunto: `Tu pedido ${p.num} está listo para recoger`,
        html: marco(
          `Ya puedes recoger tu pedido ${p.num}`,
          `<p>Te esperamos en ${esc(a.direccion)}, ${esc(a.pueblo)}.</p><p>${esc(a.horario)}</p>${p.metodo === 'tienda' ? `<p>Lo pagas al recogerlo: <b>${eur(p.total)}</b>.</p>` : ''}${tabla(p)}`
        ),
      })
    },
    cancelado(p) {
      window.LB.guardarCorreo({
        para: p.cliente.email,
        quien: 'cliente',
        pedido: p.id,
        asunto: `Pedido ${p.num} cancelado`,
        html: marco(`Hemos cancelado el pedido ${p.num}`, `<p>Si ya lo habías pagado, te devolvemos el dinero en tu forma de pago. Cualquier duda, por WhatsApp.</p>${tabla(p)}`),
      })
    },
  }
  window.LBCorreos = LBCorreos
})()
