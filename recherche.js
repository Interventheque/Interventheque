// Recherche et filtres des ateliers. Tout se passe dans le navigateur : rien n’est envoyé ni enregistré.
// L’état est gardé après le # de l’adresse (ex. ateliers.html#q=colere&age=8-a-10-ans),
// une partie que le navigateur ne transmet pas au serveur.
(function () {
  var formulaire = document.querySelector('.recherche');
  var champ = document.getElementById('champ-recherche');
  if (!formulaire || !champ) return;
  var source = document.getElementById('fiches');

  // Accueil : la barre de recherche mène à la page Ateliers.
  if (!source) {
    formulaire.addEventListener('submit', function (e) {
      e.preventDefault();
      var q = champ.value.trim();
      location.href = 'ateliers.html' + (q ? '#q=' + encodeURIComponent(q) : '');
    });
    return;
  }

  /* ---- Mots ---- */
  var VIDES = ' a ai au aux avec ce ces comment d dans de des du elle en est et faire il j je l la le les leur leurs ma mes moi mon n ne nos notre on ou par pas pour qu que qui s sa se ses son sont sur t ta te tes toi ton tu un une vos votre atelier ateliers activite activites jeune jeunes ans ';

  // Sans accents, majuscules ni ponctuation.
  function simplifier(texte) {
    return String(texte || '').toLowerCase().replace(/œ/g, 'oe').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, ' ').trim();
  }
  function decouper(texte) {
    return simplifier(texte).split(' ').filter(function (m) { return m && VIDES.indexOf(' ' + m + ' ') < 0; })
      .map(function (m) { return m.length > 3 ? m.replace(/[sx]$/, '') : m; });
  }
  // Nombre de lettres à changer, ajouter, retirer ou inverser pour passer d’un mot à l’autre.
  function ecart(a, b) {
    var d = [], i, j;
    for (i = 0; i <= a.length; i++) { d[i] = [i]; }
    for (j = 0; j <= b.length; j++) { d[0][j] = j; }
    for (i = 1; i <= a.length; i++) for (j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
    return d[a.length][b.length];
  }
  // 1 : même mot ; 0,7 : début du mot (« anxi ») ou mot de la même famille (« stressé » et « stress »).
  function proche(cherche, mot) {
    if (cherche === mot) return 1;
    if (mot.indexOf(cherche) === 0) return .7;
    if (mot.length > 4 && cherche.indexOf(mot) === 0 && cherche.length - mot.length < 4) return .7;
    return 0;
  }
  function faute(cherche, mot) {
    var permis = cherche.length > 7 ? 2 : cherche.length > 4 ? 1 : 0;
    return permis && Math.abs(cherche.length - mot.length) <= permis && ecart(cherche, mot) <= permis ? .5 : 0;
  }

  // Ce qui reste de la recherche une fois l’âge retiré, sans virgule ni espace en trop.
  function nettoyer(texte) { return texte.replace(/\s+/g, ' ').replace(/^[\s,]+|[\s,]+$/g, ''); }

  /* ---- Fiches : un mot trouvé dans le titre compte plus que dans la description ---- */
  var fiches = JSON.parse(source.textContent);
  var POIDS = { titre: 10, mots: 6, notion: 4, nomTheme: 4, competence: 3, texte: 1 };
  function preparer(fiche, li) {
    fiche.li = li;
    fiche.index = Object.keys(POIDS).map(function (cle) { return { poids: POIDS[cle], mots: decouper(fiche[cle]) }; });
    return fiche;
  }
  var grille = document.getElementById('liste-ateliers');
  var cartes = grille.querySelectorAll('li:not(.liste__a-venir)');
  var aVenir = grille.querySelectorAll('.liste__a-venir');
  var ateliers = fiches.ateliers.map(function (f, i) { return preparer(f, cartes[i]); });
  var notions = fiches.notions.map(function (f) { return preparer(f); });
  var tout = ateliers.concat(notions);

  function pointsDuMot(fiche, mot, comparer) {
    return fiche.index.reduce(function (max, partie) {
      return partie.mots.reduce(function (m, x) { return Math.max(m, comparer(mot, x) * partie.poids); }, max);
    }, 0);
  }
  // Donne à chaque fiche ses points et le nombre de mots trouvés.
  function noter(mots) {
    tout.forEach(function (f) { f.points = 0; f.trouves = 0; });
    mots.forEach(function (mot) {
      var notes = tout.map(function (f) { return pointsDuMot(f, mot, proche); });
      // Une faute de frappe n’est supposée que si le mot n’existe nulle part.
      if (!notes.some(Boolean)) notes = tout.map(function (f) { return pointsDuMot(f, mot, faute); });
      notes.forEach(function (n, i) { if (n) { tout[i].points += n; tout[i].trouves++; } });
    });
    // Tous les mots, sinon ce qui s’en approche le plus (au moins la moitié des mots).
    var max = tout.reduce(function (m, f) { return Math.max(m, f.trouves); }, 0);
    var seuil = max * 2 >= mots.length ? Math.max(max, 1) : Infinity;
    tout.forEach(function (f) { f.garde = !mots.length || f.trouves >= seuil; });
  }

  /* ---- Âges ---- */
  function trancheDe(id) { return fiches.ages.filter(function (a) { return a.id === id; })[0]; }
  function bornes(texte) { var n = String(texte).match(/\d+/g).map(Number); return { min: n[0], max: n[1] || n[0] }; }
  function seCroisent(a, b) {
    return a.min === a.max ? a.min >= b.min && a.min <= b.max : a.min < b.max && b.min < a.max;
  }
  // « 12 à 14 ans », « 13 ans », « 3e année », « sec 2 », « primaire », « ados »… écrits dans la recherche.
  var AGES_ECRITS = [
    [/(\d{1,2})\s*(?:ans?)?\s*(?:à|a|-|–|et|ou)\s*(\d{1,2})(?:\s*ans?)?(?![a-zà-ÿ\d])/i, function (m) { return { min: +m[1], max: +m[2] }; }],
    [/(\d{1,2})\s*ans?(?![a-zà-ÿ])/i, function (m) { return { min: +m[1], max: +m[1] }; }],
    [/([1-6])\s*(?:re|ère|ere|e|è|ème|eme)?\s*ann[ée]e(?:\s*du)?(?:\s*primaire)?/i, function (m) { var d = 6 + 2 * Math.floor((m[1] - 1) / 2); return { min: d, max: d + 2 }; }],
    [/(?:secondaire|sec\.?)\s*([1-5])/i, function (m) { return m[1] < 3 ? { min: 12, max: 14 } : { min: 14, max: 17 }; }],
    [/([1-5])\s*(?:re|e|è|ème|eme)?\s*secondaire/i, function (m) { return m[1] < 3 ? { min: 12, max: 14 } : { min: 14, max: 17 }; }],
    [/(?:au\s+)?primaire/i, function () { return { min: 6, max: 12 }; }],
    [/(?:au\s+)?secondaire|\bados?\b|adolescent(?:·?e)?s?/i, function () { return { min: 12, max: 17 }; }]
  ];
  function ageEcrit(texte) {
    for (var i = 0; i < AGES_ECRITS.length; i++) {
      var m = texte.match(AGES_ECRITS[i][0]);
      if (m) return { bornes: AGES_ECRITS[i][1](m), reste: texte.replace(m[0], ' ') };
    }
    return { bornes: null, reste: texte };
  }

  /* ---- Filtres : c = { age: bornes, theme, duree } ; un critère vide laisse tout passer ---- */
  function nomDuree(id) { return fiches.durees.filter(function (d) { return d.id === id; })[0].nom; }
  // Âge et durée : la même version de l’atelier doit convenir aux deux.
  function versionConvient(v, c) {
    return (!c.age || seCroisent(c.age, bornes(v.age))) && (!c.duree || v.duree === nomDuree(c.duree));
  }
  function versions(fiche, c) { return fiche.versions.filter(function (v) { return versionConvient(v, c); }); }
  function convient(fiche, c) {
    return (!c.theme || fiche.theme === c.theme || fiche.theme2 === c.theme)
      && (fiche.versions.length ? versions(fiche, c).length > 0 : versionConvient(fiche, c));
  }
  /* ---- Tri par durée : selon la version qui convient, s’il y en a plusieurs ---- */
  function rangDuree(d) { return fiches.durees.map(function (x) { return x.nom; }).indexOf(d); }
  var parDate = ateliers.slice().sort(function (a, b) { return a.publie < b.publie ? 1 : a.publie > b.publie ? -1 : 0; });
  function cleDeTri(fiche, c) {
    var liste = fiche.versions.length ? versions(fiche, c) : [fiche];
    return Math.min.apply(null, liste.map(function (v) { return rangDuree(v.duree); }));
  }

  /* ---- Carte : avec un âge ou une durée choisis, un atelier à plusieurs versions montre et ouvre la bonne ---- */
  ateliers.forEach(function (f) {
    if (!f.versions.length) return;
    var img = f.li.querySelector('.carte__apercu');
    var infos = f.li.querySelectorAll('.carte__infos > span');
    var liens = f.li.querySelectorAll('.carte__lien');
    var texte = f.li.querySelector('.carte__texte');
    var base = liens[0].getAttribute('href');
    var depart = { src: img.getAttribute('src'), age: infos[0].lastChild.data, duree: infos[1].lastChild.data, texte: texte.textContent };
    var insecable = function (t) { return t.replace(/ (ans|min)$/, '\u00a0$1'); };
    f.montrer = function (v) {
      var src = v ? 'images/ateliers/' + v.apercu : depart.src;
      if (img.getAttribute('src') !== src) img.setAttribute('src', src);
      infos[0].lastChild.data = v ? insecable(v.age + ' ans') : depart.age;
      texte.textContent = v && v.texte ? v.texte : depart.texte;
      infos[1].lastChild.data = v ? insecable(v.duree) : depart.duree;
      liens.forEach(function (a) { a.setAttribute('href', base + (v ? '#' + v.id : '')); });
    };
  });

  /* ---- Affichage ---- */
  var boutons = Array.prototype.slice.call(document.querySelectorAll('[data-filtre]'));
  var titre = document.getElementById('titre-resultats');
  var liste = document.getElementById('notions');
  var bloc = document.getElementById('notions-trouvees');
  var plus = document.querySelector('.notions-trouvees__plus');
  var vide = document.querySelector('.liste__vide');
  var effacer = document.querySelector('.liste__entete .liste__effacer');
  var FILTRES = ['age', 'theme', 'duree'];
  var etat = { age: '', theme: '', duree: '', tri: '' };

  /* Menus des filtres : un seul ouvert à la fois ; Échap ou un clic ailleurs le ferme. */
  var menus = Array.prototype.slice.call(document.querySelectorAll('.filtre > .filtre__bouton'));
  function choixDe(menu) { return document.getElementById(menu.getAttribute('aria-controls')); }
  function ouvrir(menu) {
    menus.forEach(function (m) {
      m.setAttribute('aria-expanded', String(m === menu));
      choixDe(m).hidden = m !== menu;
    });
    if (!menu) return;
    // Près du bord droit, le menu s’aligne à droite de son bouton pour ne pas sortir de l’écran.
    var choix = choixDe(menu), large = document.documentElement.clientWidth;
    choix.style.left = '0px';
    var trop = choix.getBoundingClientRect().right - (large - 12);
    if (trop > 0) choix.style.left = -trop + 'px';
  }
  menus.forEach(function (m) {
    m.addEventListener('click', function () { ouvrir(m.getAttribute('aria-expanded') === 'true' ? null : m); });
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('.filtre')) ouvrir(null); });
  document.addEventListener('keydown', function (e) {
    var ouvert = menus.filter(function (m) { return m.getAttribute('aria-expanded') === 'true'; })[0];
    if (e.key === 'Escape' && ouvert) { ouvrir(null); ouvert.focus(); }
    else if (e.key === 'Escape' && !fond.hidden) fermerPanneau();
    // Le clavier reste dans le panneau tant qu’il est ouvert.
    else if (e.key === 'Tab' && !fond.hidden) {
      var arrets = Array.prototype.filter.call(panneau.querySelectorAll('button'), function (b) { return b.offsetParent && !b.disabled; });
      var bout = e.shiftKey ? arrets[0] : arrets[arrets.length - 1];
      if (document.activeElement === bout) { e.preventDefault(); (e.shiftKey ? arrets[arrets.length - 1] : arrets[0]).focus(); }
    }
  });

  /* Téléphone : les filtres dans un panneau au bas de l’écran */
  var panneau = document.getElementById('panneau-filtres');
  var fond = document.querySelector('.filtres__fond');
  var ouvrirPanneau = document.querySelector('.filtres__ouvrir');
  var voir = document.querySelector('.filtres__voir');
  function basculer(ouvert) {
    fond.hidden = !ouvert;
    panneau.classList.toggle('filtres__panneau--ouvert', ouvert);
    panneau.setAttribute('role', ouvert ? 'dialog' : 'group');
    if (ouvert) panneau.setAttribute('aria-modal', 'true'); else panneau.removeAttribute('aria-modal');
    ouvrirPanneau.setAttribute('aria-expanded', String(ouvert));
    document.documentElement.classList.toggle('sans-defilement', ouvert);
    ouvrir(null);
  }
  function fermerPanneau() { basculer(false); ouvrirPanneau.focus(); }
  ouvrirPanneau.addEventListener('click', function () { basculer(true); panneau.querySelector('.filtres__fermer').focus(); });
  [fond, voir, panneau.querySelector('.filtres__fermer')].forEach(function (e) { e.addEventListener('click', fermerPanneau); });
  // Tablette tournée ou fenêtre agrandie : retour aux menus sur une ligne.
  window.matchMedia('(min-width: 761px)').addEventListener('change', function (e) { if (e.matches && !fond.hidden) basculer(false); });
  document.querySelector('.filtres').hidden = false;

  /* ---- Longue liste : 15 ateliers à la fois, 10 sur téléphone ---- */
  var suite = document.querySelector('.liste__suite');
  function parPage() { return window.matchMedia('(max-width: 640px)').matches ? 10 : 15; }
  // Gardé avec la page dans l’historique du navigateur : au retour d’un atelier, la liste est aussi longue qu’au départ.
  var montres = (history.state && history.state.montres) || parPage();
  function couper(visibles) {
    visibles.forEach(function (f, i) { f.li.hidden = i >= montres; });
    suite.hidden = visibles.length <= montres;
    suite.querySelector('.liste__compte').textContent = montres + ' ateliers sur ' + visibles.length;
  }

  function afficher() {
    var ecrit = ageEcrit(champ.value);
    var age = trancheDe(etat.age) || ecrit.bornes;
    var mots = decouper(ecrit.reste);
    noter(mots);

    var criteres = { age: age, theme: etat.theme, duree: etat.duree };
    var visibles = ateliers.filter(function (f) { return f.garde && convient(f, criteres); });
    ateliers.forEach(function (f) {
      f.li.hidden = visibles.indexOf(f) < 0;
      if (!f.montrer) return;
      // Plusieurs versions possibles (« ados », « 12 ans ») : la carte garde l’étendue complète.
      var v = age || etat.duree ? versions(f, criteres) : [];
      f.montrer(v.length === 1 ? v[0] : null);
    });
    // Le tri choisi ; à égalité ou sans tri, les plus pertinents, puis l’ordre suggéré (_includes/ordre-equilibre.html).
    visibles.forEach(function (f) { f.cle = etat.tri === 'date' ? parDate.indexOf(f) : etat.tri ? cleDeTri(f, criteres) : 0; });
    visibles.sort(function (a, b) { return a.cle - b.cle || b.points - a.points || ateliers.indexOf(a) - ateliers.indexOf(b); })
      .concat(ateliers.filter(function (f) { return f.li.hidden; }))
      .forEach(function (f) { grille.insertBefore(f.li, aVenir[0] || null); });
    couper(visibles);

    // Âge écrit dans la recherche : le menu affiche la même tranche.
    var ageChoisi = etat.age;
    if (!ageChoisi && ecrit.bornes) {
      var t = fiches.ages.filter(function (a) { return ecrit.bornes.min === a.min && ecrit.bornes.max === a.max; })[0];
      ageChoisi = t ? t.id : '';
    }
    boutons.forEach(function (b) {
      var filtre = b.dataset.filtre, v = b.dataset.valeur;
      var choisi = v === (filtre === 'age' ? ageChoisi : etat[filtre]);
      b.setAttribute('aria-pressed', String(choisi));
      if (filtre === 'tri') {
        // Pendant une recherche, l’ordre de départ est la pertinence.
        if (!v) b.firstElementChild.textContent = mots.length ? 'Les plus pertinents' : 'Ordre suggéré';
        return;
      }
      // Nombre d’ateliers avec ce choix, selon la recherche et les autres filtres.
      var c = Object.assign({}, criteres);
      c[filtre] = filtre === 'age' ? trancheDe(v) : v;
      var nombre = ateliers.filter(function (f) { return f.garde && convient(f, c); }).length;
      b.disabled = !!v && !choisi && !nombre;
      b.querySelector('.filtre__nombre').textContent = nombre;
    });
    menus.forEach(function (m) {
      var nom = m.querySelector('[data-nom]'), choix = choixDe(m).querySelector('[aria-pressed="true"]');
      var valeur = choix && choix.dataset.valeur ? choix.firstElementChild.textContent : '';
      nom.textContent = nom.dataset.nom + (valeur ? '\u00a0: ' + valeur : '');
      m.classList.toggle('filtre__bouton--actif', !!valeur);
    });

    var choisis = FILTRES.filter(function (x) { return x === 'age' ? age : etat[x]; }).length;
    var actif = !!(champ.value.trim() || choisis);
    var n = visibles.length;
    ouvrirPanneau.lastElementChild.textContent = 'Filtrer' + (choisis ? ' (' + choisis + ')' : '');
    ouvrirPanneau.classList.toggle('filtre__bouton--actif', !!choisis);
    voir.textContent = n ? 'Voir ' + n + (n > 1 ? ' ateliers' : ' atelier') : 'Aucun atelier';
    panneau.querySelector('.filtres__effacer').hidden = !choisis;
    var cherche = nettoyer(ecrit.reste);
    var pour = mots.length ? ' pour «\u00a0' + cherche + '\u00a0»' : '';
    var titreNeuf = !actif ? 'Tous les ateliers' : (n ? n + (n > 1 ? ' ateliers' : ' atelier') : 'Aucun atelier') + pour;
    if (titre.textContent !== titreNeuf) titre.textContent = titreNeuf;
    effacer.hidden = !actif;
    aVenir.forEach(function (li) { li.hidden = actif; });
    grille.hidden = !n;

    // Notions : en cartes si la recherche en trouve, sinon « Explorer par thème », toujours avec les quatre thèmes, peu importe les filtres.
    var trouvees = mots.length ? notions.filter(function (f) { return f.garde && (!etat.theme || f.theme === etat.theme); })
      .sort(function (a, b) { return b.points - a.points || notions.indexOf(a) - notions.indexOf(b); }) : [];
    montrerNotions(trouvees);
    liste.hidden = trouvees.length > 0;

    vide.hidden = n > 0;
    if (!n) {
      vide.textContent = (trouvees.length ? 'Nous n’avons pas encore d’atelier sur ce sujet. En attendant, vous pouvez lire nos explications ci-dessous.'
        : 'Essayez un autre mot, ou explorez les thèmes ci-dessous.') + ' Vous avez un atelier qui fonctionne\u00a0? ';
      var lien = document.createElement('a');
      lien.href = 'https://forms.gle/kcJ83u1S3pxpbQCv7'; lien.target = '_blank'; lien.rel = 'noopener';
      lien.textContent = 'Proposez-le à la communauté';
      vide.append(lien, '.');
    }
  }

  /* ---- Cartes de notion ---- */
  function element(balise, classe, texte) {
    var e = document.createElement(balise);
    e.className = classe;
    if (texte) e.textContent = texte;
    return e;
  }
  // Début de la définition affichée sur la page du thème, sans les numéros de référence.
  function extrait(html) {
    var texte = new DOMParser().parseFromString(String(html || '').replace(/<sup>.*?<\/sup>/g, ''), 'text/html').body.textContent.trim();
    var phrases = texte.match(/[^.!?]+[.!?]+(?=\s|$)/g) || [texte], garde = '';
    while (phrases.length && garde.length < 60) garde += phrases.shift();
    return garde.trim();
  }
  function carteNotion(f) {
    var li = document.createElement('li'), carte = element('article', 'carte carte--notion');
    var lien = element('a', 'lien lien--souligne', 'En savoir plus');
    lien.href = f.lien;
    lien.append(element('span', 'visuellement-cache', ' : ' + f.titre));
    carte.append(element('h3', 'carte__titre', f.titre), element('p', 'carte__definition', extrait(f.definition)), lien);
    li.append(carte);
    return li;
  }
  function montrerNotions(trouvees) {
    var ul = bloc.querySelector('ul'), PREMIERES = 3;
    bloc.hidden = !trouvees.length;
    ul.replaceChildren.apply(ul, trouvees.slice(0, PREMIERES).map(carteNotion));
    var reste = trouvees.slice(PREMIERES);
    plus.hidden = !reste.length;
    plus.textContent = reste.length > 1 ? 'Voir ' + reste.length + ' autres notions' : 'Voir une autre notion';
    plus.onclick = function () {
      var cartes = reste.map(carteNotion);
      ul.append.apply(ul, cartes);
      plus.hidden = true;
      cartes[0].querySelector('a').focus();
    };
  }

  /* ---- Adresse ---- */
  function lire() {
    var h = location.hash.slice(1);
    if (h && !/^(q|age|theme|duree|tri)=/.test(h)) return false; // une ancre, comme « Aller au contenu »
    var p = new URLSearchParams(h);
    champ.value = p.get('q') || '';
    var existe = function (filtre, v) { return boutons.some(function (b) { return b.dataset.filtre === filtre && b.dataset.valeur === v; }) ? v : ''; };
    FILTRES.concat('tri').forEach(function (x) { etat[x] = existe(x, p.get(x) || ''); });
    return true;
  }
  function ecrire() {
    var p = new URLSearchParams();
    if (champ.value.trim()) p.set('q', champ.value.trim());
    FILTRES.concat('tri').forEach(function (x) { if (etat[x]) p.set(x, etat[x]); });
    var h = p.toString();
    history.replaceState({ montres: montres }, '', location.pathname + location.search + (h ? '#' + h : ''));
  }
  // Une nouvelle recherche, un filtre ou un tri ramène au début de la liste.
  function changer() { montres = parPage(); ecrire(); afficher(); }
  suite.querySelector('.liste__plus').addEventListener('click', function () {
    var premier = montres;
    montres += parPage();
    ecrire();
    afficher();
    // Le clavier passe à la première carte ajoutée, sans faire bouger la page.
    grille.children[premier].querySelector('.carte__lien').focus({ preventScroll: true });
  });

  var delai;
  champ.addEventListener('input', function () { clearTimeout(delai); delai = setTimeout(changer, 150); });
  formulaire.addEventListener('submit', function (e) { e.preventDefault(); clearTimeout(delai); changer(); champ.blur(); });
  boutons.forEach(function (b) {
    b.addEventListener('click', function () {
      // Le choix d’âge remplace l’âge écrit dans la recherche.
      if (b.dataset.filtre === 'age') champ.value = nettoyer(ageEcrit(champ.value).reste);
      etat[b.dataset.filtre] = b.dataset.valeur;
      changer();
      ouvrir(null);
      menus.filter(function (m) { return choixDe(m).contains(b); })[0].focus();
    });
  });
  function sansFiltres() { FILTRES.forEach(function (x) { etat[x] = ''; }); }
  effacer.addEventListener('click', function () { champ.value = ''; sansFiltres(); changer(); champ.focus(); });
  // Dans le panneau, on efface les filtres sans perdre les mots cherchés.
  panneau.querySelector('.filtres__effacer').addEventListener('click', function () {
    champ.value = nettoyer(ageEcrit(champ.value).reste);
    sansFiltres(); changer(); ouvrir(null); voir.focus();
  });
  window.addEventListener('hashchange', function () { if (lire()) { montres = parPage(); afficher(); } });
  lire();
  afficher();
})();
