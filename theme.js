// Pages de thème : un sous-thème à la fois sur ordinateur, sections qui s’ouvrent sur téléphone.
// Sans JavaScript, tous les sous-thèmes restent visibles l’un sous l’autre.
(function () {
  var liens = Array.prototype.slice.call(document.querySelectorAll('.choix a'));
  var sections = Array.prototype.slice.call(document.querySelectorAll('.sous-theme'));
  if (!liens.length || !sections.length) return;

  function ouvrir(section, ouvert) {
    section.classList.toggle('sous-theme--ouvert', ouvert);
    section.querySelector('.sous-theme__bouton').setAttribute('aria-expanded', ouvert ? 'true' : 'false');
  }
  // Sur téléphone, une seule section ouverte à la fois.
  function ouvrirSeul(section) {
    sections.forEach(function (s) { ouvrir(s, s === section); });
  }
  // Glissement d’un peu moins d’une demi-seconde, avec un ralenti à la fin. Un toucher de l’écran l’arrête.
  var glisse = 0;
  function arreter() { cancelAnimationFrame(glisse); }
  ['touchstart', 'wheel'].forEach(function (type) { window.addEventListener(type, arreter, { passive: true }); });
  function glisserVers(section) {
    arreter();
    var depart = window.scrollY;
    var marge = parseFloat(getComputedStyle(section).scrollMarginTop) || 0;
    var trajet = section.getBoundingClientRect().top - marge;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      window.scrollTo({ top: depart + trajet, behavior: 'instant' });
      return;
    }
    var debut = null;
    glisse = requestAnimationFrame(function avancer(temps) {
      if (debut === null) debut = temps;
      var t = Math.min((temps - debut) / 450, 1);
      window.scrollTo({ top: depart + trajet * (1 - Math.pow(1 - t, 3)), behavior: 'instant' });
      if (t < 1) glisse = requestAnimationFrame(avancer);
    });
  }
  function choisir(id) {
    sections.forEach(function (s) { s.classList.toggle('sous-theme--actif', s.id === id); });
    liens.forEach(function (a) {
      if (a.getAttribute('href') === '#' + id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }

  // Sur téléphone, le titre devient un bouton avec le nom court du sous-thème.
  sections.forEach(function (s, i) {
    var bouton = document.createElement('button');
    bouton.type = 'button';
    bouton.className = 'sous-theme__bouton';
    bouton.textContent = liens[i].textContent;
    bouton.setAttribute('aria-controls', 'corps-' + s.id);
    s.querySelector('.sous-theme__titre').appendChild(bouton);
    ouvrir(s, s.classList.contains('sous-theme--ouvert'));
    bouton.addEventListener('click', function () {
      var ouvert = !s.classList.contains('sous-theme--ouvert');
      var avant = bouton.getBoundingClientRect().top;
      if (ouvert) {
        // Les autres notions se referment, « En savoir plus » compris, pour se rouvrir courtes.
        sections.forEach(function (autre) {
          var plus = autre !== s && autre.querySelector('.bouton-depli[aria-expanded="true"]');
          if (plus) plus.click();
        });
        s.classList.add('sous-theme--anime');
        ouvrirSeul(s);
        choisir(s.id);
      } else ouvrir(s, false);
      // Une section refermée plus haut ferait sauter la page : on garde d’abord le titre touché à sa place,
      window.scrollBy({ top: bouton.getBoundingClientRect().top - avant, behavior: 'instant' });
      // puis on le fait glisser en haut de l’écran, sous l’en-tête (scroll-margin-top, styles.css).
      if (ouvert) glisserVers(s);
    });
  });

  liens.forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      var id = a.getAttribute('href').slice(1);
      choisir(id);
      ouvrirSeul(document.getElementById(id));
      history.replaceState(null, '', location.pathname + location.search + '#' + id);
      // Si le début du sous-thème est caché plus haut, on y remonte.
      var haut = document.querySelector('.theme-choix');
      if (haut.getBoundingClientRect().top < 0) haut.scrollIntoView();
    });
  });

  // Un lien vers emotions.html#colere ouvre directement ce sous-thème.
  function selonAdresse() {
    var cible = document.getElementById(location.hash.slice(1));
    if (!cible || sections.indexOf(cible) < 0) return;
    ouvrirSeul(cible);
    choisir(cible.id);
    cible.scrollIntoView();
  }
  window.addEventListener('hashchange', selonAdresse);
  selonAdresse();

  // « Voir les N ateliers » : montre toute la liste, puis place le clavier sur la première carte ajoutée.
  document.querySelectorAll('.voir-ateliers').forEach(function (bouton) {
    bouton.addEventListener('click', function () {
      var liste = document.getElementById(bouton.getAttribute('aria-controls'));
      var cachee = Array.prototype.find.call(liste.children, function (li) { return !li.offsetParent; });
      liste.classList.remove('grille-ateliers--abregee');
      if (cachee) cachee.querySelector('.carte__lien, .lien').focus({ preventScroll: true });
    });
  });

  // Flèche du haut de page (téléphone) : descend aux sous-thèmes, puis s’efface dès qu’on a défilé.
  var fleche = document.querySelector('.theme-haut__defiler');
  if (fleche) {
    fleche.addEventListener('click', function (e) {
      e.preventDefault();
      var doux = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      document.getElementById('sous-themes').scrollIntoView({ behavior: doux ? 'smooth' : 'auto' });
    });
    var selonDefilement = function () { fleche.classList.toggle('theme-haut__defiler--cache', window.scrollY > 40); };
    window.addEventListener('scroll', selonDefilement, { passive: true });
    selonDefilement();
  }

  // Numéros de l’introduction : ouvrent la liste des références au bas de la page, puis « Retour au texte » ramène au numéro.
  var refs = document.getElementById('refs-intro');
  var boutonRefs = document.querySelector('.refs-intro__bouton');
  var appels = document.querySelectorAll('.appel-ref');
  if (refs && boutonRefs && appels.length) {
    var dernier = appels[0];
    appels.forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        dernier = a;
        if (boutonRefs.getAttribute('aria-expanded') !== 'true') boutonRefs.click();
        boutonRefs.focus({ preventScroll: true });
        refs.scrollIntoView({ block: 'center' });
      });
    });
    refs.querySelector('.refs-intro__retour').addEventListener('click', function (e) {
      e.preventDefault();
      dernier.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    });
  }
})();
