/*
 * Panel de la muestra de Antica Roma.
 * Es una MUESTRA: no hay cuenta ni servidor. Los cambios se guardan solo en este móvil (localStorage)
 * y la carta los enseña si se abre desde el mismo móvil. La contraseña de muestra no protege nada:
 * solo hace que se parezca al panel de verdad, donde sí hay cuenta (Firebase) y los cambios salen en todos los móviles.
 */
(function () {
  'use strict';
  var AR = window.AR;
  var esc = AR.esc;
  var CLAVE_DENTRO = 'antica-roma-panel-dentro';
  var CONTRASENA_MUESTRA = 'roma';
  var LANGS = [
    { c: 'en', l: 'Inglés' }, { c: 'de', l: 'Alemán' }, { c: 'pt', l: 'Portugués' }, { c: 'fr', l: 'Francés' },
  ];
  var DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

  var datos = AR.cargar().datos;
  var app = document.getElementById('app');
  var hoja = document.getElementById('hoja');
  var toast = document.getElementById('toast');
  var editando = null; // { sec, plato (copia), nuevo, original }

  function dentro() {
    try { return localStorage.getItem(CLAVE_DENTRO) === '1'; } catch (e) { return false; }
  }

  function precioTxt(n) { return AR.precio(n, 'es'); }

  function avisar(txt) {
    toast.textContent = txt;
    toast.classList.add('visible');
    clearTimeout(avisar.t);
    avisar.t = setTimeout(function () { toast.classList.remove('visible'); }, 2200);
  }

  function guardarTodo(txt) {
    try {
      AR.guardar(datos);
      avisar(txt || 'Guardado en este móvil');
    } catch (e) {
      avisar('No se ha podido guardar en este móvil');
    }
  }

  function icono(nombre) {
    var p = {
      ojo: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="2"/>',
      mas: '<path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
      cerrar: '<path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
      lapiz: '<path d="M4 20h4L19 9l-4-4L4 16v4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
      estrella: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    }[nombre];
    return '<svg class="ico" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">' + p + '</svg>';
  }

  /* ─── Entrada ─── */
  function pintarEntrada(error) {
    app.innerHTML =
      '<div class="mantel" aria-hidden="true"></div>' +
      '<main class="entrada">' +
      '<img class="entrada-logo" src="../img/logo-crema.webp" alt="Antica Roma, trattoria" width="900" height="503">' +
      '<h1>Panel de la carta</h1>' +
      '<p>Aquí cambias los platos, los precios y el horario. Entra con la contraseña de muestra que te ha dado Sergio.</p>' +
      '<form id="form-entrada" novalidate>' +
      '<label for="clave">Contraseña</label>' +
      '<input id="clave" name="clave" type="password" autocomplete="off" autocapitalize="none" spellcheck="false" required>' +
      (error ? '<p class="error" role="alert">Esa no es la contraseña. Prueba otra vez.</p>' : '') +
      '<button class="btn btn-principal" type="submit">Entrar</button>' +
      '</form>' +
      '<p class="entrada-nota">Es una muestra: no hace falta cuenta y lo que cambies se queda solo en este móvil.</p>' +
      '</main>';
    var f = document.getElementById('form-entrada');
    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var v = String(document.getElementById('clave').value || '').trim().toLowerCase();
      if (v === CONTRASENA_MUESTRA) {
        try { localStorage.setItem(CLAVE_DENTRO, '1'); } catch (e) { /* nada */ }
        pintarPanel();
        window.scrollTo(0, 0);
      } else {
        pintarEntrada(true);
        document.getElementById('clave').focus();
      }
    });
  }

  /* ─── Panel ─── */
  function pintarPanel() {
    var h = '<header class="cab">' +
      '<div class="cab-dentro"><img class="cab-logo" src="../img/logo-crema.webp" alt="Antica Roma" width="900" height="503">' +
      '<span class="cab-titulo">Panel</span>' +
      '<a class="btn btn-claro" href="../">' + icono('ojo') + 'Ver la carta</a></div></header>';
    h += '<main class="panel">';
    h += '<p class="aviso-muestra-panel"><b>Esto es una muestra.</b> Lo que cambies aquí se guarda solo en este móvil, y lo verás en la carta si la abres desde este mismo móvil (botón «Ver la carta»). En la carta de verdad, los cambios salen al momento en el móvil de todos tus clientes.</p>';

    // Aviso del día
    h += '<section class="tarjeta"><h2>Aviso en la carta</h2>' +
      '<p class="ayuda">Sale arriba del todo. Por ejemplo: «Hoy, lasaña de setas fuera de carta» o «El 24 cerramos a las 16:00».</p>' +
      '<label class="oculto-visual" for="aviso">Texto del aviso</label>' +
      '<textarea id="aviso" maxlength="160" rows="3" placeholder="Escribe el aviso…">' + esc(datos.aviso || '') + '</textarea>' +
      '<div class="botones"><button type="button" class="btn btn-principal" data-accion="guardar-aviso">Guardar aviso</button>' +
      (datos.aviso ? '<button type="button" class="btn btn-sec" data-accion="quitar-aviso">Quitar aviso</button>' : '') + '</div></section>';

    // Platos
    h += '<section class="tarjeta"><h2>Platos y precios</h2>' +
      '<p class="ayuda">Toca un plato para cambiar el nombre, el precio, los alérgenos o las traducciones. Con el interruptor lo quitas de la carta cuando se acaba.</p>';
    datos.secciones.forEach(function (sec, i) {
      var platos = sec.platos || [];
      var agotados = platos.filter(function (p) { return p.oculto; }).length;
      h += '<details class="sec-panel"' + (i === 0 ? ' open' : '') + '><summary><span class="sec-nombre">' + esc(sec.nombre) + '</span>' +
        '<span class="sec-cuenta">' + platos.length + (platos.length === 1 ? ' plato' : ' platos') + (agotados ? ' · ' + agotados + ' agotado' + (agotados > 1 ? 's' : '') : '') + '</span></summary>';
      platos.forEach(function (p) {
        var meta = precioTxt(p.precio);
        if (typeof p.precio2 === 'number') meta += ' · ' + (p.etiqueta2 || 'otro') + ' ' + precioTxt(p.precio2);
        h += '<div class="fila-plato' + (p.oculto ? ' agotado' : '') + '">' +
          '<button type="button" class="abrir" data-editar="' + esc(sec.id) + '|' + esc(p.id) + '">' +
          '<span class="fp-nombre">' + (p.destacado ? icono('estrella') : '') + esc(p.nombre || '(sin nombre)') + '</span>' +
          '<span class="fp-meta">' + esc(meta) + '</span></button>' +
          '<label class="interruptor"><input type="checkbox" role="switch" data-hay="' + esc(sec.id) + '|' + esc(p.id) + '"' + (p.oculto ? '' : ' checked') +
          ' aria-label="' + esc(p.nombre) + ': ' + (p.oculto ? 'agotado' : 'hay') + '"><span class="int-txt" aria-hidden="true">' + (p.oculto ? 'Agotado' : 'Hay') + '</span></label>' +
          '</div>';
      });
      h += '<button type="button" class="btn btn-sec anadir" data-anadir="' + esc(sec.id) + '">' + icono('mas') + 'Añadir plato en ' + esc(sec.nombre) + '</button></details>';
    });
    h += '</section>';

    // Horario
    h += '<section class="tarjeta"><h2>Horario</h2><p class="ayuda">Lo ves en la carta como «Abierto · cierra a las…». Deja vacía la tarde si ese día solo abres a mediodía.</p>';
    datos.horario.forEach(function (tramos, d) {
      var cerrado = !tramos.length;
      var t1 = tramos[0] || ['', ''], t2 = tramos[1] || ['', ''];
      h += '<fieldset class="dia' + (cerrado ? ' cerrado' : '') + '"><legend>' + DIAS[d] + '</legend>' +
        '<label class="check"><input type="checkbox" data-cerrado="' + d + '"' + (cerrado ? ' checked' : '') + '> Cerrado</label>' +
        '<div class="tramos">' +
        tramoHtml(d, 0, t1, 'Mediodía') + tramoHtml(d, 1, t2, 'Noche') +
        '</div></fieldset>';
    });
    h += '<div class="botones"><button type="button" class="btn btn-principal" data-accion="guardar-horario">Guardar horario</button></div></section>';

    // Lo que hace la de verdad
    h += '<section class="tarjeta"><h2>En la carta de verdad</h2><ul class="lista">' +
      '<li>Los cambios salen al momento en el móvil de todos tus clientes, sin volver a imprimir nada.</li>' +
      '<li>Ves cuántas personas abren la carta cada día y en qué idioma.</li>' +
      '<li>Puedes poner una foto a cada plato.</li>' +
      '<li>Entras con tu contraseña, desde tu móvil o desde el de quien tú quieras.</li></ul></section>';

    // Volver a empezar
    h += '<section class="tarjeta"><h2>Volver a empezar</h2><p class="ayuda">Borra lo que has cambiado en este móvil y deja la carta como en el papel.</p>' +
      '<div class="botones" id="reinicio"><button type="button" class="btn btn-sec" data-accion="pedir-reinicio">Deshacer todos los cambios</button></div></section>';

    h += '<p class="pie-panel">Muestra hecha por <a href="https://donmonty.es/?desde=antica-roma-panel" target="_blank" rel="noopener">Monty</a> · <button type="button" class="enlace-panel" data-accion="salir">Salir del panel</button></p>';
    h += '</main>';
    app.innerHTML = h;
  }

  function tramoHtml(d, i, t, nombre) {
    return '<div class="tramo-h"><span class="tramo-nombre">' + nombre + '</span>' +
      '<label><span class="oculto-visual">' + DIAS[d] + ', ' + nombre.toLowerCase() + ': abre</span><input type="time" data-h="' + d + '|' + i + '|0" value="' + esc(t[0]) + '"></label>' +
      '<span aria-hidden="true">a</span>' +
      '<label><span class="oculto-visual">' + DIAS[d] + ', ' + nombre.toLowerCase() + ': cierra</span><input type="time" data-h="' + d + '|' + i + '|1" value="' + esc(t[1]) + '"></label></div>';
  }

  function buscar(clave) {
    var p = clave.split('|');
    var sec = datos.secciones.filter(function (s) { return s.id === p[0]; })[0];
    var plato = sec && p[1] ? (sec.platos || []).filter(function (x) { return x.id === p[1]; })[0] : null;
    return { sec: sec, plato: plato };
  }

  /* ─── Editor de un plato ─── */
  function abrirEditor(sec, plato, nuevo) {
    var p = AR.copia(plato);
    editando = { sec: sec, plato: p, nuevo: nuevo, original: AR.copia(plato), borrar: false };
    var h = '<div class="hoja-dentro"><div class="hoja-cab"><h2>' + (nuevo ? 'Plato nuevo' : 'Cambiar plato') + '</h2>' +
      '<button type="button" class="cerrar" data-accion="cerrar" aria-label="Cerrar">' + icono('cerrar') + '</button></div>' +
      '<p class="hoja-sec">' + esc(sec.nombre) + '</p><form id="form-plato" novalidate>';
    h += campo('nombre', 'Nombre', p.nombre, 'text');
    h += '<label for="f-desc">Descripción</label><textarea id="f-desc" rows="3">' + esc(p.desc || '') + '</textarea>';
    h += '<div class="dos">' + campo('precio', 'Precio (€)', p.precio != null ? String(p.precio).replace('.', ',') : '', 'text', 'decimal') + '</div>';
    h += '<label class="check"><input type="checkbox" id="f-dos"' + (typeof p.precio2 === 'number' ? ' checked' : '') + '> Tiene un segundo precio (por ejemplo, con trufa)</label>';
    h += '<div class="dos" id="segundo"' + (typeof p.precio2 === 'number' ? '' : ' hidden') + '>' +
      campo('etiqueta2', 'Nombre del segundo precio', p.etiqueta2 || 'con trufa', 'text') +
      campo('precio2', 'Segundo precio (€)', typeof p.precio2 === 'number' ? String(p.precio2).replace('.', ',') : '', 'text', 'decimal') + '</div>';
    if (sec.grupos) {
      h += '<label for="f-grupo">Apartado</label><select id="f-grupo">' + Object.keys(sec.grupos).map(function (g) {
        return '<option value="' + esc(g) + '"' + (p.grupo === g ? ' selected' : '') + '>' + esc(sec.grupos[g].es) + '</option>';
      }).join('') + '</select>';
    }
    h += campo('nota', 'Nota corta (opcional)', p.nota || '', 'text', null, 'Por ejemplo: Mínimo 2 personas');
    h += '<fieldset class="al-panel"><legend>Alérgenos</legend><div class="rejilla">' + AR.ALERGENOS.map(function (a) {
      var on = (p.alergenos || []).indexOf(a) >= 0;
      return '<button type="button" class="al" data-al="' + a + '" aria-pressed="' + on + '"><img src="../alergenos/' + a + '.webp" alt="" width="30" height="30">' + esc(AR.nombreAlergeno('es', a)) + '</button>';
    }).join('') + '</div></fieldset>';
    h += '<label class="check"><input type="checkbox" id="f-dest"' + (p.destacado ? ' checked' : '') + '> Recomendación de la casa (sale arriba de la carta)</label>';
    h += '<label class="check"><input type="checkbox" id="f-oculto"' + (p.oculto ? ' checked' : '') + '> Agotado: no sale en la carta</label>';
    h += '<details class="traducciones"><summary>Traducciones (inglés, alemán, portugués y francés)</summary>' +
      '<p class="ayuda">Si cambias el texto en español y no tocas su traducción, en ese idioma saldrá en español hasta que la escribas.</p>' +
      LANGS.map(function (l) {
        return '<fieldset><legend>' + l.l + '</legend>' +
          campo('n-' + l.c, 'Nombre', (p.n && p.n[l.c]) || '', 'text') +
          '<label for="f-d-' + l.c + '">Descripción</label><textarea id="f-d-' + l.c + '" rows="2">' + esc((p.d && p.d[l.c]) || '') + '</textarea>' +
          campo('t-' + l.c, 'Nota', (p.notaI && p.notaI[l.c]) || '', 'text') + '</fieldset>';
      }).join('') + '</details>';
    h += '<p class="error" id="f-error" role="alert" hidden></p>';
    h += '<div class="botones pegados"><button type="submit" class="btn btn-principal">Guardar</button>' +
      '<button type="button" class="btn btn-sec" data-accion="cerrar">Cancelar</button></div>';
    if (!nuevo) h += '<div class="botones" id="zona-borrar"><button type="button" class="btn btn-peligro" data-accion="pedir-borrar">Borrar este plato</button></div>';
    h += '</form></div>';
    hoja.innerHTML = h;
    if (!hoja.open) { if (typeof hoja.showModal === 'function') hoja.showModal(); else hoja.setAttribute('open', ''); }
    document.getElementById('f-dos').addEventListener('change', function (e) {
      document.getElementById('segundo').hidden = !e.target.checked;
    });
    document.getElementById('form-plato').addEventListener('submit', function (ev) { ev.preventDefault(); guardarPlato(); });
    if (nuevo) setTimeout(function () { var n = document.getElementById('f-nombre'); if (n) n.focus(); }, 50);
  }

  function campo(id, etiqueta, valor, tipo, modo, ph) {
    return '<label for="f-' + id + '">' + etiqueta + '</label><input id="f-' + id + '" type="' + tipo + '"' +
      (modo ? ' inputmode="' + modo + '"' : '') + (ph ? ' placeholder="' + esc(ph) + '"' : '') + ' value="' + esc(valor) + '">';
  }

  function val(id) { var el = document.getElementById(id); return el ? String(el.value || '').trim() : ''; }

  function numero(txt) {
    if (!txt) return NaN;
    var n = Number(txt.replace(/\s|€/g, '').replace(',', '.'));
    return isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : NaN;
  }

  /** Traducciones: si cambia el español y la traducción no se tocó, se quita (así no sale una traducción vieja). */
  function traducciones(campoEs, nuevoEs, viejoEs, viejas, prefijo) {
    var out = {};
    LANGS.forEach(function (l) {
      var v = val('f-' + prefijo + '-' + l.c);
      var antes = (viejas && viejas[l.c]) || '';
      if (nuevoEs !== viejoEs && v === antes) return;
      if (v) out[l.c] = v;
    });
    return Object.keys(out).length ? out : undefined;
  }

  function error(txt) {
    var e = document.getElementById('f-error');
    e.textContent = txt;
    e.hidden = false;
    e.scrollIntoView({ block: 'center' });
  }

  function guardarPlato() {
    var ed = editando;
    var o = ed.original;
    var p = ed.plato;
    var nombre = val('f-nombre');
    if (!nombre) return error('Ponle un nombre al plato.');
    var precio = numero(val('f-precio'));
    if (isNaN(precio)) return error('Escribe el precio con números, por ejemplo 12,5.');
    p.nombre = nombre;
    p.precio = precio;
    p.desc = val('f-desc') || undefined;
    if (document.getElementById('f-dos').checked) {
      var p2 = numero(val('f-precio2'));
      if (isNaN(p2)) return error('Escribe el segundo precio con números, por ejemplo 15,9.');
      p.precio2 = p2;
      var et = val('f-etiqueta2') || 'con trufa';
      if (et !== o.etiqueta2) delete p.etiqueta2I;
      p.etiqueta2 = et;
    } else {
      delete p.precio2; delete p.etiqueta2; delete p.etiqueta2I;
    }
    if (ed.sec.grupos) p.grupo = val('f-grupo');
    p.nota = val('f-nota') || undefined;
    p.destacado = document.getElementById('f-dest').checked || undefined;
    p.oculto = document.getElementById('f-oculto').checked || undefined;
    p.n = traducciones('nombre', p.nombre, o.nombre || '', o.n, 'n');
    p.d = traducciones('desc', p.desc || '', o.desc || '', o.d, 'd');
    p.notaI = traducciones('nota', p.nota || '', o.nota || '', o.notaI, 't');
    Object.keys(p).forEach(function (k) { if (p[k] === undefined) delete p[k]; });

    var lista = ed.sec.platos;
    if (ed.nuevo) lista.push(p);
    else lista[lista.map(function (x) { return x.id; }).indexOf(p.id)] = p;
    if (ed.sec.grupos) ordenarPorGrupo(ed.sec);
    cerrarHoja();
    guardarTodo(ed.nuevo ? 'Plato añadido' : 'Guardado en este móvil');
    pintarPanel();
    abrirSeccion(ed.sec.id);
  }

  function ordenarPorGrupo(sec) {
    var orden = Object.keys(sec.grupos);
    sec.platos = sec.platos.map(function (p, i) { return { p: p, i: i }; }).sort(function (a, b) {
      return (orden.indexOf(a.p.grupo) - orden.indexOf(b.p.grupo)) || (a.i - b.i);
    }).map(function (x) { return x.p; });
  }

  function abrirSeccion(id) {
    var boton = app.querySelector('[data-anadir="' + id + '"]');
    var det = boton && boton.closest('details');
    app.querySelectorAll('details.sec-panel').forEach(function (d) { d.open = d === det; });
  }

  function cerrarHoja() {
    if (typeof hoja.close === 'function' && hoja.open) hoja.close(); else hoja.removeAttribute('open');
    editando = null;
  }

  function guardarHorario() {
    var nuevo = [];
    for (var d = 0; d < 7; d++) {
      var cerrado = app.querySelector('[data-cerrado="' + d + '"]').checked;
      var tramos = [];
      if (!cerrado) {
        for (var i = 0; i < 2; i++) {
          var a = app.querySelector('[data-h="' + d + '|' + i + '|0"]').value;
          var b = app.querySelector('[data-h="' + d + '|' + i + '|1"]').value;
          if (a && b) {
            if (b <= a) { avisar(DIAS[d] + ': la hora de cierre tiene que ser después de la de abrir'); return; }
            tramos.push([a, b]);
          } else if (a || b) { avisar(DIAS[d] + ': falta una hora'); return; }
        }
      }
      nuevo.push(tramos);
    }
    datos.horario = nuevo;
    guardarTodo('Horario guardado en este móvil');
    pintarPanel();
  }

  /* ─── Clics ─── */
  app.addEventListener('click', function (ev) {
    var el = ev.target.closest('[data-editar],[data-anadir],[data-accion]');
    if (!el) return;
    if (el.dataset.editar) {
      var b = buscar(el.dataset.editar);
      if (b.plato) abrirEditor(b.sec, b.plato, false);
      return;
    }
    if (el.dataset.anadir) {
      var s = buscar(el.dataset.anadir).sec;
      var g = s.grupos ? Object.keys(s.grupos)[0] : undefined;
      abrirEditor(s, { id: 'n' + Date.now().toString(36), nombre: '', precio: null, alergenos: [], grupo: g }, true);
      return;
    }
    var acc = el.dataset.accion;
    if (acc === 'guardar-aviso') {
      datos.aviso = String(document.getElementById('aviso').value || '').trim();
      guardarTodo(datos.aviso ? 'Aviso guardado' : 'Aviso quitado');
      pintarPanel();
    } else if (acc === 'quitar-aviso') {
      datos.aviso = '';
      guardarTodo('Aviso quitado');
      pintarPanel();
    } else if (acc === 'guardar-horario') {
      guardarHorario();
    } else if (acc === 'pedir-reinicio') {
      document.getElementById('reinicio').innerHTML =
        '<p class="ayuda fuerte">¿Seguro? Se pierden todos los cambios hechos en este móvil.</p>' +
        '<button type="button" class="btn btn-peligro" data-accion="reiniciar">Sí, deshacer todo</button>' +
        '<button type="button" class="btn btn-sec" data-accion="no-reiniciar">No</button>';
    } else if (acc === 'no-reiniciar') {
      pintarPanel();
    } else if (acc === 'reiniciar') {
      AR.volverAFabrica();
      datos = AR.cargar().datos;
      pintarPanel();
      avisar('La carta vuelve a estar como en el papel');
      window.scrollTo(0, 0);
    } else if (acc === 'salir') {
      try { localStorage.removeItem(CLAVE_DENTRO); } catch (e) { /* nada */ }
      pintarEntrada(false);
    }
  });

  app.addEventListener('change', function (ev) {
    var el = ev.target;
    if (el.dataset && el.dataset.hay) {
      var b = buscar(el.dataset.hay);
      if (!b.plato) return;
      if (el.checked) delete b.plato.oculto; else b.plato.oculto = true;
      guardarTodo(el.checked ? b.plato.nombre + ': vuelve a la carta' : b.plato.nombre + ': agotado');
      var fila = el.closest('.fila-plato');
      fila.classList.toggle('agotado', !el.checked);
      fila.querySelector('.int-txt').textContent = el.checked ? 'Hay' : 'Agotado';
      el.setAttribute('aria-label', b.plato.nombre + ': ' + (el.checked ? 'hay' : 'agotado'));
    } else if (el.dataset && el.dataset.cerrado !== undefined) {
      el.closest('fieldset').classList.toggle('cerrado', el.checked);
    }
  });

  hoja.addEventListener('click', function (ev) {
    if (ev.target === hoja) return cerrarHoja();
    var el = ev.target.closest('[data-al],[data-accion]');
    if (!el || !editando) return;
    if (el.dataset.al) {
      var a = el.dataset.al;
      var lista = editando.plato.alergenos || (editando.plato.alergenos = []);
      var i = lista.indexOf(a);
      if (i >= 0) lista.splice(i, 1); else lista.push(a);
      el.setAttribute('aria-pressed', String(i < 0));
      return;
    }
    var acc = el.dataset.accion;
    if (acc === 'cerrar') cerrarHoja();
    else if (acc === 'pedir-borrar') {
      document.getElementById('zona-borrar').innerHTML =
        '<p class="ayuda fuerte">¿Borrar «' + esc(editando.original.nombre) + '» de la carta?</p>' +
        '<button type="button" class="btn btn-peligro" data-accion="borrar">Sí, bórralo</button>' +
        '<button type="button" class="btn btn-sec" data-accion="no-borrar">No</button>';
    } else if (acc === 'no-borrar') {
      document.getElementById('zona-borrar').innerHTML = '<button type="button" class="btn btn-peligro" data-accion="pedir-borrar">Borrar este plato</button>';
    } else if (acc === 'borrar') {
      var sec = editando.sec, id = editando.original.id;
      sec.platos = sec.platos.filter(function (x) { return x.id !== id; });
      cerrarHoja();
      guardarTodo('Plato borrado');
      pintarPanel();
      abrirSeccion(sec.id);
    }
  });

  hoja.addEventListener('close', function () { editando = null; });

  if (dentro()) pintarPanel(); else pintarEntrada(false);
})();
