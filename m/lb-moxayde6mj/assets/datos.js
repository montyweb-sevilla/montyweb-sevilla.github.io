/* La Boutique · tienda de MUESTRA.
   Todo se guarda en este navegador (localStorage): prendas, stock, carrito, pedidos y correos.
   En la tienda de verdad, lo mismo va a una base de datos (Firebase) y el pago, a la pasarela del banco o de Stripe. */
(function () {
  const K = {
    prendas: 'lb-prendas-v1', pedidos: 'lb-pedidos-v1', correos: 'lb-correos-v1',
    ajustes: 'lb-ajustes-v1', carrito: 'lb-carrito-v1', numero: 'lb-numero-v1', version: 'lb-catalogo-version',
  }
  // Si cambia el catálogo de la muestra, quien ya entró antes recibe el nuevo (se pierde el stock tocado a mano)
  const VERSION_CATALOGO = '20261217'
  // Un pedido con pago por internet que no se paga en 30 minutos se da por no pagado y sus prendas vuelven
  const MINUTOS_PARA_PAGAR = 30
  const leer = (k, def) => {
    try {
      const v = JSON.parse(localStorage.getItem(k))
      return v === null || v === undefined ? def : v
    } catch (e) {
      return def
    }
  }
  const guardar = (k, v) => {
    localStorage.setItem(k, JSON.stringify(v))
    avisar()
  }

  const AJUSTES = {
    envio: 6.99,
    envioGratisDesde: 0, // 0 = nunca gratis (como ahora en su Shopify)
    plazoEnvio: '3 a 5 días laborables',
    recogida: true,
    pagos: { tarjeta: true, bizum: true, paypal: true, transferencia: true, tienda: true },
    iban: 'ES00 0000 0000 0000 0000 0000 (ejemplo)',
    tienda: {
      nombre: 'La Boutique',
      correo: 'boutiquedelpeque@hotmail.com',
      whatsapp: '34655881489',
      telefono: '655 88 14 89',
      telefono2: '658 96 34 80',
      direccion: 'Av. de la Libertad, 5 · Pasaje La Bodega, local 5',
      pueblo: '41980 La Algaba (Sevilla)',
      horario: 'Lunes a viernes · 9:00–14:00 y 17:30–21:00',
    },
  }

  const eurFmt = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' })
  const eur = (n) => eurFmt.format(Math.round((n || 0) * 100) / 100)
  const ahora = () => new Date().toISOString()
  const copia = (x) => JSON.parse(JSON.stringify(x))

  /* ── avisos de cambios (también entre pestañas: tienda y panel abiertos a la vez) ── */
  const oyentes = new Set()
  function avisar() {
    oyentes.forEach((f) => {
      try { f() } catch (e) { console.error(e) }
    })
  }
  window.addEventListener('storage', (e) => {
    if (e.key && e.key.startsWith('lb-')) avisar()
  })

  /* ── prendas y stock ── */
  function prendas() {
    let p = leer(K.prendas, null)
    if (!p || leer(K.version, '') !== VERSION_CATALOGO) {
      p = copia(window.CATALOGO.prendas)
      localStorage.setItem(K.prendas, JSON.stringify(p))
      localStorage.setItem(K.version, JSON.stringify(VERSION_CATALOGO))
    }
    return p
  }
  const guardarPrendas = (p) => guardar(K.prendas, p)
  const prenda = (h) => prendas().find((x) => x.h === h)
  const stockTotal = (p) => p.vars.reduce((n, v) => n + (v.s || 0), 0)
  const precioDesde = (p) => Math.min(...p.vars.map((v) => v.p))
  const variante = (p, id) => p.vars.find((v) => v.id === id)
  const nombreVariante = (p, v) => v.o.filter(Boolean).join(' · ')

  function cambiarStock(cambios) {
    // cambios: [{h, id, delta}]
    const p = prendas()
    cambios.forEach(({ h, id, delta }) => {
      const x = p.find((y) => y.h === h)
      const v = x && variante(x, id)
      if (v) v.s = Math.max(0, (v.s || 0) + delta)
    })
    guardarPrendas(p)
  }

  /* ── ajustes ── */
  function ajustes() {
    const a = leer(K.ajustes, null)
    if (!a) return copia(AJUSTES)
    return { ...copia(AJUSTES), ...a, pagos: { ...AJUSTES.pagos, ...(a.pagos || {}) }, tienda: { ...AJUSTES.tienda, ...(a.tienda || {}) } }
  }
  const guardarAjustes = (a) => guardar(K.ajustes, a)
  function gastosEnvio(subtotal, entrega) {
    if (entrega !== 'envio') return 0
    const a = ajustes()
    if (a.envioGratisDesde > 0 && subtotal >= a.envioGratisDesde) return 0
    return a.envio
  }

  /* ── carrito ── */
  const carrito = () => leer(K.carrito, [])
  const guardarCarrito = (c) => guardar(K.carrito, c)
  function lineasCarrito() {
    // Une cada línea con su prenda; las que ya no existen o se agotaron se marcan
    return carrito()
      .map((l) => {
        const p = prenda(l.h)
        const v = p && variante(p, l.id)
        return p && v ? { ...l, p, v, max: v.s, ok: p.visible !== false && v.s >= l.n } : null
      })
      .filter(Boolean)
  }
  function anadir(h, id, n) {
    const c = carrito()
    const p = prenda(h)
    const v = p && variante(p, id)
    if (!v) return 0
    const l = c.find((x) => x.h === h && x.id === id)
    const ya = l ? l.n : 0
    const cabe = Math.max(0, Math.min(n, v.s - ya))
    if (!cabe) return 0
    if (l) l.n += cabe
    else c.push({ h, id, n: cabe })
    guardarCarrito(c)
    return cabe
  }
  function cantidad(h, id, n) {
    let c = carrito()
    const l = c.find((x) => x.h === h && x.id === id)
    if (!l) return
    const v = variante(prenda(h), id)
    l.n = Math.max(0, Math.min(n, v ? v.s : n))
    c = c.filter((x) => x.n > 0)
    guardarCarrito(c)
  }
  const unidadesCarrito = () => carrito().reduce((n, l) => n + l.n, 0)

  /* ── pedidos ── */
  const pedidos = () => leer(K.pedidos, [])
  const guardarPedidos = (p) => guardar(K.pedidos, p)
  const pedido = (id) => pedidos().find((x) => x.id === id)

  const ESTADOS = {
    esperando_pago: { t: 'Esperando el pago', c: 'gris' },
    pago_fallido: { t: 'Pago no hecho', c: 'rojo' },
    pendiente_transferencia: { t: 'Falta la transferencia', c: 'ambar' },
    por_preparar: { t: 'Por preparar', c: 'azul' },
    preparado: { t: 'Preparado', c: 'violeta' },
    enviado: { t: 'Enviado', c: 'verde' },
    listo_recoger: { t: 'Listo para recoger', c: 'violeta' },
    recogido: { t: 'Recogido', c: 'verde' },
    cancelado: { t: 'Cancelado', c: 'rojo' },
  }
  const METODOS = {
    tarjeta: 'Tarjeta',
    bizum: 'Bizum',
    paypal: 'PayPal',
    transferencia: 'Transferencia',
    tienda: 'Pago en la tienda al recoger',
  }

  function crearPedido({ cliente, entrega, direccion, metodo, nota }) {
    const lineas = lineasCarrito()
    if (!lineas.length) throw new Error('La cesta está vacía.')
    const sinStock = lineas.find((l) => !l.ok)
    if (sinStock) throw new Error(`De «${sinStock.p.t}» ya no quedan tantas unidades. Revisa la cesta.`)
    const subtotal = lineas.reduce((s, l) => s + l.v.p * l.n, 0)
    const envio = gastosEnvio(subtotal, entrega)
    const num = leer(K.numero, 1000) + 1
    localStorage.setItem(K.numero, JSON.stringify(num))
    const online = ['tarjeta', 'bizum', 'paypal'].includes(metodo)
    const p = {
      id: 'P' + num,
      num,
      fecha: ahora(),
      cliente,
      entrega,
      direccion: entrega === 'envio' ? direccion : null,
      metodo,
      nota: nota || '',
      lineas: lineas.map((l) => ({
        h: l.h, id: l.id, n: l.n, t: l.p.t, var: nombreVariante(l.p, l.v), p: l.v.p,
        foto: l.v.img || l.p.fotos[0] || null,
      })),
      subtotal,
      envio,
      total: subtotal + envio,
      estado: online ? 'esperando_pago' : metodo === 'transferencia' ? 'pendiente_transferencia' : 'por_preparar',
      pagado: false,
      historial: [{ f: ahora(), e: 'creado' }],
      seguimiento: '',
    }
    // Las prendas se apartan al hacer el pedido (si el pago falla, vuelven)
    cambiarStock(p.lineas.map((l) => ({ h: l.h, id: l.id, delta: -l.n })))
    const todos = pedidos()
    todos.unshift(p)
    guardarPedidos(todos)
    guardarCarrito([])
    if (!online) window.LBCorreos.pedidoNuevo(p)
    return p
  }

  /** info (opcional): lo que devuelve el banco, p. ej. { via: 'Redsys (pruebas)', autorizacion: '123456' }. */
  function resultadoPago(id, ok, info) {
    const todos = pedidos()
    const p = todos.find((x) => x.id === id)
    if (!p || p.estado !== 'esperando_pago') return p
    if (info) p.pago = info
    if (ok) {
      p.estado = 'por_preparar'
      p.pagado = true
      p.historial.push({ f: ahora(), e: 'pagado' })
    } else {
      p.estado = 'pago_fallido'
      p.historial.push({ f: ahora(), e: 'pago_fallido' })
      cambiarStock(p.lineas.map((l) => ({ h: l.h, id: l.id, delta: l.n })))
    }
    guardarPedidos(todos)
    if (ok) window.LBCorreos.pedidoNuevo(p)
    return p
  }

  /** Guarda con qué número de operación y qué importe se mandó al banco, para comprobar su respuesta. Sin repintar. */
  function guardarIntento(id, orden, importe) {
    const todos = pedidos()
    const p = todos.find((x) => x.id === id)
    if (!p) return
    p.redsys = { orden, importe }
    localStorage.setItem(K.pedidos, JSON.stringify(todos))
  }

  /** Los pedidos que llevan más de 30 minutos esperando el pago se dan por no pagados y su stock vuelve. */
  function caducarPendientes() {
    const todos = pedidos()
    const limite = Date.now() - MINUTOS_PARA_PAGAR * 60000
    const viejos = todos.filter((p) => p.estado === 'esperando_pago' && Date.parse(p.fecha) < limite)
    if (!viejos.length) return
    viejos.forEach((p) => {
      p.estado = 'pago_fallido'
      p.historial.push({ f: ahora(), e: 'sin_pagar_30' })
    })
    localStorage.setItem(K.pedidos, JSON.stringify(todos))
    cambiarStock(viejos.flatMap((p) => p.lineas.map((l) => ({ h: l.h, id: l.id, delta: l.n }))))
  }

  function cambiarEstado(id, estado, extra = {}) {
    const todos = pedidos()
    const p = todos.find((x) => x.id === id)
    if (!p) return
    const antes = p.estado
    if (estado === 'cancelado' && antes !== 'cancelado' && antes !== 'pago_fallido') {
      cambiarStock(p.lineas.map((l) => ({ h: l.h, id: l.id, delta: l.n })))
    }
    if (extra.pagado) p.pagado = true
    if (extra.seguimiento !== undefined) p.seguimiento = extra.seguimiento
    p.estado = estado
    p.historial.push({ f: ahora(), e: estado })
    guardarPedidos(todos)
    if (estado === 'enviado') window.LBCorreos.enviado(p)
    if (estado === 'listo_recoger') window.LBCorreos.listoRecoger(p)
    if (estado === 'cancelado') window.LBCorreos.cancelado(p)
  }

  /* ── correos (en la muestra no salen: se guardan para enseñarlos) ── */
  const correos = () => leer(K.correos, [])
  function guardarCorreo(c) {
    const todos = correos()
    todos.unshift({ ...c, id: 'C' + Date.now() + Math.floor(Math.random() * 1000), fecha: ahora() })
    guardar(K.correos, todos.slice(0, 200))
  }

  function reiniciar() {
    Object.values(K).forEach((k) => localStorage.removeItem(k))
    avisar()
  }

  window.LB = {
    eur, ahora, ajustes, guardarAjustes, gastosEnvio,
    colecciones: () => window.CATALOGO.colecciones,
    prendas, guardarPrendas, prenda, stockTotal, precioDesde, variante, nombreVariante, cambiarStock,
    carrito, lineasCarrito, anadir, cantidad, unidadesCarrito, vaciarCarrito: () => guardarCarrito([]),
    pedidos, pedido, crearPedido, resultadoPago, guardarIntento, caducarPendientes, MINUTOS_PARA_PAGAR, cambiarEstado, ESTADOS, METODOS,
    correos, guardarCorreo, reiniciar,
    alCambiar: (f) => { oyentes.add(f); return () => oyentes.delete(f) },
  }
  caducarPendientes()
  setInterval(caducarPendientes, 60000)
})()
