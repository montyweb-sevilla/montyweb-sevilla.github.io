/* Monty: modo día / noche y la cuenta que se imprime.
   Lo que eliges (día o noche) se guarda solo en tu navegador, nunca sale de él. No hay cookies. */
(function () {
  var d = document.documentElement, t = null;
  try { t = localStorage.getItem('tema'); } catch (e) {}
  if (t !== 'dia' && t !== 'noche') {
    t = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'noche' : 'dia';
  }
  d.setAttribute('data-tema', t);
  /* Que nadie pueda meter esta web dentro de otra para engañar con clics (clickjacking) */
  if (window.top !== window.self) {
    d.style.display = 'none';
    try { window.top.location.replace(window.self.location.href); } catch (e) {}
  }
  document.addEventListener('DOMContentLoaded', function () {
    /* Ejemplos de otros negocios: van en un desplegable cerrado. Si se llega con #negocios
       (la página vieja «otros negocios» redirige ahí), se abre solo. */
    var abreNegocios = function () {
      var n = document.getElementById('negocios');
      if (n && location.hash === '#negocios' && 'open' in n) n.open = true;
    };
    abreNegocios();
    window.addEventListener('hashchange', abreNegocios);
    var b = document.querySelector('.tema');
    if (b) {
      var pinta = function () {
        var noche = d.getAttribute('data-tema') === 'noche';
        b.setAttribute('aria-pressed', noche ? 'true' : 'false');
        b.querySelector('.tema-txt').textContent = noche ? 'Modo día' : 'Modo noche';
      };
      pinta();
      b.addEventListener('click', function () {
        var n = d.getAttribute('data-tema') === 'noche' ? 'dia' : 'noche';
        d.setAttribute('data-tema', n);
        try { localStorage.setItem('tema', n); } catch (e) {}
        pinta();
      });
    }
    /* La cuenta sale de la impresora cuando llega a la pantalla (una vez; nada si prefieres menos movimiento) */
    var c = document.querySelector('.ticket'), zona = document.querySelector('.impresora');
    var quieto = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (c && zona && !quieto && 'IntersectionObserver' in window) {
      c.classList.add('por-imprimir');
      var o = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) { c.classList.add('imprime'); o.disconnect(); }
        });
      }, { threshold: 0.2 });
      o.observe(zona);
    }
    /* Correo: si el móvil no tiene una aplicación de correo, o la web se abre dentro de WhatsApp o Instagram,
       tocar un enlace «mailto:» no hace nada. Por eso, al tocarlo, también copiamos la dirección y la enseñamos debajo.
       La dirección no sale de tu aparato: solo va a tu portapapeles. */
    var copiaVieja = function (txt) {
      var ok = false, ta = document.createElement('textarea');
      ta.value = txt;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-1000px';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { ok = document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(ta);
      return ok;
    };
    Array.prototype.forEach.call(document.querySelectorAll('a[href^="mailto:"]'), function (a) {
      var dir = '';
      try { dir = decodeURIComponent(a.getAttribute('href').slice(7).split('?')[0]); } catch (e) { return; }
      if (!dir) return;
      var nota = document.createElement('p');
      nota.className = 'correo-nota';
      nota.setAttribute('aria-live', 'polite');
      /* Debajo del botón, o debajo del párrafo donde está el enlace */
      var sitio = a.closest('.cbtn');
      if (sitio) { sitio.appendChild(nota); }
      else {
        var p = a.closest('p') || a;
        p.parentNode.insertBefore(nota, p.nextSibling);
      }
      var avisa = function (copiada) {
        nota.textContent = '¿No se abre tu correo? Escríbeme a ' + dir + (copiada ? ' (ya la tienes copiada)' : '');
      };
      a.addEventListener('click', function () {
        if (window.isSecureContext && navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(dir).then(function () { avisa(true); }, function () { avisa(copiaVieja(dir)); });
        } else {
          avisa(copiaVieja(dir));
        }
      });
    });
  });
})();
