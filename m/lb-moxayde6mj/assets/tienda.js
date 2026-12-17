/* La Boutique · la tienda (muestra). Una sola página con rutas por # para que funcione en cualquier dirección. */
(function () {
  const LB = window.LB
  const app = document.getElementById('app')
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
  const eur = LB.eur
  const img = (u, w) => (!u ? '' : u.startsWith('data:') ? u : `${u}?width=${w}`)
  // Fotos nítidas en móviles con pantalla de alta densidad (las de data: no llevan srcset: su coma lo rompe)
  const srcset = (u, ws, sizes) => (!u || u.startsWith('data:') ? '' : `srcset="${ws.map((w) => `${img(u, w)} ${w}w`).join(', ')}" sizes="${sizes}"`)
  const ICONO = {
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    cesta: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M6 8h12l-1 12H7L6 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
    cerrar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    volver: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M15 5l-7 7 7 7"/></svg>',
    wa: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7a2.8 2.8 0 0 0 1.8-1.3 2.3 2.3 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3z"/></svg>',
  }
  // Provincia según las dos primeras cifras del código postal
  const PROV_CP = { '01': 'Álava', '02': 'Albacete', '03': 'Alicante', '04': 'Almería', '05': 'Ávila', '06': 'Badajoz', '08': 'Barcelona', '09': 'Burgos', 10: 'Cáceres', 11: 'Cádiz', 12: 'Castellón', 13: 'Ciudad Real', 14: 'Córdoba', 15: 'La Coruña', 16: 'Cuenca', 17: 'Girona', 18: 'Granada', 19: 'Guadalajara', 20: 'Gipuzkoa', 21: 'Huelva', 22: 'Huesca', 23: 'Jaén', 24: 'León', 25: 'Lleida', 26: 'La Rioja', 27: 'Lugo', 28: 'Madrid', 29: 'Málaga', 30: 'Murcia', 31: 'Navarra', 32: 'Ourense', 33: 'Asturias', 34: 'Palencia', 36: 'Pontevedra', 37: 'Salamanca', 39: 'Cantabria', 40: 'Segovia', 41: 'Sevilla', 42: 'Soria', 43: 'Tarragona', 44: 'Teruel', 45: 'Toledo', 46: 'Valencia', 47: 'Valladolid', 48: 'Bizkaia', 49: 'Zamora', 50: 'Zaragoza' }
  const ORDEN_TALLAS = ['XXS', 'XS', 'XS-S', 'S', 'S-M', 'M', 'M-L', 'L', 'L-XL', 'XL', 'XL-2XL', 'XXL', '2XL', '2X', '2XL-3XL', 'XXXL', '3XL', '3X', '4XL', '5XL']
  const pesoTalla = (t) => { const u = String(t).trim().toUpperCase(); const i = ORDEN_TALLAS.indexOf(u); if (i >= 0) return i; const n = parseFloat(u); return isNaN(n) ? 1000 : 100 + n }
  const PROVINCIAS = ['Álava', 'Albacete', 'Alicante', 'Almería', 'Asturias', 'Ávila', 'Badajoz', 'Barcelona', 'Burgos', 'Cáceres', 'Cádiz', 'Cantabria', 'Castellón', 'Ciudad Real', 'Córdoba', 'Cuenca', 'Girona', 'Granada', 'Guadalajara', 'Gipuzkoa', 'Huelva', 'Huesca', 'Jaén', 'La Coruña', 'La Rioja', 'León', 'Lleida', 'Lugo', 'Madrid', 'Málaga', 'Murcia', 'Navarra', 'Ourense', 'Palencia', 'Pontevedra', 'Salamanca', 'Segovia', 'Sevilla', 'Soria', 'Tarragona', 'Teruel', 'Toledo', 'Valencia', 'Valladolid', 'Bizkaia', 'Zamora', 'Zaragoza']

  // la zona de avisos existe desde el principio, para que el lector de pantalla los lea
  if (!document.querySelector('.toast')) { const z = document.createElement('div'); z.className = 'toast'; z.setAttribute('role', 'status'); document.body.appendChild(z) }

  /* ── estado de la página ── */
  let menuAbierto = false
  let hoja = null // 'filtros' | {tipo:'anadido', ...} | {tipo:'correo', id}
  const filtros = {} // por colección: {tallas:[], colores:[], max:0, disp:false, orden:'nuevo'}
  const seleccion = {} // por prenda: [valores]
  let pago = { entrega: 'envio', metodo: '', datos: {}, errores: {}, acepta: false, errorGeneral: '' }

  const ruta = () => (location.hash.replace(/^#/, '') || '/').split('/').filter(Boolean)
  const ir = (h) => { location.hash = h }
  let tostada = null
  function avisar(t) {
    clearTimeout(tostada)
    let el = document.querySelector('.toast')
    if (!el) { el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el) }
    el.textContent = t
    tostada = setTimeout(() => { el.textContent = '' }, 2600)
  }

  /* ── piezas comunes ── */
  function cabecera(conColecciones, actual) {
    const n = LB.unidadesCarrito()
    const cols = LB.colecciones()
    return `
      <div class="muestra"><b>Muestra</b> · pagos de prueba: no se cobra nada</div>
      <div class="anuncio">Envíos a toda la península · Recogida gratis en tienda</div>
      <header class="cabecera">
        <div class="fila">
          <button class="icono-btn" data-acc="menu" aria-label="Abrir el menú">${ICONO.menu}</button>
          <a class="logo" href="#/" aria-label="La Boutique, inicio"><img src="https://laboutiquejoven.es/cdn/shop/files/logo-v2.png?width=320" alt="La Boutique" onerror="this.replaceWith(Object.assign(document.createElement('span'),{textContent:'La Boutique'}))"></a>
          <a class="icono-btn" href="#/cesta" aria-label="Cesta, ${n} prendas">${ICONO.cesta}${n ? `<span class="burbuja">${n}</span>` : ''}</a>
        </div>
        ${conColecciones ? `<div class="cols-marco"><nav class="cols" aria-label="Colecciones">${cols.map((c) => `<a class="chip" href="#/c/${c.h}" draggable="false" ${c.h === actual ? 'aria-current="page"' : ''}>${esc(c.t)}</a>`).join('')}</nav></div>` : ''}
      </header>`
  }

  function menuLateral() {
    if (!menuAbierto) return ''
    return `<div class="velo" data-acc="cerrar-menu"></div>
      <nav class="lateral" role="dialog" aria-modal="true" aria-label="Menú">
        <div style="display:flex;justify-content:flex-end;padding:0 8px"><button class="icono-btn" data-acc="cerrar-menu" aria-label="Cerrar el menú">${ICONO.cerrar}</button></div>
        <div class="tit">Comprar</div>
        ${LB.colecciones().map((c) => `<a href="#/c/${c.h}">${esc(c.t)}</a>`).join('')}
        <div class="tit">La tienda</div>
        <a href="#/info/sobre">Sobre nosotras</a><a href="#/info/contacto">Contacto y horario</a>
        <a href="#/info/envios">Envíos y devoluciones</a><a href="#/info/tallas">Guía de tallas</a><a href="#/info/preguntas">Preguntas frecuentes</a>
      </nav>`
  }

  function pie() {
    const t = LB.ajustes().tienda
    return `<footer class="pie"><div class="dentro">
      <div><h3>La tienda</h3><p>${esc(t.direccion)}</p><p>${esc(t.pueblo)}</p><p>${esc(t.horario)}</p>
        <a href="https://wa.me/${t.whatsapp}" target="_blank" rel="noopener">WhatsApp ${esc(t.telefono)}</a><a href="tel:+34${t.telefono2.replace(/\s/g, '')}">Teléfono ${esc(t.telefono2)}</a></div>
      <div><h3>Ayuda</h3><a href="#/info/envios">Envíos y devoluciones</a><a href="#/info/tallas">Guía de tallas</a><a href="#/info/preguntas">Preguntas frecuentes</a><a href="#/info/contacto">Contacto</a></div>
      <div><h3>Legal</h3><a href="#/info/aviso-legal">Aviso legal</a><a href="#/info/privacidad">Política de privacidad</a><a href="#/info/condiciones">Condiciones de compra</a><a href="#/info/cookies">Cookies</a></div>
    </div><p class="firma">Tienda online · Monty</p></footer>`
  }

  const botonWa = () => `<a class="wa-flota" href="https://wa.me/${LB.ajustes().tienda.whatsapp}?text=${encodeURIComponent('Hola, tengo una duda de la tienda online')}" target="_blank" rel="noopener" aria-label="Escribir por WhatsApp">${ICONO.wa}</a>`

  function tarjeta(p, i = 99) {
    const agotada = LB.stockTotal(p) === 0
    const precios = [...new Set(p.vars.map((v) => v.p))]
    return `<a class="tarjeta ${agotada ? 'agotada' : ''}" href="#/p/${p.h}">
      <div class="foto">${p.fotos[0] ? `<img src="${img(p.fotos[0], 420)}" ${srcset(p.fotos[0], [420, 840], '(min-width: 1040px) 25vw, (min-width: 720px) 33vw, 50vw')} alt="${esc(p.t)}" ${i < 4 ? '' : 'loading="lazy"'} width="420" height="560">` : ''}
        ${agotada ? '<span class="etiqueta agotado">Agotado</span>' : ''}</div>
      <div class="nombre">${esc(p.t)}</div>
      <div class="precio">${precios.length > 1 ? 'Desde ' : ''}${eur(LB.precioDesde(p))}</div></a>`
  }

  /* ── inicio ── */
  function inicio() {
    const ps = LB.prendas().filter((p) => p.visible !== false)
    const disponibles = ps.filter((p) => LB.stockTotal(p) > 0)
    const fotos = disponibles.slice(0, 3).map((p) => `<img src="${img(p.fotos[0], 360)}" alt="${esc(p.t)}" width="360" height="480">`).join('')
    return `${cabecera(true)}${menuLateral()}<main>
      <section class="portada"><div class="fotos">${fotos}</div>
        <div class="texto"><h1>Nueva colección de ${['invierno', 'invierno', 'primavera', 'primavera', 'primavera', 'verano', 'verano', 'verano', 'otoño', 'otoño', 'otoño', 'invierno'][new Date().getMonth()]}</h1><p>Prendas desde ${eur(Math.min(...ps.map(LB.precioDesde)))}. Cada semana entra algo nuevo en la tienda de La Algaba.</p>
        <a class="btn negro" href="#/c/novedades">Ver las novedades</a></div></section>
      <div class="titulo-pagina"><h2 style="font-size:22px">Lo último que ha entrado</h2><a href="#/c/novedades" class="contador">Ver todo</a></div>
      <div class="rejilla">${disponibles.slice(0, 8).map(tarjeta).join('')}</div>
      <div class="info-envio" style="margin-top:28px"><p><b>¿Dudas con la talla?</b> Escríbenos por WhatsApp al ${esc(LB.ajustes().tienda.telefono)}: te decimos cómo sienta cada prenda.</p>
      <p style="margin:0">Envío a casa en ${esc(LB.ajustes().plazoEnvio)} o recogida gratis en la tienda.</p></div>
    </main>${pie()}${botonWa()}`
  }

  /* ── colección ── */
  function filtroDe(h) {
    return (filtros[h] = filtros[h] || { tallas: [], colores: [], max: 0, disp: false, orden: 'nuevo' })
  }
  function valoresDe(ps, nombre) {
    const s = new Set()
    ps.forEach((p) => {
      const i = p.opts.findIndex((o) => o.n === nombre)
      if (i >= 0) p.opts[i].v.forEach((v) => s.add(v))
    })
    return [...s]
  }
  function pasaFiltro(p, f) {
    const it = p.opts.findIndex((o) => o.n === 'Talla')
    const ic = p.opts.findIndex((o) => o.n === 'Color')
    if (f.disp && LB.stockTotal(p) === 0) return false
    if (f.max && LB.precioDesde(p) > f.max) return false
    if (f.tallas.length || f.colores.length) {
      return p.vars.some(
        (v) =>
          (!f.disp || v.s > 0) &&
          (!f.tallas.length || (it >= 0 && f.tallas.includes(v.o[it]))) &&
          (!f.colores.length || (ic >= 0 && f.colores.some((c) => (v.o[ic] || '').toLowerCase() === c.toLowerCase())))
      )
    }
    return true
  }
  function prendasDe(h) {
    return LB.prendas().filter((p) => p.visible !== false && (h === 'todo' || p.cols.includes(h)))
  }
  function coleccion(h) {
    const col = LB.colecciones().find((c) => c.h === h) || { h: 'todo', t: 'Todo' }
    const f = filtroDe(h)
    let ps = prendasDe(h).filter((p) => pasaFiltro(p, f))
    if (f.orden === 'barato') ps = [...ps].sort((a, b) => LB.precioDesde(a) - LB.precioDesde(b))
    if (f.orden === 'caro') ps = [...ps].sort((a, b) => LB.precioDesde(b) - LB.precioDesde(a))
    // Las agotadas, al final (como en su tienda)
    ps = [...ps].sort((a, b) => (LB.stockTotal(a) === 0) - (LB.stockTotal(b) === 0))
    const activos = f.tallas.length + f.colores.length + (f.max ? 1 : 0) + (f.disp ? 1 : 0)
    return `${cabecera(true, h)}${menuLateral()}<main>
      <div class="titulo-pagina"><h1>${esc(col.t)}</h1><span class="contador">${ps.length} ${ps.length === 1 ? 'prenda' : 'prendas'}</span></div>
      <div class="barra-filtros">
        <button class="btn peq" data-acc="abrir-filtros">Filtrar${activos ? ` (${activos})` : ''}</button>
        <label class="oculto" for="orden">Ordenar</label>
        <select id="orden" class="btn peq" data-acc="orden" style="flex:1">
          <option value="nuevo" ${f.orden === 'nuevo' ? 'selected' : ''}>Lo más nuevo</option>
          <option value="barato" ${f.orden === 'barato' ? 'selected' : ''}>Precio: de menos a más</option>
          <option value="caro" ${f.orden === 'caro' ? 'selected' : ''}>Precio: de más a menos</option>
        </select>
      </div>
      ${ps.length ? `<div class="rejilla">${ps.map(tarjeta).join('')}</div>` : `<div class="vacio"><p>No hay prendas con esos filtros.</p><button class="btn" data-acc="quitar-filtros">Quitar los filtros</button></div>`}
    </main>${pie()}${botonWa()}${hoja === 'filtros' ? hojaFiltros(h) : ''}`
  }
  function hojaFiltros(h) {
    const f = filtroDe(h)
    const ps = prendasDe(h)
    const tallas = valoresDe(ps, 'Talla').sort((a, b) => pesoTalla(a) - pesoTalla(b) || a.localeCompare(b, 'es'))
    const colores = [...new Set(valoresDe(ps, 'Color').map((c) => c.trim().toLowerCase()))].sort((a, b) => a.localeCompare(b, 'es'))
    const ch = (tipo, v, on) => `<button class="valor" aria-pressed="${on}" data-acc="filtro" data-tipo="${tipo}" data-v="${esc(v)}">${esc(v.charAt(0).toUpperCase() + v.slice(1))}</button>`
    return `<div class="velo" data-acc="cerrar-hoja"></div><div class="hoja" role="dialog" aria-modal="true" aria-label="Filtros">
      <h2>Filtrar <button class="icono-btn" data-acc="cerrar-hoja" aria-label="Cerrar">${ICONO.cerrar}</button></h2>
      <label class="check"><input type="checkbox" data-acc="filtro-disp" ${f.disp ? 'checked' : ''}> Solo lo que queda en tienda</label>
      ${tallas.length ? `<div class="grupo"><div class="tit">Talla</div><div class="valores selector" style="display:flex;flex-wrap:wrap;gap:8px">${tallas.map((t) => ch('talla', t, f.tallas.includes(t))).join('')}</div></div>` : ''}
      ${colores.length ? `<div class="grupo"><div class="tit">Color</div><div style="display:flex;flex-wrap:wrap;gap:8px">${colores.map((c) => ch('color', c, f.colores.includes(c))).join('')}</div></div>` : ''}
      <div class="grupo"><div class="tit">Precio máximo</div><div style="display:flex;flex-wrap:wrap;gap:8px">${[10, 15, 20, 0].map((m) => `<button class="valor" aria-pressed="${f.max === m}" data-acc="filtro-max" data-v="${m}">${m ? 'Hasta ' + m + ' €' : 'Cualquiera'}</button>`).join('')}</div></div>
      <div class="acciones"><button class="btn" data-acc="quitar-filtros">Quitar todo</button><button class="btn negro" data-acc="cerrar-hoja">Ver ${prendasDe(h).filter((p) => pasaFiltro(p, f)).length} prendas</button></div>
    </div>`
  }

  /* ── ficha de prenda ── */
  function selDe(p) {
    if (!seleccion[p.h]) {
      const s = p.opts.map((o) => (o.v.length === 1 ? o.v[0] : null))
      const ic = p.opts.findIndex((o) => o.n === 'Color')
      if (ic >= 0 && s[ic] === null) {
        const v = p.vars.find((x) => x.s > 0) || p.vars[0]
        s[ic] = v.o[ic]
      }
      seleccion[p.h] = s
    }
    return seleccion[p.h]
  }
  function hayStock(p, sel, i, valor) {
    return p.vars.some((v) => v.s > 0 && v.o[i] === valor && sel.every((x, j) => j === i || x === null || v.o[j] === x))
  }
  function varianteElegida(p, sel) {
    if (sel.some((x) => x === null)) return null
    return p.vars.find((v) => v.o.every((x, j) => x === sel[j])) || null
  }
  function ficha(h) {
    const p = LB.prenda(h)
    if (!p || p.visible === false) return `${cabecera(false)}${menuLateral()}<main><div class="vacio"><p>Esta prenda ya no está en la tienda.</p><a class="btn" href="#/c/novedades">Ver las novedades</a></div></main>${pie()}`
    const sel = selDe(p)
    const v = varianteElegida(p, sel)
    const agotada = LB.stockTotal(p) === 0
    const fotos = [...new Set([v && v.img, ...p.fotos].filter(Boolean))]
    const precio = v ? v.p : LB.precioDesde(p)
    const enCesta = v ? (LB.carrito().find((l) => l.h === p.h && l.id === v.id) || { n: 0 }).n : 0
    const faltan = p.opts.filter((o, i) => sel[i] === null).map((o) => o.n.toLowerCase())
    return `${cabecera(false)}${menuLateral()}<main>
      <a href="#/c/novedades" data-acc="volver" class="chip" style="margin-top:12px;border:0;padding-left:0">${ICONO.volver.replace('<svg', '<svg width="20" height="20"')} Volver</a>
      <div class="ficha">
        <div class="galeria">${fotos.map((u, i) => `<img src="${img(u, 720)}" ${srcset(u, [720, 1080], '(min-width: 860px) 28vw, (min-width: 600px) 56vw, 86vw')} alt="${esc(p.t)} · foto ${i + 1}" ${i ? 'loading="lazy"' : ''} width="720" height="960">`).join('')}</div>
        <div>
          <h1>${esc(p.t)}</h1>
          <div class="precio">${!v && new Set(p.vars.map((x) => x.p)).size > 1 ? 'Desde ' : ''}${eur(precio)} <span style="font-size:14px;color:var(--suave)">IVA incluido</span></div>
          ${p.opts
            .map(
              (o, i) => `<div class="selector"><div class="tit"><span>${esc(o.n)}${sel[i] ? ': <b style="color:var(--tinta)">' + esc(sel[i]) + '</b>' : ''}</span>${o.n === 'Talla' ? '<a href="#/info/tallas">Guía de tallas</a>' : ''}</div>
              <div class="valores">${o.v
                .map((x) => `<button class="valor" aria-pressed="${sel[i] === x}" data-acc="elegir" data-i="${i}" data-v="${esc(x)}" ${hayStock(p, sel, i, x) ? '' : `disabled aria-disabled="true" title="Agotado" aria-label="${esc(x)}, agotada"`}>${esc(x)}</button>`)
                .join('')}</div></div>`
            )
            .join('')}
          ${v && v.s > 0 && v.s <= 2 ? `<p class="quedan">¡Solo ${v.s === 1 ? 'queda 1' : 'quedan 2'}!</p>` : ''}
          ${v && v.s === 0 ? `<p class="quedan">Esta combinación está agotada.</p>` : ''}
          <div class="acciones">
            <button class="btn negro" data-acc="anadir" ${agotada || !v || v.s === 0 || enCesta >= v.s ? 'disabled' : ''}>${agotada ? 'Agotado' : !v ? 'Elige ' + faltan.join(' y ') : enCesta >= v.s ? 'Ya tienes todas en la cesta' : 'Añadir a la cesta'}</button>
          </div>
          <a class="btn wa ancho" href="https://wa.me/${LB.ajustes().tienda.whatsapp}?text=${encodeURIComponent('Hola, tengo una duda con «' + p.t + '»' + (v ? ' (' + LB.nombreVariante(p, v) + ')' : ''))}" target="_blank" rel="noopener">${ICONO.wa.replace('<svg', '<svg width="22" height="22"')} ¿Dudas con la talla? Pregúntanos</a>
          <div class="info-envio"><p><b>Envío a casa:</b> ${eur(LB.ajustes().envio)}, en ${esc(LB.ajustes().plazoEnvio)} (península).</p><p><b>Recogida en tienda:</b> gratis, en La Algaba. Te avisamos por WhatsApp.</p><p style="margin:0"><a href="#/info/envios">Envíos y devoluciones</a></p></div>
          ${p.d ? `<p class="desc">${esc(p.d)}</p>` : ''}
        </div>
      </div>
    </main>${pie()}${botonWa()}${hoja && hoja.tipo === 'anadido' ? hojaAnadido() : ''}`
  }
  function hojaAnadido() {
    const p = LB.prenda(hoja.h)
    const v = p && LB.variante(p, hoja.id)
    if (!v) return ''
    return `<div class="velo" data-acc="cerrar-hoja"></div><div class="hoja" role="dialog" aria-modal="true" aria-label="Añadido a la cesta">
      <h2>Añadido a la cesta <button class="icono-btn" data-acc="cerrar-hoja" aria-label="Cerrar">${ICONO.cerrar}</button></h2>
      <div class="linea" style="border:0;padding-top:0"><img src="${img(v.img || p.fotos[0], 200)}" alt=""><div><div class="t">${esc(p.t)}</div><div class="v">${esc(LB.nombreVariante(p, v))}</div><div>${eur(v.p)}</div></div></div>
      <div class="acciones"><button class="btn" data-acc="cerrar-hoja">Seguir mirando</button><a class="btn negro" href="#/cesta">Ver la cesta (${LB.unidadesCarrito()})</a></div></div>`
  }

  /* ── cesta ── */
  function cesta() {
    const ls = LB.lineasCarrito()
    if (!ls.length) return `${cabecera(false)}${menuLateral()}<main class="estrecho"><div class="titulo-pagina"><h1>Tu cesta</h1></div><div class="vacio"><p>Tu cesta está vacía.</p><a class="btn negro" href="#/c/novedades">Ver las novedades</a></div></main>${pie()}${botonWa()}`
    const sub = ls.reduce((s, l) => s + l.v.p * l.n, 0)
    const a = LB.ajustes()
    return `${cabecera(false)}${menuLateral()}<main class="estrecho"><div class="titulo-pagina"><h1>Tu cesta</h1><span class="contador">${LB.unidadesCarrito()} ${LB.unidadesCarrito() === 1 ? 'prenda' : 'prendas'}</span></div>
      ${ls
        .map(
          (l) => `<div class="linea"><a href="#/p/${l.h}"><img src="${img(l.v.img || l.p.fotos[0], 200)}" alt="${esc(l.p.t)}"></a><div>
          <div class="t">${esc(l.p.t)}</div><div class="v">${esc(LB.nombreVariante(l.p, l.v))}</div>
          ${!l.ok ? `<p class="error">${l.v.s === 0 ? 'Se ha agotado. Quítala de la cesta.' : 'Solo ' + (l.v.s === 1 ? 'queda 1' : 'quedan ' + l.v.s) + '. Baja la cantidad.'}</p>` : ''}
          <div class="abajo"><div class="cant"><button data-acc="menos" data-h="${l.h}" data-id="${l.id}" aria-label="Una menos">−</button><span>${l.n}</span><button data-acc="mas" data-h="${l.h}" data-id="${l.id}" aria-label="Una más" ${l.n >= l.v.s ? 'disabled' : ''}>+</button></div>
          <b>${eur(l.v.p * l.n)}</b></div>
          <button class="quitar" data-acc="quitar" data-h="${l.h}" data-id="${l.id}">Quitar</button></div></div>`
        )
        .join('')}
      <div class="totales"><div><span>Subtotal</span><span>${eur(sub)}</span></div>
        <div><span>Envío</span><span>${a.recogida ? 'Se elige en el siguiente paso' : eur(LB.gastosEnvio(sub, 'envio'))}</span></div>
        <div class="grande"><span>${a.recogida ? 'Total sin envío' : 'Total'}</span><span>${eur(a.recogida ? sub : sub + LB.gastosEnvio(sub, 'envio'))}</span></div></div>
      ${a.recogida ? `<p style="color:var(--suave);font-size:15px">Envío a casa: ${eur(a.envio)}. Recogida en la tienda: gratis.</p>` : ''}
    </main><div class="pie-fijo"><div class="dentro"><button class="btn negro" data-acc="a-pagar" ${ls.some((l) => !l.ok) ? 'disabled' : ''}>Tramitar pedido</button></div></div>${botonWa()}`
  }

  /* ── pagar ── */
  function campo(nombre, etiqueta, tipo = 'text', extra = '') {
    const v = pago.datos[nombre] || ''
    const e = pago.errores[nombre]
    return `<label class="campo"><span>${etiqueta}</span><input name="${nombre}" type="${tipo}" value="${esc(v)}" ${extra} ${e ? `aria-invalid="true" aria-describedby="err-${nombre}"` : ''}>${e ? `<p class="error" id="err-${nombre}">${esc(e)}</p>` : ''}</label>`
  }
  function pagar() {
    const ls = LB.lineasCarrito()
    if (!ls.length) { setTimeout(() => ir('/cesta')); return '' }
    const a = LB.ajustes()
    const sub = ls.reduce((s, l) => s + l.v.p * l.n, 0)
    if (!a.recogida) pago.entrega = 'envio'
    const envio = LB.gastosEnvio(sub, pago.entrega)
    const metodos = Object.keys(LB.METODOS).filter((m) => a.pagos[m] && (m !== 'tienda' || pago.entrega === 'recogida'))
    if (pago.metodo && !metodos.includes(pago.metodo)) pago.metodo = ''
    const det = {
      tarjeta: 'Visa, Mastercard y Maestro, en la página segura de tu banco',
      bizum: 'Con tu móvil, al momento',
      paypal: 'Con tu cuenta de PayPal',
      transferencia: 'Preparamos el pedido cuando llegue',
      tienda: 'Efectivo, tarjeta o Bizum en la tienda',
    }
    const op = (grupo, valor, titulo, detalle, derecha) => `<label class="opcion ${pago[grupo] === valor ? 'marcada' : ''}"><input type="radio" name="${grupo}" value="${valor}" ${pago[grupo] === valor ? 'checked' : ''} data-acc="radio"><div><div>${titulo}</div><div class="det">${detalle}</div></div>${derecha ? `<span class="der">${derecha}</span>` : ''}</label>`
    return `${cabecera(false)}<main class="estrecho"><div class="titulo-pagina"><h1>Finalizar pedido</h1></div>
      <form id="form-pago" novalidate>
      <section class="caja"><h2>Tus datos</h2>
        ${campo('nombre', 'Nombre y apellidos', 'text', 'autocomplete="name" required')}
        ${campo('email', 'Correo electrónico (te mandamos ahí la confirmación)', 'email', 'autocomplete="email" inputmode="email" required')}
        ${campo('telefono', 'Móvil (te avisamos por WhatsApp)', 'tel', 'autocomplete="tel" inputmode="tel" required')}
      </section>
      <section class="caja"><h2>Entrega</h2>
        ${op('entrega', 'envio', 'Envío a casa', 'Península, en ' + esc(a.plazoEnvio), eur(LB.gastosEnvio(sub, 'envio')))}
        ${a.recogida ? op('entrega', 'recogida', 'Recogida en la tienda', 'La Algaba · normalmente lista en 24 horas', 'Gratis') : ''}
        ${pago.entrega === 'envio' ? `<div style="margin-top:6px">${campo('calle', 'Dirección (calle, número, piso)', 'text', 'autocomplete="street-address"')}
          <div class="dos">${campo('cp', 'Código postal', 'text', 'inputmode="numeric" autocomplete="postal-code" maxlength="5"')}${campo('ciudad', 'Pueblo o ciudad', 'text', 'autocomplete="address-level2"')}</div>
          <p style="color:var(--suave);font-size:15px;margin:0">${PROV_CP[(pago.datos.cp || '').slice(0, 2)] ? 'Provincia: ' + PROV_CP[(pago.datos.cp || '').slice(0, 2)] + '. ' : ''}¿Baleares, Canarias, Ceuta o Melilla? Escríbenos por WhatsApp y lo vemos.</p></div>` : ''}
      </section>
      <section class="caja"><h2>Pago</h2>
        ${metodos.map((m) => op('metodo', m, LB.METODOS[m], det[m])).join('')}
        ${pago.errores.metodo ? `<p class="error" id="err-metodo">${esc(pago.errores.metodo)}</p>` : ''}
        ${campo('nota', 'Nota para la tienda (opcional)')}
      </section>
      <section class="caja"><h2>Resumen</h2>
        ${ls.map((l) => `<div style="display:flex;justify-content:space-between;gap:10px;padding:4px 0"><span>${esc(l.p.t)} <span style="color:var(--suave)">· ${esc(LB.nombreVariante(l.p, l.v))} × ${l.n}</span></span><span>${eur(l.v.p * l.n)}</span></div>`).join('')}
        <div class="totales"><div><span>Envío</span><span>${pago.entrega === 'envio' ? eur(envio) : 'Gratis'}</span></div><div class="grande"><span>Total</span><span>${eur(sub + envio)}</span></div></div>
        <label class="check"><input type="checkbox" name="acepta" ${pago.acepta ? 'checked' : ''} data-acc="acepta"><span>He leído las <a href="#/info/condiciones">condiciones de compra</a> y la <a href="#/info/privacidad">política de privacidad</a>.</span></label>
        ${pago.errores.acepta ? `<p class="error" id="err-acepta">${esc(pago.errores.acepta)}</p>` : ''}
        ${pago.errorGeneral ? `<p class="error" role="alert">${esc(pago.errorGeneral)}</p>` : ''}
      </section>
      </form>
    </main><div class="pie-fijo"><div class="dentro"><button class="btn negro" data-acc="confirmar">${['tarjeta', 'bizum', 'paypal'].includes(pago.metodo) ? 'Pagar ' + eur(sub + envio) : 'Comprar · ' + eur(sub + envio)}</button></div></div>`
  }
  function leerFormulario() {
    const f = document.getElementById('form-pago')
    if (!f) return
    new FormData(f).forEach((v, k) => { if (k !== 'entrega' && k !== 'metodo' && k !== 'acepta') pago.datos[k] = String(v).trim() })
  }
  function confirmar() {
    leerFormulario()
    const d = pago.datos
    const e = {}
    if (!d.nombre || d.nombre.length < 3) e.nombre = 'Escribe tu nombre.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email || '')) e.email = 'Revisa el correo: algo como nombre@gmail.com.'
    if (!/^(\+?34)?[6789]\d{8}$/.test((d.telefono || '').replace(/[\s.-]/g, ''))) e.telefono = 'Pon un teléfono de 9 cifras.'
    if (pago.entrega === 'envio') {
      if (!d.calle || d.calle.length < 5) e.calle = 'Escribe la dirección completa.'
      if (!/^(0[1-9]|[1-4]\d|5[0-2])\d{3}$/.test(d.cp || '') || /^(07|35|38|51|52)/.test(d.cp || '')) e.cp = /^(07|35|38|51|52)/.test(d.cp || '') ? 'A las islas, Ceuta y Melilla: escríbenos por WhatsApp.' : 'Código postal de 5 cifras.'
      if (!d.ciudad) e.ciudad = 'Escribe el pueblo o la ciudad.'
    }
    if (!pago.metodo) e.metodo = 'Elige cómo quieres pagar.'
    if (!pago.acepta) e.acepta = 'Marca la casilla para seguir.'
    pago.errores = e
    pago.errorGeneral = ''
    if (Object.keys(e).length) {
      pintar()
      // el foco va al primer campo con error, y el lector de pantalla lee el aviso
      const primero = document.querySelector('[aria-invalid="true"]') || (e.metodo && document.querySelector('input[name="metodo"]')) || (e.acepta && document.querySelector('input[name="acepta"]'))
      if (primero) { primero.focus({ preventScroll: true }); primero.scrollIntoView({ block: 'center', behavior: 'smooth' }) }
      avisar('Revisa ' + (Object.keys(e).length === 1 ? 'el dato marcado' : 'los ' + Object.keys(e).length + ' datos marcados') + ' en rojo.')
      return
    }
    try {
      const p = LB.crearPedido({
        cliente: { nombre: d.nombre, email: d.email, telefono: d.telefono },
        entrega: pago.entrega,
        direccion: pago.entrega === 'envio' ? { nombre: d.nombre, calle: d.calle, cp: d.cp, ciudad: d.ciudad, provincia: PROV_CP[d.cp.slice(0, 2)] || '' } : null,
        metodo: pago.metodo,
        nota: d.nota,
      })
      const metodo = pago.metodo
      pago = { entrega: pago.entrega, metodo: '', datos: { nombre: d.nombre, email: d.email, telefono: d.telefono }, errores: {}, acepta: false, errorGeneral: '' }
      ir(['tarjeta', 'bizum', 'paypal'].includes(metodo) ? '/pago/' + p.id : '/pedido/' + p.id)
    } catch (err) {
      pago.errorGeneral = err.message
      pintar()
    }
  }

  /* ── pago con tarjeta en la página del banco (Redsys, modo de prueba) ── */
  function pagoBanco(p) {
    const t = window.LBRedsys.TARJETA_PRUEBA
    return `<div class="muestra"><b>Muestra</b> · pago con el banco en modo de prueba: no se cobra nada</div>
      <div class="pasarela" role="main"><div class="arriba"><small>Pago seguro con tu banco</small>La Boutique · Pedido ${p.num}</div>
      <div class="cuerpo"><div>Importe</div><div class="importe">${eur(p.total)}</div>
        <div style="margin-bottom:12px">Forma de pago: <b>${esc(LB.METODOS[p.metodo])}</b></div>
        <p style="margin:0 0 12px">Se abre la página de pago de Redsys, el sistema de los bancos españoles, en su modo de prueba.</p>
        <div class="aviso">Usa la tarjeta de prueba de Redsys: <b style="white-space:nowrap">${t.numero}</b>, caduca <b>${t.caduca}</b>, código <b>${t.cvv}</b>. Después, en «Simulador de autenticación», elige «Autenticación con éxito». Una tarjeta de verdad no funciona aquí.</div>
        <button class="btn negro" data-acc="banco-ir" data-id="${p.id}">Ir a pagar con el banco</button>
        <button class="btn" data-acc="pago-ko" data-id="${p.id}">Volver sin pagar</button>
      </div></div>`
  }

  /** Al volver de la página del banco: ?pago=ok|ko&pedido=P1001 (y la respuesta firmada de Redsys, si la manda). */
  async function vueltaDelBanco() {
    const q = new URLSearchParams(location.search)
    const res = q.get('pago')
    const id = q.get('pedido')
    if (!res || !id) return
    const p = LB.pedido(id)
    const info = { via: 'Redsys, modo de prueba' }
    const mp = q.get('Ds_MerchantParameters')
    const firma = q.get('Ds_Signature')
    // Sin respuesta firmada del banco no se cambia nada: el pedido sigue esperando el pago.
    if (p && mp && firma && window.LBRedsys) {
      const v = await window.LBRedsys.comprobarVuelta(mp, firma)
      let ok = false
      if (v.ok && v.datos) {
        const r = parseInt(v.datos.Ds_Response, 10)
        const deEste = p.redsys && v.datos.Ds_Order === p.redsys.orden && parseInt(v.datos.Ds_Amount, 10) === p.redsys.importe
        ok = deEste && r >= 0 && r <= 99
        if (ok && v.datos.Ds_AuthorisationCode && v.datos.Ds_AuthorisationCode.trim()) info.autorizacion = v.datos.Ds_AuthorisationCode.trim()
      }
      LB.resultadoPago(id, ok, info)
    }
    history.replaceState(null, '', location.pathname + '#/pedido/' + encodeURIComponent(id))
    rutaAnterior = location.hash
  }

  /* ── pasarela simulada para Bizum y PayPal (Redsys no publica un Bizum de pruebas) ── */
  function pasarela(id) {
    const p = LB.pedido(id)
    if (!p) return `${cabecera(false)}<main><div class="vacio"><p>No encuentro ese pedido.</p></div></main>`
    if (p.estado !== 'esperando_pago') { setTimeout(() => ir('/pedido/' + id)); return '' }
    if (p.metodo === 'tarjeta' && window.LBRedsys) return pagoBanco(p)
    return `<div class="muestra"><b>Pasarela de prueba</b> · en la de verdad, la del banco</div>
      <div class="pasarela" role="main"><div class="arriba"><small>Pago seguro · modo de prueba</small>La Boutique · Pedido ${p.num}</div>
      <div class="cuerpo"><div>Importe</div><div class="importe">${eur(p.total)}</div>
        <div style="margin-bottom:12px">Forma de pago: <b>${esc(LB.METODOS[p.metodo])}</b></div>
        <div class="aviso">Esto es una prueba: no se pide nada y no se cobra nada. ${p.metodo === 'bizum' ? 'En la tienda de verdad, aquí se abre la pantalla de Bizum del banco y la clienta lo acepta en su móvil.' : 'En la tienda de verdad, aquí se abre la ventana de PayPal y la clienta entra con su cuenta.'}</div>
        <button class="btn negro" data-acc="pago-ok" data-id="${p.id}">Simular pago correcto</button>
        <button class="btn" data-acc="pago-ko" data-id="${p.id}">Simular pago rechazado</button>
      </div></div>`
  }

  /* ── pedido hecho ── */
  function hecho(id) {
    const p = LB.pedido(id)
    if (!p) return `${cabecera(false)}${menuLateral()}<main><div class="vacio"><p>No encuentro ese pedido en este móvil.</p><a class="btn" href="#/">Volver a la tienda</a></div></main>`
    const t = LB.ajustes().tienda
    if (p.estado === 'esperando_pago') {
      return `${cabecera(false)}${menuLateral()}<main class="estrecho"><div class="gracias"><div class="ok" style="background:var(--crema);color:var(--tinta)">…</div><h1>Falta pagar el pedido ${p.num}</h1>
        <p>Las prendas están apartadas ${LB.MINUTOS_PARA_PAGAR} minutos. Si no se paga, vuelven a la tienda.</p></div>
        <button class="btn negro ancho" data-acc="ir-pagar" data-id="${p.id}" style="margin-bottom:10px">Pagar ${eur(p.total)}</button>
        <button class="btn ancho" data-acc="pago-ko" data-id="${p.id}">Cancelar el pedido</button></main>${pie()}${botonWa()}`
    }
    if (p.estado === 'cancelado') {
      return `${cabecera(false)}${menuLateral()}<main class="estrecho"><div class="gracias"><div class="ok" style="background:#f8e3e2;color:var(--rojo)">×</div><h1>Pedido ${p.num} cancelado</h1>
        <p>${p.pagado ? 'La tienda te devuelve el dinero por el mismo medio con el que pagaste.' : 'No se ha cobrado nada.'} Si tienes alguna duda, escríbenos por WhatsApp.</p></div>
        <a class="btn negro ancho" href="#/">Volver a la tienda</a></main>${pie()}${botonWa()}`
    }
    if (p.estado === 'pago_fallido') {
      return `${cabecera(false)}${menuLateral()}<main class="estrecho"><div class="gracias"><div class="ok" style="background:#f8e3e2;color:var(--rojo)">!</div><h1>El pago no se ha hecho</h1>
        <p>No se ha cobrado nada y las prendas siguen en la tienda. Puedes intentarlo otra vez o pagar de otra forma.</p></div>
        <button class="btn negro ancho" data-acc="reintentar" data-id="${p.id}">Volver a intentarlo</button></main>${pie()}${botonWa()}`
    }
    const corr = LB.correos().find((c) => c.pedido === p.id && c.quien === 'cliente')
    const siguiente =
      p.metodo === 'transferencia'
        ? `<p>Haz la transferencia de <b>${eur(p.total)}</b> a <b>${esc(LB.ajustes().iban)}</b> con el concepto <b>Pedido ${p.num}</b>. En cuanto llegue, lo preparamos.</p>`
        : p.entrega === 'recogida'
          ? `<p>Te avisamos por WhatsApp cuando esté listo para recoger en ${esc(t.direccion)}.${p.metodo === 'tienda' ? ' Lo pagas al recogerlo.' : ''}</p>`
          : `<p>Lo preparamos hoy mismo y te mandamos el número de seguimiento. Llega en ${esc(LB.ajustes().plazoEnvio)}.</p>`
    return `${cabecera(false)}${menuLateral()}<main class="estrecho"><div class="gracias"><div class="ok">✓</div><h1>¡Gracias, ${esc(p.cliente.nombre.split(' ')[0])}!</h1>
      <p>Tu pedido <b>${p.num}</b> está hecho${p.pagado ? ' y pagado' : ''}.${corr ? ` Te hemos mandado la confirmación a <b>${esc(p.cliente.email)}</b>.` : ''}</p></div>
      <section class="caja"><h2>Y ahora</h2>${siguiente}</section>
      <section class="caja"><h2>Tu pedido</h2>${p.lineas.map((l) => `<div style="display:flex;justify-content:space-between;gap:10px;padding:4px 0"><span>${esc(l.t)} <span style="color:var(--suave)">· ${esc(l.var)} × ${l.n}</span></span><span>${eur(l.p * l.n)}</span></div>`).join('')}
        <div class="totales"><div><span>Envío</span><span>${p.entrega === 'envio' ? eur(p.envio) : 'Recogida gratis'}</span></div><div class="grande"><span>Total</span><span>${eur(p.total)}</span></div></div></section>
      ${corr ? `<button class="btn ancho" data-acc="ver-correo" data-id="${corr.id}" style="margin-bottom:10px">Ver el correo que te ha llegado</button>` : ''}
      <a class="btn negro ancho" href="#/">Seguir mirando</a>
      <p style="text-align:center;color:var(--suave);font-size:15px;margin-top:18px">Muestra: el pedido ya está en el <a href="panel/">panel de la tienda</a>.</p>
    </main>${pie()}${botonWa()}${hoja && hoja.tipo === 'correo' ? hojaCorreo(hoja.id) : ''}`
  }
  function hojaCorreo(id) {
    const c = LB.correos().find((x) => x.id === id)
    if (!c) return ''
    return `<div class="velo" data-acc="cerrar-hoja"></div><div class="hoja" role="dialog" aria-modal="true" aria-label="Correo">
      <h2>El correo <button class="icono-btn" data-acc="cerrar-hoja" aria-label="Cerrar">${ICONO.cerrar}</button></h2>
      <div class="correo-cab">Para: ${esc(c.para)}<br>Asunto: ${esc(c.asunto)}</div><div class="correo-vista">${c.html}</div>
      <p style="color:var(--suave);font-size:14px">En la muestra el correo no se manda de verdad: se guarda para enseñarlo.</p></div>`
  }

  /* ── páginas de información (sus textos de siempre) ── */
  function info(cual) {
    const t0 = LB.ajustes().tienda
    const t = Object.fromEntries(Object.entries(t0).map(([k, v]) => [k, esc(v)]))
    const P = window.PAGINAS_INFO(t)
    const pg = P[cual]
    if (!pg) return noExiste()
    return `${cabecera(false)}${menuLateral()}<main class="estrecho"><div class="titulo-pagina"><h1>${esc(pg.t)}</h1></div><div class="texto-info">${pg.html}</div></main>${pie()}${botonWa()}`
  }

  function noExiste() {
    return `${cabecera(true)}${menuLateral()}<main><div class="vacio"><h1 style="font-size:24px">Esta página no existe</h1><p>Puede que el enlace esté mal copiado.</p><a class="btn negro" href="#/">Ir al inicio</a></div></main>${pie()}${botonWa()}`
  }

  /* ── el foco del teclado y del lector de pantalla no se pierde al repintar ── */
  function claveFoco() {
    const a = document.activeElement
    if (!a || a === document.body || !app.contains(a)) return null
    if (a.id) return '#' + CSS.escape(a.id)
    let s = a.tagName.toLowerCase()
    for (const at of ['data-acc', 'data-i', 'data-tipo', 'data-v', 'data-id', 'data-h', 'data-e', 'name', 'href']) {
      const v = a.getAttribute(at)
      if (v !== null) s += `[${at}="${CSS.escape(v)}"]`
    }
    if (a.type === 'radio') s += `[value="${CSS.escape(a.value)}"]`
    return s
  }
  const enfocar = (el) => { if (el) { try { el.focus({ preventScroll: true }) } catch (e) { /* nada */ } } }
  let claveAbridor = null

  const TITULOS = { cesta: 'Tu cesta', pagar: 'Finalizar pedido', pago: 'Pago', pedido: 'Tu pedido' }
  function titulo(r) {
    if (!r.length) return 'La Boutique · Moda en La Algaba'
    if (r[0] === 'p' && LB.prenda(r[1])) return LB.prenda(r[1]).t + ' · La Boutique'
    if (r[0] === 'c') { const c = LB.colecciones().find((x) => x.h === r[1]); return (c ? c.t : 'Todo') + ' · La Boutique' }
    if (r[0] === 'info') { const pg = window.PAGINAS_INFO(LB.ajustes().tienda)[r[1]]; return (pg ? pg.t : 'Página no encontrada') + ' · La Boutique' }
    return (TITULOS[r[0]] || 'Página no encontrada') + ' · La Boutique'
  }

  /* ── pintar según la ruta ── */
  function pintar() {
    const r = ruta()
    const y = window.scrollY
    let html
    document.body.classList.toggle('con-pie-fijo', r[0] === 'cesta' || r[0] === 'pagar')
    if (!r.length) html = inicio()
    else if (r[0] === 'c') html = coleccion(r[1] || 'todo')
    else if (r[0] === 'p') html = ficha(r[1])
    else if (r[0] === 'cesta') html = cesta()
    else if (r[0] === 'pagar') html = pagar()
    else if (r[0] === 'pago') html = pasarela(r[1])
    else if (r[0] === 'pedido') html = hecho(r[1])
    else if (r[0] === 'info') html = info(r[1])
    else html = noExiste()
    const filaAntes = document.querySelector('.cols')
    const sx = filaAntes ? filaAntes.scrollLeft : 0
    const hojaAntes = document.querySelector('.hoja, .lateral')
    const hy = hojaAntes ? hojaAntes.scrollTop : 0
    const galAntes = document.querySelector('.galeria')
    const gal = galAntes ? { x: galAntes.scrollLeft, src: (galAntes.querySelector('img') || {}).src } : null
    const k = claveFoco()
    if (!hojaAntes && (hoja || menuAbierto)) claveAbridor = k
    app.innerHTML = html
    window.scrollTo(0, y)
    // la ventana de filtros no salta arriba, y la galería no vuelve a la primera foto si son las mismas
    const hojaAhora = document.querySelector('.hoja, .lateral')
    if (hojaAhora && hojaAntes) hojaAhora.scrollTop = hy
    const galAhora = document.querySelector('.galeria')
    if (gal && galAhora && (galAhora.querySelector('img') || {}).src === gal.src) galAhora.scrollLeft = gal.x
    // el foco: dentro de la ventana si hay una abierta; al cerrarla, vuelve a lo que la abrió
    const antes = k ? app.querySelector(k) : null
    if (hojaAhora) enfocar(antes && hojaAhora.contains(antes) ? antes : hojaAhora.querySelector('button, a[href], input, select'))
    else if (hojaAntes && claveAbridor) { enfocar(app.querySelector(claveAbridor)); claveAbridor = null }
    else enfocar(antes)
    // la fila de colecciones se queda donde estaba, y la colección abierta siempre se ve entera
    const fila = document.querySelector('.cols')
    if (fila) {
      fila.scrollLeft = sx
      const a = fila.querySelector('[aria-current="page"]')
      if (a) {
        const fr = fila.getBoundingClientRect(), ar = a.getBoundingClientRect()
        if (ar.left < fr.left + 40 || ar.right > fr.right - 40) fila.scrollLeft += (ar.left + ar.width / 2) - (fr.left + fr.width / 2)
      }
    }
    document.title = titulo(r)
  }

  let rutaAnterior = location.hash
  let pasos = 0 // cuántas veces se ha cambiado de pantalla dentro de la tienda (para «Volver»)
  const posiciones = {} // dónde estaba cada lista, para volver al mismo sitio desde una prenda
  window.addEventListener('scroll', () => { posiciones[location.hash] = window.scrollY }, { passive: true })
  window.addEventListener('hashchange', () => {
    menuAbierto = false
    hoja = null
    if (location.hash === rutaAnterior) return
    const desde = rutaAnterior
    rutaAnterior = location.hash
    pasos++
    const r = ruta()
    const lista = !r.length || r[0] === 'c'
    const y = desde.startsWith('#/p/') && lista ? posiciones[location.hash] : null
    pintar()
    window.scrollTo(0, y || 0)
    // el lector de pantalla y el teclado empiezan por el título de la pantalla nueva
    const h1 = app.querySelector('h1')
    if (h1) { h1.setAttribute('tabindex', '-1'); enfocar(h1) }
  })
  LB.alCambiar(() => { if (!document.querySelector('#form-pago')) pintar() })

  /* ── clics ── */
  app.addEventListener('click', (ev) => {
    const el = ev.target.closest('[data-acc]')
    if (!el) return
    const acc = el.dataset.acc
    const r = ruta()
    if (acc === 'radio' || acc === 'acepta' || acc === 'orden' || acc === 'filtro-disp') return // se tratan en «change»
    ev.preventDefault()
    if (acc === 'menu') { menuAbierto = true; pintar() }
    if (acc === 'cerrar-menu') { menuAbierto = false; pintar() }
    if (acc === 'abrir-filtros') { hoja = 'filtros'; pintar() }
    if (acc === 'cerrar-hoja') { hoja = null; pintar() }
    if (acc === 'filtro') {
      const f = filtroDe(r[1] || 'todo')
      const lista = el.dataset.tipo === 'talla' ? f.tallas : f.colores
      const i = lista.indexOf(el.dataset.v)
      if (i >= 0) lista.splice(i, 1); else lista.push(el.dataset.v)
      pintar()
    }
    if (acc === 'filtro-max') { filtroDe(r[1] || 'todo').max = Number(el.dataset.v); pintar() }
    if (acc === 'quitar-filtros') { filtros[r[1] || 'todo'] = null; filtroDe(r[1] || 'todo'); pintar() }
    if (acc === 'elegir') {
      const p = LB.prenda(r[1])
      const sel = selDe(p)
      const i = Number(el.dataset.i)
      sel[i] = sel[i] === el.dataset.v && p.opts[i].v.length > 1 ? null : el.dataset.v
      // Si con el color nuevo la talla elegida no queda, se quita
      sel.forEach((x, j) => { if (j !== i && x !== null && !hayStock(p, sel, j, x)) sel[j] = p.opts[j].v.length === 1 ? x : null })
      pintar()
    }
    if (acc === 'anadir') {
      const p = LB.prenda(r[1])
      const v = varianteElegida(p, selDe(p))
      if (v && LB.anadir(p.h, v.id, 1)) { hoja = { tipo: 'anadido', h: p.h, id: v.id }; pintar() }
      else avisar('No quedan más unidades de esa talla.')
    }
    if (acc === 'mas' || acc === 'menos') {
      const l = LB.carrito().find((x) => x.h === el.dataset.h && x.id === el.dataset.id)
      if (l) LB.cantidad(l.h, l.id, l.n + (acc === 'mas' ? 1 : -1))
    }
    if (acc === 'quitar') LB.cantidad(el.dataset.h, el.dataset.id, 0)
    if (acc === 'a-pagar') ir('/pagar')
    if (acc === 'confirmar') confirmar()
    if (acc === 'pago-ok' || acc === 'pago-ko') { LB.resultadoPago(el.dataset.id, acc === 'pago-ok'); ir('/pedido/' + el.dataset.id) }
    if (acc === 'ir-pagar') ir('/pago/' + el.dataset.id)
    if (acc === 'volver') { if (pasos > 0) history.back(); else ir('/c/novedades') }
    if (acc === 'banco-ir') {
      const p = LB.pedido(el.dataset.id)
      if (p && p.estado === 'esperando_pago') {
        // se apunta qué operación e importe se mandan, para comprobar la respuesta del banco al volver
        const orden = window.LBRedsys.ordenRedsys(p.num)
        LB.guardarIntento(p.id, orden, Math.round(p.total * 100))
        el.disabled = true
        el.textContent = 'Abriendo la página del banco…'
        window.LBRedsys.pagar(p, p.metodo, orden).catch(() => { el.disabled = false; el.textContent = 'Ir a pagar con el banco' })
      }
    }
    if (acc === 'reintentar') {
      const p = LB.pedido(el.dataset.id)
      p.lineas.forEach((l) => LB.anadir(l.h, l.id, l.n))
      pago.metodo = p.metodo
      pago.entrega = p.entrega
      if (p.direccion) Object.assign(pago.datos, { calle: p.direccion.calle, cp: p.direccion.cp, ciudad: p.direccion.ciudad, provincia: p.direccion.provincia })
      ir('/pagar')
    }
    if (acc === 'ver-correo') { hoja = { tipo: 'correo', id: el.dataset.id }; pintar() }
  })
  app.addEventListener('change', (ev) => {
    const el = ev.target
    const r = ruta()
    if (el.dataset.acc === 'radio') {
      leerFormulario()
      pago[el.name] = el.value
      pago.errores[el.name === 'metodo' ? 'metodo' : 'x'] = ''
      pintar()
    }
    if (el.dataset.acc === 'acepta') {
      pago.acepta = el.checked
      pago.errores.acepta = ''
      const e = el.closest('label').nextElementSibling
      if (e && e.classList.contains('error')) e.remove()
    }
    if (el.dataset.acc === 'orden') { filtroDe(r[1] || 'todo').orden = el.value; pintar() }
    if (el.dataset.acc === 'filtro-disp') { filtroDe(r[1] || 'todo').disp = el.checked; pintar() }
  })
  app.addEventListener('input', (ev) => {
    if (ev.target.closest('#form-pago') && ev.target.name) {
      pago.datos[ev.target.name] = ev.target.value
      // Al corregir un campo, su aviso de error se va
      if (pago.errores[ev.target.name]) {
        pago.errores[ev.target.name] = ''
        ev.target.removeAttribute('aria-invalid')
        const e = ev.target.parentElement.querySelector('.error')
        if (e) e.remove()
      }
    }
  })
  document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && (hoja || menuAbierto)) { hoja = null; menuAbierto = false; pintar() } })

  vueltaDelBanco().then(pintar, pintar)
})()
