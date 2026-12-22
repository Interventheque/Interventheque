// Atelier offert à plusieurs âges : l’adresse (ex. #10-a-12-ans) dit quelle version montrer.
(function () {
  var liens = Array.prototype.slice.call(document.querySelectorAll('.versions__ages a'));
  if (!liens.length) return;
  var ids = liens.map(function (a) { return a.hash.slice(1); });
  function montrer() {
    var id = location.hash.slice(1);
    if (ids.indexOf(id) < 0) {
      if (id) return; // autre ancre, comme « Aller au contenu »
      id = ids[0];
    }
    liens.forEach(function (a, i) {
      if (ids[i] === id) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
    document.querySelectorAll('[data-age]').forEach(function (e) { e.hidden = e.dataset.age !== id; });
  }
  window.addEventListener('hashchange', montrer);
  montrer();
})();
