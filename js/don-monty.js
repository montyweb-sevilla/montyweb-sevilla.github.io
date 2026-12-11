/* Don Monty: modo día / noche y la cuenta que se imprime.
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
  });
})();
