/* Portada: «¿Qué negocio tienes?». Sin JavaScript se ven todos; con él, solo el que eliges. Nada sale del móvil. */
(function () {
  var caja = document.getElementById('chips'), lista = document.querySelector('.nicho-lista');
  if (!caja || !lista) return;
  var lis = [].slice.call(lista.children);
  function pon(id) {
    lis.forEach(function (li, i) {
      var si = li.id === id;
      li.hidden = !si;
      caja.children[i].setAttribute('aria-pressed', String(si));
    });
  }
  lis.forEach(function (li) {
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = li.getAttribute('data-chip');
    b.addEventListener('click', function () { pon(li.id); });
    caja.appendChild(b);
  });
  function delEnlace() {
    var id = location.hash.slice(1);
    return lis.some(function (li) { return li.id === id; }) ? id : '';
  }
  lista.classList.add('uno');
  caja.hidden = false;
  pon(delEnlace() || lis[0].id);
  window.addEventListener('hashchange', function () { var id = delEnlace(); if (id) pon(id); });
})();
