// Notre méthode : la fiche passe d’un âge à l’autre, jusqu’à ce qu’on choisisse un âge ou qu’on mette en pause.
(function () {
  var bloc = document.querySelector('.exemple');
  if (!bloc) return;
  var boutons = Array.prototype.slice.call(bloc.querySelectorAll('.exemple__ages button'));
  var vues = Array.prototype.slice.call(bloc.querySelectorAll('.exemple__vue'));
  var pause = bloc.querySelector('.exemple__pause');
  var DUREE = 5000;
  // L’âge affiché à l’arrivée est celui marqué « est-visible » dans la page
  var actuel = vues.findIndex(function (v) { return v.classList.contains('est-visible'); });
  var enMarche = false, visible = false, minuterie;

  function montrer(i) {
    actuel = i;
    boutons.forEach(function (b, j) { b.setAttribute('aria-pressed', String(j === i)); });
    vues.forEach(function (v, j) { v.classList.toggle('est-visible', j === i); });
  }
  function planifier() {
    clearInterval(minuterie);
    if (enMarche && visible) minuterie = setInterval(function () { montrer((actuel + 1) % vues.length); }, DUREE);
  }
  function regler(marche) {
    enMarche = marche;
    pause.textContent = marche ? 'Mettre en pause' : 'Faire défiler les âges';
    planifier();
  }

  boutons.forEach(function (b, i) {
    b.addEventListener('click', function () { montrer(i); regler(false); });
  });
  pause.addEventListener('click', function () { regler(!enMarche); });
  pause.hidden = false;

  // Pas de défilement automatique si l’appareil demande moins d’animations
  regler(!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  // Le défilement commence seulement quand la fiche est à l’écran
  new IntersectionObserver(function (e) {
    visible = e[e.length - 1].isIntersecting;
    planifier();
  }, { threshold: .4 }).observe(bloc);
})();
