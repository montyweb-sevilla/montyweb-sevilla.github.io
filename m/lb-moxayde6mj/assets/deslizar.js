/* Filas que se deslizan de lado (las colecciones de arriba, las fotos de una prenda y las pestañas del panel).
   Con el dedo ya las mueve el navegador. Esto añade, para el ordenador:
   - arrastrar con el ratón (sin abrir el enlace si se ha arrastrado),
   - la rueda del ratón sobre la fila de colecciones,
   - flechas a los lados y un degradado cuando hay más colecciones a un lado.
   Funciona aunque la página se vuelva a pintar, porque escucha en el documento. */
(function () {
  'use strict'
  const SEL = '.cols, .galeria, .pestanas'
  const RUEDA = '.cols, .pestanas'
  let arr = null
  let quitarClic = false

  const sePuedeMover = (el) => el.scrollWidth > el.clientWidth + 1

  /* ── arrastrar con el ratón ── */
  document.addEventListener('pointerdown', (ev) => {
    if (ev.pointerType !== 'mouse' || ev.button !== 0) return
    const el = ev.target instanceof Element ? ev.target.closest(SEL) : null
    if (!el || !sePuedeMover(el)) return
    arr = { el, x0: ev.clientX, s0: el.scrollLeft, movido: false, id: ev.pointerId }
  })
  document.addEventListener('pointermove', (ev) => {
    if (!arr || ev.pointerId !== arr.id) return
    const dx = ev.clientX - arr.x0
    if (!arr.movido) {
      if (Math.abs(dx) < 6) return
      arr.movido = true
      arr.el.classList.add('arrastrando')
      try { arr.el.setPointerCapture(ev.pointerId) } catch (e) { /* sin captura también va */ }
    }
    arr.el.scrollLeft = arr.s0 - dx
    ev.preventDefault()
  })
  function soltar(ev) {
    if (!arr || ev.pointerId !== arr.id) return
    if (arr.movido) {
      quitarClic = true
      setTimeout(() => { quitarClic = false }, 0)
      arr.el.classList.remove('arrastrando')
    }
    arr = null
  }
  document.addEventListener('pointerup', soltar)
  document.addEventListener('pointercancel', soltar)
  // si se ha arrastrado, el clic que llega al soltar no abre la colección
  document.addEventListener('click', (ev) => {
    if (!quitarClic) return
    quitarClic = false
    ev.preventDefault()
    ev.stopPropagation()
  }, true)
  // que el navegador no intente arrastrar el enlace o la foto
  document.addEventListener('dragstart', (ev) => {
    if (ev.target instanceof Element && ev.target.closest(SEL)) ev.preventDefault()
  })

  /* ── la rueda del ratón mueve la fila; al llegar al final, sigue bajando la página ── */
  document.addEventListener('wheel', (ev) => {
    if (ev.ctrlKey || Math.abs(ev.deltaX) >= Math.abs(ev.deltaY)) return
    const el = ev.target instanceof Element ? ev.target.closest(RUEDA) : null
    if (!el || !sePuedeMover(el)) return
    const d = ev.deltaMode === 1 ? ev.deltaY * 16 : ev.deltaY
    const max = el.scrollWidth - el.clientWidth
    if ((d > 0 && el.scrollLeft >= max - 1) || (d < 0 && el.scrollLeft <= 0)) return
    el.scrollLeft += d
    ev.preventDefault()
  }, { passive: false })

  /* ── flechas y degradados de la fila de colecciones ── */
  const FLECHA = (d) => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`
  function preparar() {
    document.querySelectorAll('.cols-marco').forEach((m) => {
      const fila = m.querySelector('.cols')
      if (!fila) return
      if (!m.querySelector('.desl-flecha')) {
        m.insertAdjacentHTML('beforeend',
          `<button type="button" class="desl-flecha izq" data-desl="-1" aria-label="Ver las colecciones de antes" tabindex="-1">${FLECHA('M15 5l-7 7 7 7')}</button>` +
          `<button type="button" class="desl-flecha der" data-desl="1" aria-label="Ver más colecciones" tabindex="-1">${FLECHA('M9 5l7 7-7 7')}</button>`)
      }
      estado(m, fila)
    })
  }
  function estado(m, fila) {
    const max = fila.scrollWidth - fila.clientWidth
    m.classList.toggle('hay-izq', fila.scrollLeft > 2)
    m.classList.toggle('hay-der', fila.scrollLeft < max - 2)
  }
  document.addEventListener('scroll', (ev) => {
    const fila = ev.target
    if (fila instanceof Element && fila.matches('.cols') && fila.parentElement.classList.contains('cols-marco')) estado(fila.parentElement, fila)
  }, true)
  document.addEventListener('click', (ev) => {
    const b = ev.target instanceof Element ? ev.target.closest('[data-desl]') : null
    if (!b) return
    const fila = b.parentElement.querySelector('.cols')
    fila.scrollBy({ left: Number(b.dataset.desl) * Math.max(160, fila.clientWidth * 0.7), behavior: 'smooth' })
  })
  let pendiente = false
  const programar = () => {
    if (pendiente) return
    pendiente = true
    requestAnimationFrame(() => { pendiente = false; preparar() })
  }
  new MutationObserver(programar).observe(document.documentElement, { childList: true, subtree: true })
  window.addEventListener('resize', programar)
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(programar)
  programar()
})()
