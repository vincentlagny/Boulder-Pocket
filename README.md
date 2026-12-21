# Boulder Pocket

V0.3.1 | 21 décembre 2026

Jeu d'exploration souterraine, conçu pour iPhone et Android. PWA autonome, sans serveur applicatif ni compte. Un compteur de fréquentation externe facultatif pour le fonctionnement du jeu est intégré.

Jouer : https://vincentlagny.github.io/Boulder-Pocket/

## Règles
- Creuse la terre, ramasse tous les diamants obligatoires et rejoins la sortie.
- Les rochers tombent et peuvent rouler sur d'autres pierres. Un rocher en chute peut écraser le mineur. Poussée horizontale possible dans une case vide.
- Déplace-toi avec le pavé tactile, en glissant sur la grotte ou au clavier (flèches, WASD, ZQSD).
- Les mines dépassant 15 × 13 cases se parcourent avec une caméra qui suit le mineur.
- Les pépites dorées et les coffres sont optionnels. Les poches de gaz vertes constituent un danger.
- Ramasse une charge de dynamite, oriente le mineur vers un rocher ou une roche fissurée en touchant une direction, puis touche le bouton dynamite (ou Espace). Maximum 3 charges en réserve. Les roches fissurées bloquent certains passages obligatoires. Aucun autre objet n'est détruit, y compris les diamants.
- Certains niveaux ont un temps limite. Le chronomètre est suspendu quand l'application est masquée.
- La victoire déclenche une animation et permet de passer à la mine suivante. La défaite conserve le niveau atteint.

## Progression
20 mines originales fixes, complexité croissante et obstacles introduits avec modération. Pépites dès la mine 5, premiers objets de collection à la mine 5, chronomètre sur les mines 6, 10, 14, 18 et 20, gaz dès la mine 8, dynamite obligatoire à partir de la mine 9. Dernières mines de 29 × 21 cases.

Score : diamant 100 pts, pépite 250 pts, objet rare 500 pts, victoire 500 pts et bonus de 2 pts par seconde restante sur les mines chronométrées. Les points et les objets d'une tentative sont conservés à la victoire seulement. La collection contient huit objets rares. Depuis la collection, revisiter une mine atteinte permet de chercher un objet manqué. Les revisites ne font pas progresser la campagne ni cumuler les mêmes points ; un objet rare trouvé pour la première fois rapporte 500 pts.

## Sauvegarde
localStorage (clé boulder-pocket-save-v1) : indice de la prochaine mine, score cumulé, collection. Continuer reprend au début de la dernière mine atteinte. Pas de sauvegarde au milieu d'une tentative. Nouvelle partie réinitialise ces données après confirmation. La sauvegarde reste propre à l'appareil et au navigateur ; effacer les données du site la supprime.

## Installation
iPhone : Safari > Partager > Sur l'écran d'accueil. Android : Chrome > Installer l'application ou Ajouter à l'écran d'accueil. Le cache PWA permet de jouer hors connexion après chargement complet.

## Fréquentation (V0.3.1)
Un compteur partagé Hits.sh est incrémenté lors de la première ouverture en ligne depuis un navigateur sur l'URL GitHub Pages officielle. Seul un marqueur local `boulder-pocket-visitor-v1` évite les rechargements multiples, aucun identifiant de joueur n'est transmis par le jeu. Les ouvertures hors ligne ou avec stockage bloqué ne sont pas comptées. Effacer les données du site ou utiliser un autre navigateur peut entraîner un nouveau comptage. Le total est donc une estimation, non un décompte de personnes physiques et non rétroactif. La lecture ultérieure du badge utilise Shields.io en lecture seule et peut être mise en cache. En cas d'indisponibilité des services externes, le jeu fonctionne normalement.

Statistiques : https://hits.sh/vincentlagny.github.io/Boulder-Pocket/

## Architecture et validation
- index.html / style.css : accueil, interface, collection, récompenses et responsive.
- sound.mjs : bruitages synthétisés avec Web Audio, préférence locale.
- engine.mjs : moteur pur, gravité, score, danger, temps, inventaire et campagne.
- levels.mjs : 20 cartes originales, noms, objets, temps.
- app.mjs : sprites et animation Canvas, caméra, commandes et sauvegarde.
- manifest.webmanifest / sw.js : PWA et cache hors ligne.
- generate-levels.mjs : outil hors ligne qui génère les cartes reproductibles et sélectionne les parcours solvables.
- routes.mjs / tests.mjs : parcours de victoire et tests de régression (non chargés en jeu).
- Exécuter node tests.mjs pour vérifier chaque mine sous plusieurs cadences de gravité, la récupération des huit objets et toutes les mécaniques.
- Pour servir localement : python -m http.server 8000, ouvrir http://localhost:8000.

## Règles de maintenance
Maintenir l'interface minimale. Ne pas recopier des éléments protégés d'un jeu existant. Incrémenter le numéro visible et la clé CACHE du service worker à chaque version. Vérifier la victoire sur tous les niveaux concernés ; tester le tactile et le rendu sur smartphone lors des modifications d'interface.

## V0.3 | Des itinéraires à préparer
La première mine reste le tutoriel. Les mines 2 à 20 ont été redessinées. Dès la troisième, pousse les caisses orange sur les dalles bleues pour déverrouiller la sortie avec les diamants. Une caisse placée devient verte et reste fixe. Chaque poussée demande un appui distinct sur le pavé. Prévois de la place derrière la caisse pour changer de direction. En cas de blocage, la flèche circulaire relance la mine.

Les mines 4, 7, 9, 12, 15, 17 et 19 limitent les pas. Seuls les déplacements réussis comptent. Les cinq chronomètres ont été raccourcis. Les parcours vérifiés incluent les bonus facultatifs.

Le haut-parleur de l’accueil et celui du jeu commandent les bruitages. Le choix reste enregistré sous boulder-pocket-sound, indépendamment de la progression V0.2 conservée.
