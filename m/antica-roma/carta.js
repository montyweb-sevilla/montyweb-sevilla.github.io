/* La carta de Antica Roma: la pinta entera con los datos (los de fábrica o los del panel de este móvil). */
(function () {
  'use strict';
  var AR = window.AR;
  var carga = AR.cargar();
  var datos = carga.datos;
  var idioma = AR.idiomaGuardado();
  var sinAl = AR.filtroGuardado();
  var esc = AR.esc;
  var BASE_ALERGENOS = 'alergenos/';

  function $(s) { return document.querySelector(s); }
  function T(k, v) { return AR.t(idioma, k, v); }

  /* Adorno de los títulos, como las flechitas de su carta de papel (la derecha va en espejo). */
  function flor(lado) {
    return '<svg class="flor flor-' + lado + '" viewBox="0 0 46 18" aria-hidden="true" focusable="false">' +
      '<path d="M2 9h17" />' +
      '<path d="M19 9c3.2-5.4 9.6-6.6 14.2-3.4-3.8.4-6.6 2.6-6.6 5.6 0 2.4 2.2 3.6 4.4 2.6" />' +
      '<path d="M19 9c3.6 2.2 6.4 6 6.2 8" />' +
      '<circle cx="40.5" cy="9" r="1.7" />' +
      '</svg>';
  }

  function icono(nombre) {
    var p = {
      tel: '<path d="M6.6 10.8a15.2 15.2 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z"/>',
      wa: '<path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3z"/>',
      mapa: '<path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/>',
      filtro: '<path d="M3 5h18l-7 8.5V19l-4 2v-7.5L3 5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
      info: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 11v6M12 7.5v.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
      reloj: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7v5l3 2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
      cerrar: '<path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
      globo: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3z" fill="none" stroke="currentColor" stroke-width="1.8"/>',
      flecha: '<path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    }[nombre];
    return '<svg class="ico" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">' + p + '</svg>';
  }

  function idiomaActual() {
    return AR.IDIOMAS.filter(function (i) { return i.c === idioma; })[0] || AR.IDIOMAS[0];
  }

  function pasaFiltro(p) {
    return !(p.alergenos || []).some(function (a) { return sinAl.indexOf(a) >= 0; });
  }

  function visibles(sec) {
    return (sec.platos || []).filter(function (p) { return p.nombre && String(p.nombre).trim() && !p.oculto; });
  }

  /* ─── Portada ─── */
  function pintarPortada() {
    var est = AR.estado(idioma, datos.horario);
    var l = idiomaActual();
    var filtroTxt = sinAl.length
      ? T('filtroSin') + ' ' + sinAl.map(function (a) { return AR.nombreAlergeno(idioma, a); }).join(', ')
      : T('filtro');
    $('#portada-arriba').innerHTML =
      '<button type="button" class="idioma" data-abrir="idioma" aria-label="' + esc(T('idioma')) + ': ' + esc(l.l) + '">' +
      icono('globo') + esc(l.c.toUpperCase()) + icono('flecha') + '</button>';
    $('#portada-abajo').innerHTML =
      '<button type="button" class="estado' + (est.abierto ? ' abierto' : '') + '" data-abrir="horario">' +
      '<span class="punto" aria-hidden="true"></span>' + esc(est.txt) + '</button>' +
      '<p class="direccion">' + esc(datos.direccion) + ' · ' + esc(datos.barrio) +
      ' <a href="' + esc(datos.mapa) + '" target="_blank" rel="noopener">' + esc(T('comoLlegar')) + '</a></p>' +
      '<div class="acciones">' +
      '<button type="button" class="boton-filtro' + (sinAl.length ? ' activo' : '') + '" data-abrir="filtro">' + icono('filtro') + esc(filtroTxt) + '</button>' +
      '<button type="button" class="boton-leyenda" data-abrir="leyenda">' + icono('info') + esc(T('leyenda')) + '</button>' +
      '</div>' + lineaOcultos();
  }

  function lineaOcultos() {
    if (!sinAl.length) return '';
    var n = 0;
    datos.secciones.forEach(function (s) { visibles(s).forEach(function (p) { if (!pasaFiltro(p)) n++; }); });
    return '<p class="ocultos">' + esc(n === 1 ? T('filtroUno') : T('filtroOcultos', { n: n })) +
      ' · <button type="button" class="enlace" data-accion="quitar-filtro">' + esc(T('filtroQuitar')) + '</button></p>';
  }

  /* ─── Índice de secciones (barra pegada arriba) ─── */
  function pintarIndice() {
    var nav = $('#indice');
    nav.setAttribute('aria-label', T('secciones'));
    nav.innerHTML = '<div class="indice-pista">' + datos.secciones.filter(function (s) {
      return !s.oculta && visibles(s).length;
    }).map(function (s) {
      return '<a href="#sec-' + esc(s.id) + '" data-sec="sec-' + esc(s.id) + '">' + esc(s.nombre) + '</a>';
    }).join('') + '</div>';
  }

  /* ─── Un plato ─── */
  function plato(p, sec) {
    var nombre = AR.tr(idioma, p.nombre, p.n);
    var h = '<article class="plato">';
    h += '<div class="fila"><h3 class="nombre">' + esc(nombre) + '</h3><span class="precio">' + esc(AR.precio(p.precio, idioma)) + '</span></div>';
    if (typeof p.precio2 === 'number') {
      h += '<div class="fila fila2"><span class="et2">' + esc(AR.tr(idioma, p.etiqueta2 || '', p.etiqueta2I)) + '</span>' +
        '<span class="precio">' + esc(AR.precio(p.precio2, idioma)) + '</span></div>';
    }
    if (idioma !== 'es' && nombre !== p.nombre) h += '<p class="original" lang="es">' + esc(p.nombre) + '</p>';
    if (p.desc && String(p.desc).trim()) h += '<p class="desc">' + esc(AR.tr(idioma, p.desc, p.d)) + '</p>';
    if (p.nota && String(p.nota).trim()) h += '<p class="nota">' + esc(AR.tr(idioma, p.nota, p.notaI)) + '</p>';
    var al = AR.ALERGENOS.filter(function (a) { return (p.alergenos || []).indexOf(a) >= 0; });
    if (al.length) {
      h += '<ul class="iconos" aria-label="' + esc(T('alergenosDe')) + '">' + al.map(function (a) {
        var n = esc(AR.nombreAlergeno(idioma, a));
        return '<li><img src="' + BASE_ALERGENOS + a + '.webp" alt="' + n + '" title="' + n + '" width="28" height="28" loading="lazy" decoding="async"></li>';
      }).join('') + '</ul>';
    } else if (!sec.bebidas) {
      h += '<p class="pregunta">' + esc(T('pregunta')) + '</p>';
    }
    return h + '</article>';
  }

  function seccion(sec) {
    var lista = visibles(sec).filter(pasaFiltro);
    if (sec.oculta || !lista.length) return '';
    var h = '<section class="seccion" id="sec-' + esc(sec.id) + '" data-seccion>';
    h += '<h2 class="titulo">' + flor('i') + '<span>' + esc(sec.nombre) + '</span>' + flor('d') + '</h2>';
    var sub = AR.tr(idioma, (sec.sub && sec.sub.es) || '', sec.sub);
    if (sub) h += '<p class="sub">' + esc(sub) + '</p>';
    if (sec.bebidas) h += '<p class="pregunta pregunta-sec">' + esc(T('bebidasPregunta')) + '</p>';
    var grupo = null;
    lista.forEach(function (p) {
      if (sec.grupos && p.grupo && p.grupo !== grupo) {
        grupo = p.grupo;
        var g = sec.grupos[grupo];
        if (g) h += '<h4 class="grupo">' + esc(AR.tr(idioma, g.es, g)) + '</h4>';
      }
      h += plato(p, sec);
    });
    return h + '</section>';
  }

  /* ─── Cuerpo: papel (antipasti, primi, secondi) y chocolate (pinsetta, dolci, vino, bebida), como sus dos caras ─── */
  function pintarCarta() {
    var claras = datos.secciones.filter(function (s) { return !s.oscuro; });
    var oscuras = datos.secciones.filter(function (s) { return s.oscuro; });
    var h = '';
    if (carga.local) {
      h += '<div class="aviso-muestra" lang="es"><b>Muestra.</b> Estás viendo los cambios que has hecho en el panel. ' +
        'Se guardan solo en este móvil. <a href="panel/">Ir al panel</a></div>';
    }
    h += '<div class="tramo claro"><div class="ancho">';
    if (datos.aviso && String(datos.aviso).trim()) h += '<p class="aviso-dia">' + esc(datos.aviso) + '</p>';
    var dest = [];
    datos.secciones.forEach(function (s) {
      if (s.oculta) return;
      visibles(s).forEach(function (p) { if (p.destacado && pasaFiltro(p)) dest.push({ p: p, s: s }); });
    });
    if (dest.length) {
      h += '<section class="destacados"><h2 class="titulo-dest">' + esc(T('recomendado')) + '</h2>' +
        dest.map(function (x) { return plato(x.p, x.s); }).join('') + '</section>';
    }
    h += claras.map(seccion).join('') + '</div></div>';
    h += '<div class="tramo oscuro"><div class="ancho">' + oscuras.map(seccion).join('') + pie() + '</div></div>';
    $('#carta').innerHTML = h;
  }

  function tablaHorario() {
    var hoy = (new Date().getDay() + 6) % 7;
    return '<table class="tabla-horario"><tbody>' + datos.horario.map(function (tramos, i) {
      return '<tr' + (i === hoy ? ' class="hoy"' : '') + '><th scope="row">' + esc(AR.nombreDia(idioma, i)) + '</th><td>' +
        esc(AR.tramosTxt(idioma, tramos)) + '</td></tr>';
    }).join('') + '</tbody></table>';
  }

  function pie() {
    return '<footer class="pie">' +
      '<img class="pie-logo" src="img/logo-crema.webp" alt="" width="900" height="503" loading="lazy" decoding="async">' +
      '<p class="pie-reserva">' + esc(T('reservar')) + ': <a href="tel:' + esc(datos.telEnlace) + '">' + esc(datos.telefono) + '</a></p>' +
      '<p>' + esc(datos.direccion) + ' · ' + esc(datos.barrio) + '<br><a href="' + esc(datos.mapa) + '" target="_blank" rel="noopener">' + esc(T('comoLlegar')) + '</a></p>' +
      '<h2 class="pie-titulo">' + esc(T('horario')) + '</h2>' + tablaHorario() +
      '<p class="pie-nota">' + esc(T('alergia')) + '</p>' +
      (datos.alergenosOrientativos ? '<p class="pie-nota">' + esc(T('orientativos')) + '</p>' : '') +
      '<p class="pie-nota">' + esc(T('iva')) + '</p>' +
      '<a class="firma" href="https://donmonty.es/?desde=antica-roma" target="_blank" rel="noopener">' + esc(T('firma')) + '</a>' +
      '<p class="muestra" lang="es">Carta de muestra diseñada por <b>Monty</b> (<a href="/aviso-legal.html">aviso legal y privacidad</a>). Hacemos cartas y webs para bares de Sevilla.</p>' +
      '</footer>';
  }

  /* ─── Barra fija de abajo: llamar y WhatsApp ─── */
  function pintarBarra() {
    var wa = 'https://wa.me/' + datos.whatsapp + '?text=' + encodeURIComponent(T('whatsTexto'));
    $('#barra').innerHTML =
      '<a class="b-llamar" href="tel:' + esc(datos.telEnlace) + '">' + icono('tel') + '<span class="b-txt"><span>' + esc(T('llamar')) + '</span><span class="b-num">' + esc(datos.telefono) + '</span></span></a>' +
      '<a class="b-wa" href="' + esc(wa) + '" target="_blank" rel="noopener">' + icono('wa') + '<span>' + esc(T('whatsapp')) + '</span></a>';
  }

  /* ─── Hojas (idioma, horario, filtro, leyenda) ─── */
  var hoja = document.getElementById('hoja');
  function contenidoHoja(tipo) {
    var h = '<div class="hoja-cab"><h2>' + esc({
      idioma: T('idioma'), horario: T('horario'), filtro: T('filtroTitulo'), leyenda: T('leyendaTitulo'),
    }[tipo]) + '</h2><button type="button" class="cerrar" data-accion="cerrar" aria-label="' + esc(T('cerrar')) + '">' + icono('cerrar') + '</button></div>';
    if (tipo === 'idioma') {
      h += '<div class="lista-idiomas">' + AR.IDIOMAS.map(function (i) {
        return '<button type="button" data-idioma="' + i.c + '"' + (i.c === idioma ? ' aria-current="true"' : '') + '><span class="bandera" aria-hidden="true">' + i.f + '</span>' + esc(i.l) + '</button>';
      }).join('') + '</div>';
    } else if (tipo === 'horario') {
      h += tablaHorario() + '<p class="hoja-nota">' + esc(datos.direccion) + ' · ' + esc(datos.barrio) + '</p>';
    } else if (tipo === 'filtro') {
      h += '<p class="hoja-nota">' + esc(T('filtroAyuda')) + '</p><div class="rejilla">' + AR.ALERGENOS.map(function (a) {
        var on = sinAl.indexOf(a) >= 0;
        return '<button type="button" class="al" data-al="' + a + '" aria-pressed="' + on + '"><img src="' + BASE_ALERGENOS + a + '.webp" alt="" width="30" height="30">' + esc(AR.nombreAlergeno(idioma, a)) + '</button>';
      }).join('') + '</div><p class="hoja-nota">' + esc(T('filtroNota')) + '</p>' +
        (datos.alergenosOrientativos ? '<p class="hoja-nota aviso">' + esc(T('orientativos')) + '</p>' : '') +
        '<div class="hoja-botones">' + (sinAl.length ? '<button type="button" class="btn btn-sec" data-accion="quitar-filtro">' + esc(T('filtroQuitar')) + '</button>' : '') +
        '<button type="button" class="btn btn-principal" data-accion="cerrar">' + esc(T('filtroVer')) + '</button></div>';
    } else if (tipo === 'leyenda') {
      h += '<p class="hoja-nota">' + esc(T('leyendaAyuda')) + '</p><ul class="rejilla leyenda">' + AR.ALERGENOS.map(function (a) {
        return '<li class="al"><img src="' + BASE_ALERGENOS + a + '.webp" alt="" width="30" height="30">' + esc(AR.nombreAlergeno(idioma, a)) + '</li>';
      }).join('') + '</ul>' + (datos.alergenosOrientativos ? '<p class="hoja-nota aviso">' + esc(T('orientativos')) + '</p>' : '');
    }
    return h;
  }

  function abrirHoja(tipo) {
    hoja.innerHTML = '<div class="hoja-dentro">' + contenidoHoja(tipo) + '</div>';
    hoja.dataset.tipo = tipo;
    if (hoja.open) return;
    if (typeof hoja.showModal === 'function') hoja.showModal(); else hoja.setAttribute('open', '');
  }

  function cerrarHoja() {
    if (typeof hoja.close === 'function' && hoja.open) hoja.close(); else hoja.removeAttribute('open');
  }

  function todo() {
    document.documentElement.lang = idioma;
    pintarPortada();
    pintarIndice();
    pintarCarta();
    pintarBarra();
    vigilarSecciones();
  }

  /* ─── Sección activa en el índice ─── */
  var obs = null;
  function vigilarSecciones() {
    if (obs) obs.disconnect();
    if (!('IntersectionObserver' in window)) return;
    obs = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) { if (e.isIntersecting) marcar(e.target.id); });
    }, { rootMargin: '-80px 0px -65% 0px' });
    document.querySelectorAll('[data-seccion]').forEach(function (s) { obs.observe(s); });
  }

  window.addEventListener('scroll', function () {
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
      var todas = document.querySelectorAll('[data-seccion]');
      if (todas.length) marcar(todas[todas.length - 1].id);
    }
  }, { passive: true });

  function marcar(id) {
    var nav = $('#indice');
    nav.querySelectorAll('a').forEach(function (a) {
      var on = a.getAttribute('data-sec') === id;
      a.classList.toggle('activo', on);
      if (on) {
        a.setAttribute('aria-current', 'true');
        var pista = nav.querySelector('.indice-pista');
        if (pista) pista.scrollTo({ left: a.offsetLeft - pista.clientWidth / 2 + a.clientWidth / 2, behavior: 'smooth' });
      } else a.removeAttribute('aria-current');
    });
  }

  document.addEventListener('click', function (ev) {
    var el = ev.target.closest('[data-abrir],[data-accion],[data-idioma],[data-al]');
    if (!el) {
      if (ev.target === hoja) cerrarHoja(); // toque en el fondo, fuera de la hoja
      return;
    }
    if (el.dataset.abrir) return abrirHoja(el.dataset.abrir);
    if (el.dataset.idioma) {
      idioma = el.dataset.idioma;
      AR.guardarIdioma(idioma);
      cerrarHoja();
      return todo();
    }
    if (el.dataset.al) {
      var a = el.dataset.al;
      sinAl = sinAl.indexOf(a) >= 0 ? sinAl.filter(function (x) { return x !== a; }) : sinAl.concat([a]);
      AR.guardarFiltro(sinAl);
      todo();
      abrirHoja('filtro'); // la hoja sigue abierta, con el botón «Quitar filtro» al día
      var vuelta = hoja.querySelector('[data-al="' + a + '"]');
      if (vuelta) vuelta.focus();
      return;
    }
    if (el.dataset.accion === 'cerrar') return cerrarHoja();
    if (el.dataset.accion === 'quitar-filtro') {
      sinAl = [];
      AR.guardarFiltro(sinAl);
      cerrarHoja();
      return todo();
    }
  });

  todo();
  // El «abierto / cerrado» se recalcula cada minuto
  setInterval(pintarPortada, 60000);
})();
