# NoPépin Pro, site de parrainage

Site simple, sans base de données ni compte : tout ce qui est affiché fonctionne dès la mise en ligne.
Les formulaires ouvrent WhatsApp avec un message prêt, adressé au 06 29 58 93 34.

## Mettre en ligne (GitHub Pages)

1. Sur github.com, compte `nopepinfr`, **New repository**. Nom : `parrainage`. Visibilité : **Public**.
2. **Add file > Upload files** : glissez **le contenu** du dossier `site` (pas le dossier lui-même), puis **Commit changes**.
3. **Settings > Pages** : « Deploy from a branch », branche `main`, dossier `/ (root)`, **Save**.
4. Après une à deux minutes : `https://nopepinfr.github.io/parrainage/`

Deux pages à connaître :
- `…/parrainage/` : pour vos artisans partenaires ;
- `…/parrainage/decouvrir.html` : présentation de NoPépin pour un nouvel artisan, à envoyer si vous le souhaitez. Le message WhatsApp, lui, contient https://wa.link/selt9y.

## Personnaliser

| Pour changer… | Où |
|---|---|
| Plaquette | Déposer `plaquette-nopepin.pdf` dans `documents/` : les boutons apparaissent seuls |
| WhatsApp, lien du message, agenda en ligne, études de cas | `js/config.js` |
| Valeurs de départ du simulateur | Ligne `EXEMPLE` de `js/parrainage.js` |
| Textes et questions | `index.html`, `decouvrir.html` |
| Conditions du parrainage | `conditions.html` (version de travail à valider) |
