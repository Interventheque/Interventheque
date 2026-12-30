# Interventhèque

Des ateliers prêts à animer, partagés entre intervenant·es.

Le site est fait en HTML et CSS tout simples (palette Pousse), publié avec GitHub Pages.

- `index.html` : la page d'accueil (issue de l'essai D, avec le pied de page « plan du site » `_includes/pied-plan.html`)
- `emotions.html` : la page du thème Émotions
- `ateliers.html` : la page « Ateliers et outils » (recherche, filtres, notions). Son nom se change dans `_config.yml` (`nom_page_ateliers`)
- `recherche.js` : la recherche et les filtres. Tout se passe dans le navigateur : ce qu’on cherche reste après le `#` de l’adresse et n’est envoyé à aucun serveur
- `_data/themes.yml` : thèmes et sous-thèmes de la recherche, avec leurs mots-clés. `_data/ages.yml`, `durees.yml` et `tris.yml` : choix des autres menus
- `bientot.html` : la page « Bientôt » pour les sections pas encore prêtes
- `404.html` : la page affichée quand une adresse n’existe pas
- `apropos.html` : la page À propos
- `_includes/entete.html` : le menu du haut, commun à toutes les pages
- `_includes/pied.html` : le pied de page, commun à toutes les pages
- `styles.css` : les couleurs, les polices et la mise en page
- `_includes/partage.html` : l'aperçu des liens partagés. L'adresse du site est dans `_config.yml` (`url_site`)
- `menu.js` : le menu déroulant Thèmes, les boutons qui se déplient et le menu « Partager cet atelier »
- `assets/` : le logo et les icônes
- `polices/` : les polices Young Serif et Instrument Sans, hébergées sur le site (licence OFL), pour ne pas passer par Google Fonts

Pour changer le menu ou le pied de page, il suffit de modifier le fichier dans `_includes/` : toutes les pages suivent.

## Ajouter un atelier

1. Mettre le PDF et la page de l'atelier dans `ateliers/` (copier `japprends-les-emotions.html`), et l'aperçu dans `images/ateliers/`.
   - Nom du PDF : `Titre-de-latelier_6-8-ans_Interventheque.pdf` (majuscule au début, sans accents, espaces ni apostrophes). C'est le nom que reçoit la personne qui le télécharge.
   - Titre inscrit dans le PDF : `Titre de l'atelier (6 à 8 ans) - Interventhèque`, avec les accents.
   - Image du lien partagé (Messenger, Teams, Facebook) : après avoir ajouté ou changé un aperçu, lancer `python3 outils/images-partage.py` (demande Pillow) et publier le nouveau fichier de `images/partage/`. Sans lui, le lien montre l'image générale du site. Garder `{% include partage.html %}` dans le `<head>`.
2. Remplir la fiche en tête de la page :
   - `type_page: atelier`, `titre`, `theme` (`emotions`, `connaissance-de-soi`, `sante` ou `communication-relations`). Pour masquer un atelier sans le supprimer : `type_page: atelier-masque` (la page reste en ligne, mais aucune carte ni la recherche n’y mène)
   - `titre` : viser 60 caractères au plus. Sa taille diminue seule pour qu'il tienne sur 3 lignes (`_includes/titre-atelier.html`), mais au-delà il devient petit et peut prendre 4 lignes sur un petit téléphone
   - `sous_theme` : l'ancre du sous-thème dans la page du thème (ex. `nommer`)
   - `theme_2` et `sous_theme_2` : une deuxième notion, seulement si les jeunes la travaillent vraiment dans une étape ou un objectif (une au plus). L'atelier apparaît alors aussi dans cette notion, dans le filtre Thème et dans la recherche ; si le deuxième thème est différent, sa carte montre les deux bulles.
   - `age` (sans « ans »), `duree`, `apercu` (nom du fichier), `publie` (date et heure UTC de la mise en ligne, entre guillemets : `"AAAA-MM-JJ HH:MM"`, donné par `date -u "+%Y-%m-%d %H:%M"`)
   - `apercu_vertical: true` si l'aperçu est en hauteur
   - `mots_cles` : de 8 à 12 mots séparés par des virgules (synonymes, mots du terrain, situations). Ils servent à la recherche et ne s'affichent pas, mais restent visibles dans le code : rien de privé. Inutile d'y remettre le titre ou le thème, ni les pluriels
   - `texte` (la phrase sous le titre) et `competence` : aussi lus par la recherche. `texte` est repris sur la carte, coupé à 2 lignes : dire ce que les jeunes font dès les premiers mots. Avec `versions`, le texte est dans chaque version, et la carte montre celui de la première
   - `niveau`, `groupe`, `materiel` et `pdf` (nom du fichier) : affichés sur la page. Avec `versions`, ils sont dans chaque version
   - `groupe` : une seule de ces cinq étiquettes, écrite exactement ainsi. Elle dit combien de jeunes l'atelier demande, pas comment on les répartit : les équipes de deux ou les sous-groupes vont dans le déroulement, et un public particulier dans `texte`
     - `Individuel` : seul à seul seulement
     - `Petit groupe (2 à 10 jeunes)`
     - `Grand groupe (11 jeunes et plus)` : la source vise une classe entière, ou il faut plusieurs équipes
     - `Petit ou grand groupe` : convient aux deux, ou la source ne précise pas
     - `Individuel ou en groupe` : se fait aussi seul à seul
   - `lien_pdf` : au lieu de `pdf`, l'adresse complète du PDF quand il reste sur le site de l'organisme (copier `emotimat-regulation.html`)
   - `lien_web` : au lieu de `pdf`, l'adresse de l'atelier quand c'est une page web sans PDF (copier `mangeons-ensemble.html`)
   - Avec `lien_pdf` ou `lien_web`, le bouton est `{% include bouton-externe.html %}` ; pour un nouvel organisme, ajouter son nom dans `_includes/site-externe.html`
   - `auteur` : `l’équipe d’Interventhèque`, ou l'organisme pour une ressource externe. À omettre pour un atelier de la communauté
   - Atelier de la communauté : `{% include signature-communaute.html %}` dans la page, et ces champs selon les réponses au formulaire. La signature garde toujours la même forme
     - « Crédits et licence » : `{% include credits-communaute.html %}` après « Matériel requis », la même phrase pour tous (`suite="…"` pour ajouter une source précise donnée par la personne)
     - `partage_par` : le nom ou le pseudonyme choisi. À omettre pour « Partagé par un·e membre de la communauté »
     - `partage_domaine` : le domaine de travail ou d'études, en minuscules (ex. `éducation spécialisée`), affiché entre parenthèses. À omettre sans réponse
     - `avatar` : le numéro choisi. À omettre pour la plante (7)
   - `publication` : pour une ressource externe, le mois et l'année de publication par l'organisme (ex. `août 2025`) ; affichés sous l'auteur et dans « Crédits et licence ». À omettre si l’organisme n’indique aucune date : la page affiche « sans date indiquée »
   - `equipe: true` : atelier créé ou adapté par l’équipe d’Interventhèque ; le plus récent a toujours sa place dans « Ajoutés récemment »
   - `licence` : seulement si ce n'est pas CC BY-NC-SA 4.0
   - `type_ressource` : `atelier`, ou `outil` pour un petit outil, comme une fiche à remplir. Avec `outil`, les boutons et la ligne d’avis disent « cet outil ». Dans la page, écrire « L’outil en bref », « Quand l’utiliser » (au lieu d’Évaluation) et « Comment l’utiliser » (au lieu de Déroulement) : copier `apres-la-vague.html`
3. Atelier offert à plusieurs âges : copier plutôt `prendre-soin-de-soi.html` et remplir `versions` (une entrée par tranche d'âge). `age` et `duree` donnent alors l'étendue complète, et la carte affiche le nombre de versions.

Le bouton « Partager cet atelier » (`{% include bouton-partage.html %}`, juste après le bouton « Ouvrir » ; avec `versions`, ajouter `atelier=v id=v.id`) est à garder dans toute nouvelle page. Sur téléphone et tablette, il ouvre le menu de partage de l'appareil. Sur ordinateur, il ouvre un petit menu : Copier le lien, Envoyer par courriel et, si le navigateur le permet, Autres applications. Aucun traceur ni script externe.

Les mots à garder : « Proposer un atelier » pour nous envoyer le sien (formulaire), « Partager » pour envoyer un atelier du site à quelqu'un d'autre.

L'accueil (« Ajoutés récemment »), la page du thème et la page « Ateliers et outils » se mettent à jour seuls à la publication.
La section « Autres ateliers » au bas des pages d’atelier aussi (`{% include autres-ateliers.html %}`, à garder dans toute nouvelle page) : même sous-thème, sinon même thème. Le titre vient du champ `autres` de `_data/themes.yml`.

La ligne « Vous avez animé cet atelier ? » (`{% include avis-atelier.html %}`, juste après la liste du déroulement) est à garder dans toute nouvelle page, peu importe la provenance de l'atelier. Le titre se remplit seul dans le courriel ; avec `versions`, ajouter `id=v.id age=v.age`.

Ordre des listes : le dernier publié passe devant, selon `publie`, même si plusieurs ateliers sont publiés le même jour. Une fiche sans `publie` passe avant toutes les autres : toujours le remplir.

« Ajoutés récemment » (accueil) : une place pour le plus récent de l’équipe, les deux autres pour les plus récents de deux sources différentes (organisme, ou la communauté). La source est tirée de `auteur` ; les signatures de HORS-PISTE, d’e-Bug et d’éduscol sont regroupées. Si un même organisme signe de plusieurs façons, ajouter `source: "Nom"` à la fiche.

Dans les menus Âge et Thème de la page « Ateliers et outils », un choix sans atelier reste gris.

### Ajouter un filtre (type, groupe…)

Filtres en place : Âge, Thème, Durée, et le menu Trier.

1. Créer la liste des choix dans `_data/` (`id` et `nom`, comme `_data/durees.yml`), puis ajouter le champ à la fiche de chaque atelier (ou à chaque version, si la réponse change selon l'âge).
2. `ateliers.html` : ajouter une ligne `{% include menu-filtre.html … %}` dans le panneau, puis le champ dans les fiches lues par la recherche, au bas de la page.
3. `recherche.js` : ajouter le filtre à `FILTRES`, `etat`, `criteres` et `convient`. Les nombres, l'adresse et le panneau du téléphone suivent tout seuls.

Pour ajouter ou renommer un sous-thème : modifier la page du thème, puis `_data/themes.yml`. La définition affichée dans les résultats de recherche est lue directement dans la page du thème.
