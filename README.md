# Boulder Pocket

V0.1 • 21 décembre 2026

Petit jeu de réflexion et d'exploration souterraine, conçu pour iPhone et Android. Un niveau original : La grotte oubliée.

## Règles
- Déplace le mineur pour creuser la terre, ramasser les sept diamants et ouvrir la sortie.
- Les pierres tombent dans les espaces vides et roulent parfois sur d'autres pierres. Une pierre déjà en train de tomber peut écraser le mineur.
- Tu peux pousser une pierre horizontalement si la case suivante est vide.
- Les diamants restent en place. Aucun chronomètre ni ennemi pour cette première version.
- Pavé tactile, glissement dans la grotte ou clavier (flèches, WASD, ZQSD).
- Le bouton de retour mène à l'accueil. Le bouton circulaire relance le niveau.

## Installation
Ouvrir le site HTTPS dans Safari (iOS), puis Partager > Sur l'écran d'accueil. Sur Android, ouvrir Chrome puis Installer l'application ou Ajouter à l'écran d'accueil. Une fois la PWA chargée, le jeu fonctionne hors connexion grâce au service worker.

## Architecture
- index.html : accueil et interface du jeu.
- style.css : mise en page responsive et commandes.
- engine.mjs : cartes, déplacement et gravité (indépendant du DOM).
- app.mjs : dessin Canvas original, clavier, tactile, interface.
- manifest.webmanifest / sw.js : PWA, cache hors ligne.
- icon-192.png / icon-512.png : icônes originales.
- tests.mjs : tests du moteur, exécuter avec node tests.mjs.

Aucune bibliothèque externe. Pour lancer localement : python -m http.server 8000, puis ouvrir http://localhost:8000.

## Suite
Ajouter des niveaux à LEVELS dans engine.mjs puis une progression simple dans app.mjs. Maintenir une interface minimale. Incrémenter le numéro visible et la clé CACHE du service worker à chaque version. Vérifier la victoire, la défaite et le tactile avant publication.
