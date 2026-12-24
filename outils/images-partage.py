#!/usr/bin/env python3
"""Images d'aperçu des liens partagés (images/partage/*.jpg, 1200 x 630).

Une par aperçu d'atelier : la fiche sur fond vert pâle, comme sur les cartes du site.
À relancer après avoir ajouté ou changé un aperçu dans images/ateliers/ :
    python3 outils/images-partage.py
Demande Pillow (pip install pillow). Toutes les images sont refaites.
"""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

RACINE = Path(__file__).resolve().parent.parent
SOURCES = RACINE / "images" / "ateliers"
SORTIE = RACINE / "images" / "partage"
TAILLE = (1200, 630)
VERT_PALE = "#A9CDB6"  # .carte__visuel--vertical dans styles.css
LARGEUR_FICHE, HAUT = 600, 44


def image_partage(source):
    fiche = Image.open(source).convert("RGBA")
    blanc = Image.new("RGBA", fiche.size, "white")
    fiche = Image.alpha_composite(blanc, fiche).convert("RGB")
    fond = Image.new("RGB", TAILLE, VERT_PALE)
    largeur = LARGEUR_FICHE if fiche.height > fiche.width else 960
    fiche = fiche.resize((largeur, round(fiche.height * largeur / fiche.width)), Image.LANCZOS)
    x = (TAILLE[0] - largeur) // 2
    # Fiche en hauteur : le bas dépasse, comme sur la carte. En largeur : centrée au complet.
    y = HAUT if fiche.height > TAILLE[1] - HAUT else (TAILLE[1] - fiche.height) // 2
    ombre = Image.new("L", TAILLE, 0)
    ImageDraw.Draw(ombre).rectangle([x, y + 8, x + largeur, y + fiche.height + 8], fill=70)
    ombre = ombre.filter(ImageFilter.GaussianBlur(14))
    fond.paste(Image.new("RGB", TAILLE, "#134530"), (0, 0), ombre)
    fond.paste(fiche, (x, y))
    return fond


SORTIE.mkdir(parents=True, exist_ok=True)
sources = sorted(SOURCES.glob("*-apercu.webp"))
for source in sources:
    nom = source.name.removesuffix("-apercu.webp") + ".jpg"
    image_partage(source).save(SORTIE / nom, quality=85, progressive=True)
print(len(sources), "images dans images/partage/")
