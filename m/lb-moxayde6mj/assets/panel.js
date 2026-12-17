/* La Boutique · panel de la tienda (muestra). Pedidos, prendas y stock, ajustes y correos. */
(function () {
  const LB = window.LB
  const app = document.getElementById('app')
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
  const eur = LB.eur
  const img = (u, w) => (!u ? '' : u.startsWith('data:') ? u : `${u}?width=${w}`)
  const fecha = (iso) => new Date(iso).toLocaleString('es-ES', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
  const ESTADOS = LB.ESTADOS
  const estado = (e) => `<span class="estado ${ESTADOS[e].c}">${ESTADOS[e].t}</span>`
  const ICONO = {
    volver: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M15 5l-7 7 7 7"/></svg>',
  }
  const ruta = () => (location.hash.replace(/^#/, '') || '/pedidos').split('/').filter(Boolean)
  const ir = (h) => { location.hash = h }
  let filtroPedidos = 'hacer'
  let buscar = ''
  let filtroPrendas = 'todas'
  let nueva = null // borrador de prenda nueva
  let tostada = null
  function avisar(t) {
    clearTimeout(tostada)
    let el = document.querySelector('.toast')
    if (!el) { el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el) }
    el.textContent = t
    tostada = setTimeout(() => el.remove(), 2600)
  }

  // Para lo que no tiene vuelta atrás: el primer toque pide un segundo (sin ventanas del navegador)
  function dosVeces(el, texto) {
    if (el.dataset.armado === '1') return true
    const antes = el.textContent
    el.dataset.armado = '1'
    el.textContent = texto
    setTimeout(() => { if (el.isConnected) { el.dataset.armado = ''; el.textContent = antes } }, 4000)
    return false
  }

  /* ── entrada ── */
  const dentro = () => sessionStorage.getItem('lb-panel-dentro') === '1'
  function entrada() {
    return `<main class="estrecho" style="padding-top:48px">
      <div class="caja" style="text-align:center;padding:28px 18px">
        <img src="https://laboutiquejoven.es/cdn/shop/files/logo-v2.png?width=320" alt="La Boutique" style="height:44px;width:auto;margin:0 auto 14px" onerror="this.remove()">
        <h1 style="font-size:24px;margin-bottom:8px">Panel de la tienda</h1>
        <p style="color:var(--suave);margin:0 0 18px">Aquí ves los pedidos, cambias el stock y subes prendas nuevas.</p>
        <button class="btn negro ancho" data-acc="entrar">Entrar a la muestra</button>
        <p style="color:var(--suave);font-size:14px;margin:14px 0 0">En la tienda de verdad se entra con tu correo y tu contraseña. En esta muestra no hace falta.</p>
      </div>
      <p style="text-align:center"><a href="../">Ver la tienda</a></p></main>`
  }

  /* ── cabecera y pestañas ── */
  function cabecera(actual) {
    const ps = LB.pedidos()
    const hacer = ps.filter((p) => ['por_preparar', 'pendiente_transferencia', 'preparado'].includes(p.estado)).length
    const tab = (h, t, n) => `<a href="#/${h}" ${actual === h ? 'aria-current="page"' : ''}>${t}${n ? ` <span class="n">${n}</span>` : ''}</a>`
    return `<div class="muestra"><b>Muestra</b> · todo se guarda solo en este navegador</div>
      <header class="panel-cab"><div class="fila"><div class="marca">La Boutique<small>Panel de la tienda</small></div>
        <a class="btn peq" href="../" target="_blank" rel="noopener">Ver la tienda</a></div>
        <nav class="pestanas" aria-label="Secciones">${tab('pedidos', 'Pedidos', hacer)}${tab('prendas', 'Prendas')}${tab('correos', 'Correos')}${tab('ajustes', 'Ajustes')}</nav></header>`
  }

  /* ── pedidos ── */
  const GRUPOS = {
    hacer: { t: 'Por hacer', e: ['por_preparar', 'pendiente_transferencia', 'preparado', 'listo_recoger', 'esperando_pago'] },
    hechos: { t: 'Terminados', e: ['enviado', 'recogido'] },
    cancelados: { t: 'Cancelados', e: ['cancelado', 'pago_fallido'] },
    todos: { t: 'Todos', e: Object.keys(ESTADOS) },
  }
  function pedidos() {
    const ps = LB.pedidos()
    const mes = new Date().toISOString().slice(0, 7)
    const vendido = ps.filter((p) => p.fecha.startsWith(mes) && p.pagado && p.estado !== 'cancelado').reduce((s, p) => s + p.total, 0) // solo lo cobrado
    const lista = ps.filter((p) => GRUPOS[filtroPedidos].e.includes(p.estado))
    return `${cabecera('pedidos')}<main>
      <div class="resumen">
        <div><b>${ps.filter((p) => p.estado === 'por_preparar' || p.estado === 'pendiente_transferencia').length}</b><span>por preparar</span></div>
        <div><b>${ps.filter((p) => p.estado === 'listo_recoger').length}</b><span>esperan recogida</span></div>
        <div><b>${eur(vendido)}</b><span>vendido este mes</span></div>
      </div>
      <div class="cols" style="padding-left:0;padding-right:0">${Object.entries(GRUPOS).map(([k, g]) => `<button class="chip ${filtroPedidos === k ? 'activo' : ''}" data-acc="filtro-pedidos" data-v="${k}">${g.t}</button>`).join('')}</div>
      ${lista.length ? lista.map(filaPedido).join('') : `<div class="vacio"><p>${ps.length ? 'No hay pedidos aquí.' : 'Todavía no hay pedidos. Haz uno de prueba en la tienda y aparecerá aquí al momento.'}</p>${ps.length ? '' : '<a class="btn" href="../" target="_blank" rel="noopener">Abrir la tienda</a>'}</div>`}
    </main>`
  }
  function filaPedido(p) {
    const n = p.lineas.reduce((s, l) => s + l.n, 0)
    return `<a class="fila-pedido" href="#/pedidos/${p.id}"><div class="a"><b>${p.num} · ${esc(p.cliente.nombre)}</b>${estado(p.estado)}</div>
      <div class="b">${fecha(p.fecha)} · ${n} ${n === 1 ? 'prenda' : 'prendas'} · ${eur(p.total)} · ${p.entrega === 'envio' ? 'Envío' : 'Recogida'} · ${esc(LB.METODOS[p.metodo])}${p.pagado ? ' ✓' : ''}</div></a>`
  }
  function botonesPedido(p) {
    const b = []
    const envio = p.entrega === 'envio'
    if (p.estado === 'pendiente_transferencia') b.push(`<button class="btn negro ancho" data-acc="estado" data-e="por_preparar" data-pagado="1">Ha llegado la transferencia</button>`)
    if (p.estado === 'por_preparar') b.push(`<button class="btn negro ancho" data-acc="estado" data-e="preparado">Marcar como preparado</button>`)
    if (p.estado === 'preparado' && envio)
      b.push(`<label class="campo"><span>Número de seguimiento (opcional)</span><input id="seguimiento" value="${esc(p.seguimiento)}" placeholder="Por ejemplo, de Correos o GLS"></label>
        <button class="btn negro ancho" data-acc="estado" data-e="enviado">Marcar como enviado y avisar a la clienta</button>`)
    if (p.estado === 'preparado' && !envio) b.push(`<button class="btn negro ancho" data-acc="estado" data-e="listo_recoger">Avisar: listo para recoger</button>`)
    if (p.estado === 'listo_recoger') b.push(`<button class="btn negro ancho" data-acc="estado" data-e="recogido" ${p.metodo === 'tienda' ? 'data-pagado="1"' : ''}>${p.metodo === 'tienda' ? 'Cobrado y recogido' : 'Marcar como recogido'}</button>`)
    if (['esperando_pago', 'pendiente_transferencia', 'por_preparar', 'preparado', 'listo_recoger'].includes(p.estado))
      b.push(`<button class="btn rojo ancho" data-acc="cancelar">Cancelar el pedido</button>`)
    return b.join('<div style="height:10px"></div>')
  }
  function detallePedido(id) {
    const p = LB.pedido(id)
    if (!p) return `${cabecera('pedidos')}<main><div class="vacio"><p>No encuentro ese pedido.</p><a class="btn" href="#/pedidos">Volver</a></div></main>`
    const tel = p.cliente.telefono.replace(/\D/g, '').replace(/^(?!34)(\d{9})$/, '34$1')
    const saludo = `Hola ${p.cliente.nombre.split(' ')[0]}, te escribimos de La Boutique por tu pedido ${p.num}.`
    const corr = LB.correos().filter((c) => c.pedido === p.id)
    const d = p.direccion
    return `${cabecera('pedidos')}<main class="estrecho">
      <a class="chip" href="#/pedidos" style="border:0;padding-left:0;margin-top:8px">${ICONO.volver} Pedidos</a>
      <div class="titulo-pagina" style="margin-top:4px"><h1>Pedido ${p.num}</h1>${estado(p.estado)}</div>
      <p style="color:var(--suave);margin:0 0 14px">${fecha(p.fecha)}</p>
      <section class="caja">${botonesPedido(p) || `<p style="margin:0;color:var(--suave)">Este pedido ya está terminado.${p.seguimiento ? ` Seguimiento: <b style="color:var(--tinta)">${esc(p.seguimiento)}</b>` : ''}</p>`}</section>
      <section class="caja"><h2>Prendas</h2>
        ${p.lineas.map((l) => `<div class="linea" style="grid-template-columns:64px 1fr"><img src="${img(l.foto, 160)}" alt="" style="width:64px"><div><div class="t">${esc(l.t)}</div><div class="v">${esc(l.var)} · ${l.n} ud. · ${eur(l.p * l.n)}</div></div></div>`).join('')}
        <div class="totales"><div><span>Envío</span><span>${p.entrega === 'envio' ? eur(p.envio) : 'Recogida'}</span></div><div class="grande"><span>Total</span><span>${eur(p.total)}</span></div></div>
        <p style="margin:0">${esc(LB.METODOS[p.metodo])} · <b>${p.pagado ? 'Pagado' : p.metodo === 'tienda' ? 'Se cobra al recoger' : p.metodo === 'transferencia' ? 'Falta la transferencia' : 'Sin pagar'}</b>${p.pagado && p.pago && p.pago.via ? `<br><span style="color:var(--suave)">Lo confirma el banco: ${esc(p.pago.via)}${p.pago.autorizacion ? ` · autorización ${esc(p.pago.autorizacion)}` : ''}</span>` : ''}</p>
      </section>
      <section class="caja"><h2>Clienta</h2><p style="margin:0 0 6px"><b>${esc(p.cliente.nombre)}</b><br>${esc(p.cliente.telefono)} · ${esc(p.cliente.email)}</p>
        ${d ? `<p style="margin:0 0 10px"><b>Enviar a:</b> ${esc(d.calle)}, ${esc(d.cp)} ${esc(d.ciudad)} (${esc(d.provincia)})</p>` : '<p style="margin:0 0 10px"><b>Recoge en la tienda.</b></p>'}
        ${p.nota ? `<p style="background:var(--crema);border-radius:10px;padding:10px 12px"><b>Nota:</b> ${esc(p.nota)}</p>` : ''}
        <a class="btn wa ancho" href="https://wa.me/${tel}?text=${encodeURIComponent(saludo)}" target="_blank" rel="noopener">Escribirle por WhatsApp</a></section>
      <section class="caja"><h2>Correos de este pedido</h2>${corr.length ? corr.map((c) => `<a class="fila-pedido" href="#/correos/${c.id}"><div class="a"><span>${esc(c.asunto)}</span></div><div class="b">Para ${c.quien === 'tienda' ? 'ti' : 'la clienta'} · ${fecha(c.fecha)}</div></a>`).join('') : '<p style="margin:0;color:var(--suave)">Todavía ninguno (sale cuando se paga).</p>'}</section>
      <section class="caja"><h2>Historial</h2>${p.historial.map((h) => `<p style="margin:0 0 4px">${fecha(h.f)} · ${h.e === 'creado' ? 'Pedido hecho' : h.e === 'pagado' ? 'Pagado' : h.e === 'sin_pagar_30' ? 'Sin pagar en 30 minutos: las prendas vuelven' : ESTADOS[h.e] ? ESTADOS[h.e].t : esc(h.e)}</p>`).join('')}</section>
    </main>`
  }

  /* ── prendas ── */
  function prendas() {
    let ps = LB.prendas()
    const q = buscar.trim().toLowerCase()
    if (q) ps = ps.filter((p) => p.t.toLowerCase().includes(q))
    if (filtroPrendas === 'agotadas') ps = ps.filter((p) => LB.stockTotal(p) === 0)
    if (filtroPrendas === 'pocas') ps = ps.filter((p) => p.vars.some((v) => v.s > 0 && v.s <= 1))
    if (filtroPrendas === 'ocultas') ps = ps.filter((p) => p.visible === false)
    const todas = LB.prendas()
    return `${cabecera('prendas')}<main>
      <div class="acciones" style="margin-top:14px"><a class="btn negro" href="#/prendas/nueva">Subir una prenda nueva</a></div>
      <label class="oculto" for="buscar">Buscar prenda</label>
      <input id="buscar" class="buscar" type="search" placeholder="Buscar prenda…" value="${esc(buscar)}" data-acc="buscar">
      <div class="cols" style="padding-left:0;padding-right:0">${[
        ['todas', `Todas (${todas.length})`],
        ['pocas', 'Queda 1'],
        ['agotadas', `Agotadas (${todas.filter((p) => LB.stockTotal(p) === 0).length})`],
        ['ocultas', 'Ocultas'],
      ].map(([k, t]) => `<button class="chip ${filtroPrendas === k ? 'activo' : ''}" data-acc="filtro-prendas" data-v="${k}">${t}</button>`).join('')}</div>
      <div id="lista-prendas">${listaPrendas(ps)}</div>
    </main>`
  }
  function listaPrendas(ps) {
    if (!ps.length) return '<div class="vacio"><p>No hay prendas con eso.</p></div>'
    return ps
      .map((p) => {
        const s = LB.stockTotal(p)
        return `<a class="fila-prenda" href="#/prendas/${p.h}"><img src="${img(p.fotos[0], 160)}" alt="" loading="lazy"><div><div>${esc(p.t)}</div>
          <div class="v">${eur(LB.precioDesde(p))} · ${s ? s + ' en tienda' : '<b style="color:var(--rojo)">Agotada</b>'}${p.visible === false ? ' · oculta' : ''}</div></div><span aria-hidden="true">›</span></a>`
      })
      .join('')
  }
  function detallePrenda(h) {
    const p = LB.prenda(h)
    if (!p) return `${cabecera('prendas')}<main><div class="vacio"><p>No encuentro esa prenda.</p><a class="btn" href="#/prendas">Volver</a></div></main>`
    const precios = [...new Set(p.vars.map((v) => v.p))]
    const cols = LB.colecciones()
    return `${cabecera('prendas')}<main class="estrecho">
      <a class="chip" href="#/prendas" style="border:0;padding-left:0;margin-top:8px">${ICONO.volver} Prendas</a>
      <div class="titulo-pagina" style="margin-top:4px"><h1>${esc(p.t)}</h1></div>
      <div class="miniaturas" style="margin:10px 0 16px">${p.fotos.slice(0, 6).map((u) => `<img src="${img(u, 200)}" alt="">`).join('')}</div>
      <section class="caja"><h2>Stock en tienda</h2>
        <p style="color:var(--suave);font-size:15px;margin:-6px 0 8px">Cuando vendas algo en la tienda física, bájalo aquí. Lo que se vende en la web baja solo.</p>
        <table class="tabla-stock">${p.vars
          .map(
            (v) => `<tr><td>${esc(LB.nombreVariante(p, v) || 'Única')}${precios.length > 1 ? ` <span style="color:var(--suave)">· ${eur(v.p)}</span>` : ''}</td>
            <td><div class="cant"><button data-acc="stock" data-id="${v.id}" data-d="-1" aria-label="Una menos de ${esc(LB.nombreVariante(p, v))}" ${v.s ? '' : 'disabled'}>−</button><span ${v.s ? '' : 'style="color:var(--rojo)"'}>${v.s}</span><button data-acc="stock" data-id="${v.id}" data-d="1" aria-label="Una más de ${esc(LB.nombreVariante(p, v))}">+</button></div></td></tr>`
          )
          .join('')}</table></section>
      <section class="caja"><h2>Precio y visibilidad</h2>
        <label class="campo"><span>Precio (€)${precios.length > 1 ? ' · ahora tiene precios distintos por talla: al guardar se pone este en todas' : ''}</span><input id="precio" type="text" inputmode="decimal" autocomplete="off" value="${String(precios[0]).replace('.', ',')}"></label>
        <button class="btn ancho" data-acc="guardar-precio">Guardar el precio</button>
        <label class="interruptor"><span>Se ve en la tienda</span><input type="checkbox" data-acc="visible" ${p.visible !== false ? 'checked' : ''}></label>
      </section>
      <section class="caja"><h2>Colecciones</h2>${cols
        .filter((c) => c.h !== 'novedades')
        .map((c) => `<label class="check"><input type="checkbox" data-acc="coleccion" data-v="${c.h}" ${p.cols.includes(c.h) ? 'checked' : ''}> ${esc(c.t)}</label>`)
        .join('')}</section>
      <a class="btn ancho" href="../#/p/${p.h}" target="_blank" rel="noopener">Verla en la tienda</a>
    </main>`
  }

  /* ── prenda nueva ── */
  function borrador() {
    return (nueva = nueva || { t: '', p: '', tallas: 'S, M, L, XL', colores: '', stock: 2, cols: ['mujer'], fotos: [], desc: '', error: '' })
  }
  function prendaNueva() {
    const n = borrador()
    return `${cabecera('prendas')}<main class="estrecho">
      <a class="chip" href="#/prendas" style="border:0;padding-left:0;margin-top:8px">${ICONO.volver} Prendas</a>
      <div class="titulo-pagina" style="margin-top:4px"><h1>Prenda nueva</h1></div>
      <form id="form-nueva" novalidate>
      <section class="caja"><h2>Fotos</h2>
        <div class="miniaturas" style="margin-bottom:10px">${n.fotos.map((u, i) => `<button type="button" data-acc="quitar-foto" data-i="${i}" aria-label="Quitar la foto ${i + 1}" style="border:0;padding:0;background:none"><img src="${u}" alt=""></button>`).join('')}</div>
        <label class="btn ancho" style="cursor:pointer">Hacer o elegir fotos<input type="file" accept="image/*" multiple data-acc="fotos" class="oculto"></label>
        <p style="color:var(--suave);font-size:14px;margin:8px 0 0">Desde el móvil puedes hacerla con la cámara. Se reduce sola para que la web vaya rápida.</p></section>
      <section class="caja"><h2>Datos</h2>
        <label class="campo"><span>Nombre de la prenda</span><input name="t" value="${esc(n.t)}" placeholder="Por ejemplo: Jersey de punto trenzado"></label>
        <label class="campo"><span>Precio (€)</span><input name="p" type="text" inputmode="decimal" autocomplete="off" placeholder="Por ejemplo: 12,90" value="${esc(n.p)}"></label>
        <label class="campo"><span>Tallas, separadas por comas</span><input name="tallas" value="${esc(n.tallas)}"></label>
        <label class="campo"><span>Colores, separados por comas (opcional)</span><input name="colores" value="${esc(n.colores)}" placeholder="Negro, Beige"></label>
        <label class="campo"><span>Unidades de cada talla y color</span><input name="stock" type="number" inputmode="numeric" min="0" value="${esc(n.stock)}"></label>
        <label class="campo"><span>Descripción (opcional)</span><textarea name="desc">${esc(n.desc)}</textarea></label></section>
      <section class="caja"><h2>Colecciones</h2>${LB.colecciones()
        .filter((c) => c.h !== 'novedades')
        .map((c) => `<label class="check"><input type="checkbox" name="cols" value="${c.h}" ${n.cols.includes(c.h) ? 'checked' : ''}> ${esc(c.t)}</label>`)
        .join('')}<p style="color:var(--suave);font-size:14px;margin:4px 0 0">Sale también en Novedades.</p></section>
      ${n.error ? `<p class="error">${esc(n.error)}</p>` : ''}
      <button class="btn negro ancho" data-acc="publicar">Publicar la prenda</button>
      </form></main>`
  }
  function leerNueva() {
    const f = document.getElementById('form-nueva')
    if (!f) return
    const n = borrador()
    const fd = new FormData(f)
    ;['t', 'p', 'tallas', 'colores', 'stock', 'desc'].forEach((k) => { n[k] = String(fd.get(k) || '') })
    n.cols = fd.getAll('cols').map(String)
  }
  function publicarNueva() {
    leerNueva()
    const n = borrador()
    const precio = Number(String(n.p).replace(',', '.'))
    const lista = (s) => s.split(',').map((x) => x.trim()).filter(Boolean)
    const tallas = lista(n.tallas)
    const colores = lista(n.colores)
    if (n.t.trim().length < 3) n.error = 'Ponle un nombre a la prenda.'
    else if (!(precio > 0)) n.error = 'Pon el precio.'
    else if (!n.fotos.length) n.error = 'Añade al menos una foto.'
    else n.error = ''
    if (n.error) return pintar()
    const base = n.t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    let h = base
    for (let i = 2; LB.prenda(h); i++) h = `${base}-${i}`
    const opts = []
    if (colores.length) opts.push({ n: 'Color', v: colores })
    opts.push({ n: 'Talla', v: tallas.length ? tallas : ['Talla única'] })
    const combos = opts.reduce((acc, o) => acc.flatMap((a) => o.v.map((v) => [...a, v])), [[]])
    const stock = Math.max(0, Math.floor(Number(n.stock) || 0))
    const prenda = {
      h,
      t: n.t.trim(),
      d: n.desc.trim(),
      cols: ['novedades', ...n.cols],
      opts,
      vars: combos.map((o, i) => ({ id: `n${Date.now()}${i}`, o, p: precio, pt: null, s: stock, img: null })),
      fotos: n.fotos,
      visible: true,
      alta: new Date().toISOString().slice(0, 10),
    }
    const todas = LB.prendas()
    todas.unshift(prenda)
    try {
      LB.guardarPrendas(todas)
    } catch (e) {
      n.error = 'No caben más fotos en esta muestra (el navegador guarda poco). En la tienda de verdad no hay ese límite.'
      return pintar()
    }
    nueva = null
    avisar('Prenda publicada: ya está en la tienda.')
    ir('/prendas/' + h)
  }
  function reducirFoto(file) {
    return new Promise((ok, mal) => {
      const r = new FileReader()
      r.onerror = mal
      r.onload = () => {
        const im = new Image()
        im.onerror = mal
        im.onload = () => {
          const max = 900
          const k = Math.min(1, max / Math.max(im.width, im.height))
          const c = document.createElement('canvas')
          c.width = Math.round(im.width * k)
          c.height = Math.round(im.height * k)
          c.getContext('2d').drawImage(im, 0, 0, c.width, c.height)
          ok(c.toDataURL('image/jpeg', 0.75))
        }
        im.src = r.result
      }
      r.readAsDataURL(file)
    })
  }

  /* ── correos ── */
  function correos() {
    const cs = LB.correos()
    return `${cabecera('correos')}<main class="estrecho">
      <p style="color:var(--suave);margin:14px 0">Los correos que la tienda manda sola: a la clienta cuando compra, cuando sale el paquete o cuando está listo para recoger, y a ti cada pedido nuevo. En la muestra no salen de verdad: se guardan aquí.</p>
      ${cs.length ? cs.map((c) => `<a class="fila-pedido" href="#/correos/${c.id}"><div class="a"><span>${esc(c.asunto)}</span></div><div class="b">Para ${c.quien === 'tienda' ? 'ti' : esc(c.para)} · ${fecha(c.fecha)}</div></a>`).join('') : '<div class="vacio"><p>Todavía no hay correos. Salen al hacer un pedido.</p></div>'}
    </main>`
  }
  function correo(id) {
    const c = LB.correos().find((x) => x.id === id)
    if (!c) return `${cabecera('correos')}<main><div class="vacio"><p>No encuentro ese correo.</p></div></main>`
    return `${cabecera('correos')}<main class="estrecho">
      <a class="chip" href="javascript:history.back()" style="border:0;padding-left:0;margin-top:8px">${ICONO.volver} Volver</a>
      <div class="correo-cab" style="margin-top:6px">Para: ${esc(c.para)}<br>Asunto: <b style="color:var(--tinta)">${esc(c.asunto)}</b><br>${fecha(c.fecha)}</div>
      <div class="correo-vista">${c.html}</div></main>`
  }

  /* ── ajustes ── */
  function ajustes() {
    const a = LB.ajustes()
    const sw = (k, t, d) => `<label class="interruptor"><span>${t}${d ? `<br><span style="color:var(--suave);font-size:14px">${d}</span>` : ''}</span><input type="checkbox" data-acc="pago" data-v="${k}" ${a.pagos[k] ? 'checked' : ''}></label>`
    return `${cabecera('ajustes')}<main class="estrecho">
      <form id="form-ajustes" novalidate>
      <section class="caja" style="margin-top:16px"><h2>Envíos</h2>
        <label class="campo"><span>Precio del envío a casa (€)</span><input name="envio" type="text" inputmode="decimal" autocomplete="off" value="${String(a.envio).replace('.', ',')}"></label>
        <label class="campo"><span>Envío gratis a partir de (€) · 0 = nunca</span><input name="envioGratisDesde" type="number" step="1" min="0" inputmode="numeric" value="${a.envioGratisDesde}"></label>
        <label class="campo"><span>Plazo que se le dice a la clienta</span><input name="plazoEnvio" value="${esc(a.plazoEnvio)}"></label>
        <label class="interruptor"><span>Recogida gratis en la tienda</span><input type="checkbox" name="recogida" ${a.recogida ? 'checked' : ''}></label></section>
      <section class="caja"><h2>Formas de pago</h2>
        ${sw('tarjeta', 'Tarjeta', 'Con el TPV virtual de tu banco (Redsys)')}
        ${sw('bizum', 'Bizum', 'También con el TPV virtual de tu banco (en la muestra, simulado)')}
        ${sw('paypal', 'PayPal', 'La que más cobra por venta')}
        ${sw('transferencia', 'Transferencia', 'Sin comisión')}
        ${sw('tienda', 'Pagar en la tienda al recoger', 'Sin comisión')}
        <label class="campo" style="margin-top:12px"><span>Cuenta para las transferencias</span><input name="iban" value="${esc(a.iban)}"></label></section>
      <section class="caja"><h2>Datos de la tienda</h2>
        <label class="campo"><span>Correo donde te llegan los pedidos</span><input name="correo" type="email" value="${esc(a.tienda.correo)}"></label>
        <label class="campo"><span>WhatsApp</span><input name="telefono" type="tel" value="${esc(a.tienda.telefono)}"></label>
        <label class="campo"><span>Horario</span><input name="horario" value="${esc(a.tienda.horario)}"></label></section>
      <button class="btn negro ancho" data-acc="guardar-ajustes">Guardar los cambios</button>
      </form>
      <section class="caja" style="margin-top:24px"><h2>Muestra</h2><p style="margin:0 0 12px;color:var(--suave)">Borra los pedidos y correos de prueba y deja las prendas y el stock como al principio.</p>
        <button class="btn rojo ancho" data-acc="reiniciar">Empezar la muestra de cero</button></section>
    </main>`
  }
  function guardarAjustes() {
    const f = document.getElementById('form-ajustes')
    const fd = new FormData(f)
    const a = LB.ajustes()
    a.envio = Math.max(0, Number(String(fd.get('envio')).replace(',', '.')) || 0)
    a.envioGratisDesde = Math.max(0, Number(fd.get('envioGratisDesde')) || 0)
    a.plazoEnvio = String(fd.get('plazoEnvio') || '').trim() || a.plazoEnvio
    a.recogida = fd.get('recogida') === 'on'
    a.iban = String(fd.get('iban') || '').trim()
    a.tienda.correo = String(fd.get('correo') || '').trim() || a.tienda.correo
    a.tienda.telefono = String(fd.get('telefono') || '').trim() || a.tienda.telefono
    a.tienda.whatsapp = '34' + a.tienda.telefono.replace(/\D/g, '').slice(-9)
    a.tienda.horario = String(fd.get('horario') || '').trim() || a.tienda.horario
    LB.guardarAjustes(a)
    avisar('Guardado. La tienda ya lo tiene.')
  }

  /* ── pintar ── */
  function pintar() {
    if (!dentro()) { app.innerHTML = entrada(); return }
    const r = ruta()
    const y = window.scrollY
    let html
    if (r[0] === 'pedidos') html = r[1] ? detallePedido(r[1]) : pedidos()
    else if (r[0] === 'prendas') html = r[1] === 'nueva' ? prendaNueva() : r[1] ? detallePrenda(r[1]) : prendas()
    else if (r[0] === 'correos') html = r[1] ? correo(r[1]) : correos()
    else if (r[0] === 'ajustes') html = ajustes()
    else html = pedidos()
    app.innerHTML = html
    window.scrollTo(0, y)
  }
  let rutaAnterior = location.hash
  window.addEventListener('hashchange', () => {
    if (location.hash !== rutaAnterior) { rutaAnterior = location.hash; pintar(); window.scrollTo(0, 0) }
  })
  // Un pedido nuevo en la tienda (otra pestaña) aparece aquí al momento
  LB.alCambiar(() => {
    const escribiendo = document.activeElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)
    if (!escribiendo) pintar()
  })

  app.addEventListener('click', async (ev) => {
    const el = ev.target.closest('[data-acc]')
    if (!el) return
    const acc = el.dataset.acc
    const r = ruta()
    if (['visible', 'coleccion', 'pago', 'buscar', 'fotos'].includes(acc)) return
    if (el.tagName === 'BUTTON') ev.preventDefault()
    if (acc === 'entrar') { sessionStorage.setItem('lb-panel-dentro', '1'); if (!location.hash) location.hash = '/pedidos'; pintar() }
    if (acc === 'filtro-pedidos') { filtroPedidos = el.dataset.v; pintar() }
    if (acc === 'filtro-prendas') { filtroPrendas = el.dataset.v; pintar() }
    if (acc === 'estado') {
      const extra = {}
      if (el.dataset.pagado) extra.pagado = true
      const seg = document.getElementById('seguimiento')
      if (seg) extra.seguimiento = seg.value.trim()
      LB.cambiarEstado(r[1], el.dataset.e, extra)
      avisar(el.dataset.e === 'enviado' ? 'Hecho. La clienta tiene el correo con el envío.' : el.dataset.e === 'listo_recoger' ? 'Hecho. La clienta tiene el correo: ya puede venir.' : 'Hecho.')
    }
    if (acc === 'cancelar') {
      const pagado = (LB.pedido(r[1]) || {}).pagado
      if (dosVeces(el, pagado ? 'Está pagado: pulsa otra vez y devuélvele el dinero' : 'Pulsa otra vez para cancelarlo')) { LB.cambiarEstado(r[1], 'cancelado'); avisar(pagado ? 'Cancelado. Devuélvele el dinero desde el TPV del banco (o PayPal).' : 'Pedido cancelado. Las prendas vuelven al stock.') }
    }
    if (acc === 'stock') {
      LB.cambiarStock([{ h: r[1], id: el.dataset.id, delta: Number(el.dataset.d) }])
    }
    if (acc === 'guardar-precio') {
      const v = Number(String(document.getElementById('precio').value).replace(',', '.'))
      if (!(v > 0)) return avisar('Pon un precio válido.')
      const ps = LB.prendas()
      const p = ps.find((x) => x.h === r[1])
      p.vars.forEach((x) => { x.p = Math.round(v * 100) / 100 })
      LB.guardarPrendas(ps)
      avisar('Precio guardado.')
    }
    if (acc === 'quitar-foto') { leerNueva(); borrador().fotos.splice(Number(el.dataset.i), 1); pintar() }
    if (acc === 'publicar') publicarNueva()
    if (acc === 'guardar-ajustes') guardarAjustes()
    if (acc === 'reiniciar') {
      if (dosVeces(el, 'Pulsa otra vez para borrarlo todo')) { LB.reiniciar(); sessionStorage.setItem('lb-panel-dentro', '1'); avisar('Muestra como nueva.'); ir('/pedidos') }
    }
  })
  app.addEventListener('change', async (ev) => {
    const el = ev.target
    const acc = el.dataset.acc
    const r = ruta()
    if (acc === 'visible' || acc === 'coleccion') {
      const ps = LB.prendas()
      const p = ps.find((x) => x.h === r[1])
      if (acc === 'visible') p.visible = el.checked
      else p.cols = el.checked ? [...new Set([...p.cols, el.dataset.v])] : p.cols.filter((c) => c !== el.dataset.v)
      LB.guardarPrendas(ps)
      avisar(acc === 'visible' ? (el.checked ? 'Ya se ve en la tienda.' : 'Oculta: no se ve en la tienda.') : 'Guardado.')
    }
    if (acc === 'pago') {
      const a = LB.ajustes()
      a.pagos[el.dataset.v] = el.checked
      // siempre tiene que quedar al menos una forma de pago para la clienta
      if (!Object.values(a.pagos).some(Boolean)) { el.checked = true; avisar('Deja al menos una forma de pago encendida.'); return }
      LB.guardarAjustes(a)
    }
    if (acc === 'fotos') {
      leerNueva()
      const n = borrador()
      for (const f of [...el.files].slice(0, 8 - n.fotos.length)) {
        try { n.fotos.push(await reducirFoto(f)) } catch (e) { avisar('Esa foto no se ha podido abrir.') }
      }
      pintar()
    }
  })
  app.addEventListener('input', (ev) => {
    if (ev.target.dataset.acc === 'buscar') {
      buscar = ev.target.value
      const q = buscar.trim().toLowerCase()
      let ps = LB.prendas()
      if (q) ps = ps.filter((p) => p.t.toLowerCase().includes(q))
      if (filtroPrendas === 'agotadas') ps = ps.filter((p) => LB.stockTotal(p) === 0)
      if (filtroPrendas === 'pocas') ps = ps.filter((p) => p.vars.some((v) => v.s > 0 && v.s <= 1))
      if (filtroPrendas === 'ocultas') ps = ps.filter((p) => p.visible === false)
      document.getElementById('lista-prendas').innerHTML = listaPrendas(ps)
    }
  })

  pintar()
})()
