# Interventhèque

Des ateliers prêts à animer, partagés entre intervenant·es.

Le site est fait en HTML et CSS tout simples (palette Pousse), publié avec GitHub Pages.

- `index.html` : la page d'accueil (issue de l'essai D, avec le pied de page « plan du site » `_includes/pied-plan.html`)
- `emotions.html` : la page du thème Émotions
- `bientot.html` : la page « Bientôt » pour les sections pas encore prêtes
- `404.html` : la page affichée quand une adresse n’existe pas
- `apropos.html` : la page À propos
- `_includes/entete.html` : le menu du haut, commun à toutes les pages
- `_includes/pied.html` : le pied de page, commun à toutes les pages
- `styles.css` : les couleurs, les polices et la mise en page
- `menu.js` : le menu déroulant Thèmes et les boutons qui se déplient
- `assets/` : le logo et les icônes
- `polices/` : les polices Young Serif et Instrument Sans, hébergées sur le site (licence OFL), pour ne pas passer par Google Fonts

Pour changer le menu ou le pied de page, il suffit de modifier le fichier dans `_includes/` : toutes les pages suivent.

## Ajouter un atelier

1. Mettre le PDF et la page de l'atelier dans `ateliers/` (copier `japprends-les-emotions.html`), et l'aperçu dans `images/ateliers/`.
   - Nom du PDF : `Titre-de-latelier_6-8-ans_Interventheque.pdf` (majuscule au début, sans accents, espaces ni apostrophes). C'est le nom que reçoit la personne qui le télécharge.
   - Titre inscrit dans le PDF : `Titre de l'atelier (6 à 8 ans) - Interventhèque`, avec les accents.
2. Remplir la fiche en tête de la page :
   - `type_page: atelier`, `titre`, `theme` (`emotions`, `connaissance-de-soi`, `sante` ou `communication-relations`)
   - `sous_theme` : l'ancre du sous-thème dans la page du thème (ex. `nommer`)
   - `age` (sans « ans »), `duree`, `apercu` (nom du fichier), `ajoute` (AAAA-MM-JJ)
   - `apercu_vertical: true` si l'aperçu est en hauteur
3. Atelier offert à plusieurs âges : copier plutôt `prendre-soin-de-soi.html` et remplir `versions` (une entrée par tranche d'âge). `age` et `duree` donnent alors l'étendue complète, et la carte affiche le nombre de versions.

L'accueil (« Ajoutés récemment ») et la page du thème se mettent à jour seuls à la publication.
La section « Autres ateliers » au bas d'une page d'atelier reste écrite à la main.
