// Signale que JavaScript fonctionne : le menu de téléphone peut alors se replier.
document.documentElement.classList.add('js');

// En-tête fixe : une ombre apparaît quand on défile, et les ancres s'arrêtent sous l'en-tête.
(function () {
  var entete = document.querySelector('.entete');
  if (!entete) return;
  function majHauteur() {
    document.documentElement.style.setProperty('--haut-entete', entete.querySelector('.entete__rangee').offsetHeight + 'px');
  }
  function majOmbre() {
    entete.classList.toggle('entete--defile', window.scrollY > 4);
  }
  majHauteur();
  majOmbre();
  window.addEventListener('resize', majHauteur);
  window.addEventListener('scroll', majOmbre, { passive: true });
})();

// Menu à trois lignes sur téléphone : ouvre ou ferme le menu sous l'en-tête.
(function () {
  var entete = document.querySelector('.entete');
  var bouton = document.querySelector('.menu-mobile');
  if (!entete || !bouton) return;
  function fermer(focusBouton) {
    entete.classList.remove('menu-ouvert');
    bouton.setAttribute('aria-expanded', 'false');
    if (focusBouton) bouton.focus();
  }
  bouton.addEventListener('click', function () {
    var ouvert = entete.classList.toggle('menu-ouvert');
    bouton.setAttribute('aria-expanded', ouvert ? 'true' : 'false');
    // Sur téléphone, la liste des thèmes est déjà dépliée quand le menu s'ouvre.
    if (ouvert) {
      entete.querySelectorAll('.menu__deroulant').forEach(function (bloc) {
        bloc.querySelector('.menu__bouton').setAttribute('aria-expanded', 'true');
        bloc.querySelector('.sous-menu').hidden = false;
      });
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && entete.classList.contains('menu-ouvert')) fermer(true);
  });
})();

// Menu déroulant « Thèmes » : s'ouvre au clic ou au clavier, se ferme avec Échap ou en cliquant ailleurs.
document.querySelectorAll('.menu__deroulant').forEach(function (bloc) {
  var bouton = bloc.querySelector('.menu__bouton');
  var liste = bloc.querySelector('.sous-menu');
  var liens = liste.querySelectorAll('a');

  function ouvrir(focusPremier) {
    bouton.setAttribute('aria-expanded', 'true');
    liste.hidden = false;
    if (focusPremier) liens[0].focus();
  }
  function fermer(focusBouton) {
    bouton.setAttribute('aria-expanded', 'false');
    liste.hidden = true;
    if (focusBouton) bouton.focus();
  }

  bouton.addEventListener('click', function () {
    if (bouton.getAttribute('aria-expanded') === 'true') fermer(false); else ouvrir(false);
  });
  bouton.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); ouvrir(true); }
  });
  liste.addEventListener('keydown', function (e) {
    var i = Array.prototype.indexOf.call(liens, document.activeElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); liens[(i + 1) % liens.length].focus(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); liens[(i - 1 + liens.length) % liens.length].focus(); }
  });
  bloc.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !liste.hidden) { fermer(true); }
  });
  bloc.addEventListener('focusout', function (e) {
    if (!bloc.contains(e.relatedTarget)) fermer(false);
  });
  document.addEventListener('click', function (e) {
    // Le bouton du menu de téléphone ne referme pas la liste des thèmes qu'il vient d'ouvrir.
    if (!bloc.contains(e.target) && !e.target.closest('.menu-mobile')) fermer(false);
  });
});

// Boutons « Lire la suite » et « Voir les ateliers » : chacun ouvre ou ferme son propre panneau.
// Sans JavaScript, les panneaux restent visibles.
document.querySelectorAll('.bouton-depli').forEach(function (bouton) {
  var panneau = document.getElementById(bouton.getAttribute('aria-controls'));
  if (!panneau) return;
  panneau.hidden = true;
  bouton.addEventListener('click', function () {
    var ouvert = bouton.getAttribute('aria-expanded') === 'true';
    bouton.setAttribute('aria-expanded', ouvert ? 'false' : 'true');
    bouton.textContent = ouvert ? bouton.dataset.ouvrir : bouton.dataset.fermer;
    panneau.hidden = ouvert;
  });
});

// Un lien vers un titre qui se déplie (methode.html#references) ouvre son panneau.
(function () {
  function selonAdresse() {
    var cible = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
    var bouton = cible && cible.querySelector(':scope > .bouton-depli');
    if (!bouton) return;
    if (bouton.getAttribute('aria-expanded') !== 'true') bouton.click();
    cible.scrollIntoView();
  }
  window.addEventListener('hashchange', selonAdresse);
  selonAdresse();
})();

// Sommaire en colonne : le sous-thème visible ressort pendant le défilement.
(function () {
  var nav = document.querySelector('.sommaire-num');
  if (!nav || !('IntersectionObserver' in window)) return;
  var liens = Array.prototype.slice.call(nav.querySelectorAll('a[href^="#"]'));
  var sections = liens.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
  var visibles = new Set();
  function marquer() {
    var actif = null;
    for (var i = 0; i < sections.length; i++) { if (visibles.has(sections[i])) { actif = i; break; } }
    // Au bas de la page, le dernier sous-thème visible ressort même s'il ne peut plus monter plus haut.
    var dernier = sections[sections.length - 1];
    if (dernier && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4 &&
        dernier.getBoundingClientRect().top < window.innerHeight) actif = sections.length - 1;
    if (actif === null) return;
    liens.forEach(function (a, i) {
      if (i === actif) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }
  var haut = document.querySelector('.entete__rangee');
  var marge = (haut ? haut.offsetHeight : 80) + 20;
  var obs = new IntersectionObserver(function (entrees) {
    entrees.forEach(function (e) { if (e.isIntersecting) visibles.add(e.target); else visibles.delete(e.target); });
    marquer();
  }, { rootMargin: '-' + marge + 'px 0px -55% 0px' });
  sections.forEach(function (s) { if (s) obs.observe(s); });
  window.addEventListener('scroll', marquer, { passive: true });
})();

// Pied de page sur téléphone : chaque section devient un accordéon qui s'ouvre avec un chevron.
// Sur ordinateur, les colonnes restent ouvertes et le titre redevient un simple titre.
(function () {
  var colonnes = document.querySelectorAll('.pied__colonne');
  if (!colonnes.length || !window.matchMedia) return;
  var mobile = window.matchMedia('(max-width: 640px)');
  var chevron = '<svg class="pied__chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M6 9l6 6 6-6"/></svg>';
  // Une seule section ouverte à la fois. L’ouverture, la fermeture de l’autre et le défilement forment
  // un seul mouvement, au même rythme que les notions des pages de thème (theme.js).
  var animation = 0;
  var finir = null;
  var suivre = true;
  ['touchstart', 'wheel'].forEach(function (type) {
    window.addEventListener(type, function () { suivre = false; }, { passive: true });
  });
  function regler(col, ouvert) {
    col.classList.toggle('pied__colonne--ouverte', ouvert);
    var bouton = col.querySelector('.pied__bouton');
    if (bouton) bouton.setAttribute('aria-expanded', ouvert ? 'true' : 'false');
  }
  function basculer(col) {
    if (finir) finir();
    var ouvrir = !col.classList.contains('pied__colonne--ouverte');
    var changes = Array.prototype.filter.call(colonnes, function (c) {
      return c === col || (ouvrir && c.classList.contains('pied__colonne--ouverte'));
    });
    var listes = changes.map(function (c) { return c.querySelector('ul'); });
    var avant = listes.map(mesurer);
    var depart = window.scrollY;
    changes.forEach(function (c) { regler(c, c === col && ouvrir); });
    var apres = listes.map(mesurer);

    // Défiler seulement si la section ouverte dépasse de l’écran, juste assez pour la voir au complet.
    var arrivee = depart;
    if (ouvrir) {
      var cadre = col.getBoundingClientRect();
      var entete = document.querySelector('.entete__rangee');
      var haut = cadre.top + window.scrollY - (entete ? entete.offsetHeight : 0) - 8;
      var bas = cadre.bottom + window.scrollY - document.documentElement.clientHeight;
      arrivee = Math.max(0, Math.min(Math.max(depart, bas), haut));
    }
    arrivee = Math.min(arrivee, document.documentElement.scrollHeight - document.documentElement.clientHeight);

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      window.scrollTo({ top: arrivee, behavior: 'instant' });
      return;
    }
    function placer(e) {
      listes.forEach(function (liste, i) {
        liste.style.display = 'flex';
        liste.style.overflow = 'hidden';
        liste.style.height = avant[i].h + (apres[i].h - avant[i].h) * e + 'px';
        liste.style.paddingBottom = avant[i].p + (apres[i].p - avant[i].p) * e + 'px';
        liste.style.opacity = apres[i].h ? e : 1 - e;
      });
      if (suivre) window.scrollTo({ top: depart + (arrivee - depart) * e, behavior: 'instant' });
    }
    finir = function () {
      cancelAnimationFrame(animation);
      listes.forEach(function (liste) { liste.removeAttribute('style'); });
      finir = null;
    };
    suivre = true;
    placer(0);
    var debut = null;
    animation = requestAnimationFrame(function avancer(temps) {
      if (debut === null) debut = temps;
      var t = Math.min((temps - debut) / 450, 1);
      placer(1 - Math.pow(1 - t, 3));
      if (t < 1) animation = requestAnimationFrame(avancer); else finir();
    });
  }
  function mesurer(liste) {
    var h = liste.offsetHeight;
    return { h: h, p: h ? parseFloat(getComputedStyle(liste).paddingBottom) : 0 };
  }
  function maj() {
    if (finir) finir();
    colonnes.forEach(function (col) {
      var titre = col.querySelector('.pied__titre');
      var liste = col.querySelector('ul');
      var bouton = titre.querySelector('.pied__bouton');
      if (mobile.matches && !bouton) {
        var texte = titre.textContent;
        bouton = document.createElement('button');
        bouton.type = 'button';
        bouton.className = 'pied__bouton';
        bouton.setAttribute('aria-controls', liste.id);
        bouton.setAttribute('aria-expanded', col.classList.contains('pied__colonne--ouverte') ? 'true' : 'false');
        bouton.innerHTML = '<span></span>' + chevron;
        bouton.firstChild.textContent = texte;
        bouton.addEventListener('click', function () { basculer(col); });
        titre.textContent = '';
        titre.appendChild(bouton);
      } else if (!mobile.matches && bouton) {
        titre.textContent = bouton.textContent;
      }
    });
  }
  maj();
  if (mobile.addEventListener) mobile.addEventListener('change', maj); else mobile.addListener(maj);
})();

// « Vous avez animé cet atelier ? » : la phrase ouvre une petite bulle avec le lien courriel.
// La bulle se ferme avec le X, Échap, un deuxième clic sur la phrase ou un clic ailleurs.
document.querySelectorAll('.avis').forEach(function (bloc) {
  var bouton = bloc.querySelector('.avis__bouton');
  var bulle = bloc.querySelector('.avis__bulle');
  function basculer(ouvrir) {
    bouton.setAttribute('aria-expanded', ouvrir ? 'true' : 'false');
    bulle.classList.toggle('avis__bulle--ouverte', ouvrir);
    if (ouvrir) bulle.scrollIntoView({ block: 'nearest' });
  }
  function estOuverte() { return bouton.getAttribute('aria-expanded') === 'true'; }
  bouton.addEventListener('click', function () { basculer(!estOuverte()); });
  bloc.querySelector('.avis__fermer').addEventListener('click', function () { basculer(false); bouton.focus(); });
  bloc.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && estOuverte()) { basculer(false); bouton.focus(); }
  });
  bloc.addEventListener('focusout', function (e) {
    if (e.relatedTarget && !bloc.contains(e.relatedTarget)) basculer(false);
  });
  document.addEventListener('click', function (e) { if (!bloc.contains(e.target)) basculer(false); });
});

// « Partager cet atelier » : sur téléphone et tablette, ouvre le menu de partage de l'appareil.
// Ailleurs, ou si ce menu manque, ouvre un petit menu : copier le lien, courriel, autres applications.
// Le menu se ferme avec Échap, un deuxième clic sur le bouton ou un clic ailleurs.
document.querySelectorAll('.partage').forEach(function (bloc) {
  var bouton = bloc.querySelector('.partage__bouton');
  var menu = bloc.querySelector('.partage__menu');
  var copier = bloc.querySelector('.partage__copier');
  var autres = bloc.querySelector('.partage__autres');
  var secours = bloc.querySelector('.partage__secours');
  var champ = secours.querySelector('input');
  var annonce = bloc.querySelector('[role="status"]');
  var donnees = { title: bloc.dataset.titre, url: bloc.dataset.lien };
  var partageAppareil = !!navigator.share && (!navigator.canShare || navigator.canShare(donnees));
  var tactile = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;

  function estOuvert() { return !menu.hidden; }
  function marquerCopie(faite) {
    copier.classList.toggle('partage__copier--fait', faite);
    copier.querySelector('span').textContent = faite ? 'Lien copié' : 'Copier le lien';
    annonce.textContent = faite ? 'Lien copié' : '';
  }
  function basculer(ouvrir) {
    menu.hidden = !ouvrir;
    bouton.setAttribute('aria-expanded', ouvrir ? 'true' : 'false');
    marquerCopie(false);
    secours.hidden = true;
    if (ouvrir) menu.scrollIntoView({ block: 'nearest' });
  }
  function choix() { return Array.prototype.slice.call(menu.querySelectorAll('li:not([hidden]) .partage__choix')); }

  // Menu de partage de l'appareil. S'il refuse de s'ouvrir, il reste la copie et le courriel.
  function partagerAppareil() {
    navigator.share(donnees).then(function () { basculer(false); }, function (erreur) {
      if (erreur && erreur.name === 'AbortError') return; // la personne a fermé le menu
      partageAppareil = false;
      autres.parentNode.hidden = true;
      basculer(true);
      choix()[0].focus();
    });
  }

  // Copie de secours : le lien est montré et sélectionné, puis copié si le navigateur l'accepte.
  function copieSecours() {
    secours.hidden = false;
    champ.focus();
    champ.select();
    var faite = false;
    try { faite = document.execCommand('copy'); } catch (e) { faite = false; }
    if (faite) {
      secours.hidden = true;
      copier.focus();
      marquerCopie(true);
    } else {
      menu.scrollIntoView({ block: 'nearest' });
    }
  }

  autres.parentNode.hidden = !partageAppareil;
  if (partageAppareil && tactile) {
    bouton.removeAttribute('aria-expanded');
    bouton.removeAttribute('aria-controls');
  }

  bouton.addEventListener('click', function () {
    if (partageAppareil && tactile) partagerAppareil(); else basculer(!estOuvert());
  });
  copier.addEventListener('click', function () {
    marquerCopie(false);
    secours.hidden = true;
    if (!navigator.clipboard || !navigator.clipboard.writeText) { copieSecours(); return; }
    navigator.clipboard.writeText(donnees.url).then(function () { marquerCopie(true); }, copieSecours);
  });
  autres.addEventListener('click', partagerAppareil);
  champ.addEventListener('focus', function () { champ.select(); });

  bloc.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && estOuvert()) { basculer(false); bouton.focus(); return; }
    if ((e.key !== 'ArrowDown' && e.key !== 'ArrowUp') || e.target === champ) return;
    if (e.target === bouton) {
      if (e.key === 'ArrowUp' || (partageAppareil && tactile)) return;
      e.preventDefault();
      if (!estOuvert()) basculer(true);
      choix()[0].focus();
      return;
    }
    var liste = choix();
    var i = liste.indexOf(document.activeElement);
    if (i < 0) return;
    e.preventDefault();
    liste[(i + (e.key === 'ArrowDown' ? 1 : -1) + liste.length) % liste.length].focus();
  });
  bloc.addEventListener('focusout', function (e) {
    if (estOuvert() && e.relatedTarget && !bloc.contains(e.relatedTarget)) basculer(false);
  });
  document.addEventListener('click', function (e) {
    if (estOuvert() && !bloc.contains(e.target)) basculer(false);
  });
});
