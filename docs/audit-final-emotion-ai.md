# Audit final Emotion AI — 8 novembre 2026

## État global

Les sept scènes sont intégrées dans `emotion-ai.php`, dans l’ordre prévu. Le parcours autonome utilise un seul canvas WebGL2 natif, piloté par GSAP 3.13 et ScrollTrigger ; il n’utilise pas Three.js. La présentation `detail-projet.php`, sa sphère et son audio constituent une autre expérience, basée sur Three.js. Cette distinction a été conservée.

Les corrections sont intégrées sans réorganisation, nouvelle scène, commit ni mise à jour d’archive. Les changements préexistants, y compris les suppressions hors périmètre, n’ont pas été annulés. Une copie du code et des données publiques audités est conservée dans `artifacts/audit-global/etat-audite/` ; elle exclut les secrets et les ressources privées.

## Diagnostic et corrections

| Gravité | Anomalie | Correction / état |
| --- | --- | --- |
| Majeure | Plusieurs rendus complets dans une même image pendant le scroll | Les demandes sont regroupées sur le ticker GSAP existant, après la mise à jour des états. Aucun nouveau RAF. |
| Majeure | Textes et contrôles sortants superposés aux scènes entrantes | Raccordement DOM commun, calculé depuis la progression des relais, avec nettoyage et retour inverse. Le canvas partagé reste continu. |
| Majeure | Rechargement en milieu de parcours ramenant trop haut | Position mémorisée dans le stockage de session propre à la page, puis restaurée après reconstruction et recalcul des épinglages. Stockage facultatif, sans modification de l’historique. |
| Majeure | Perte du contexte WebGL en cours de parcours laissant des scènes graphiques vides | Retour au contenu accessible par le cycle de démontage existant : canvas et triggers retirés, interactions statiques utilisables. |
| Moyenne | Départ d’une nouvelle phrase susceptible d’avancer avant affichage de sa pose de reprise | Capture GPU de la pose courante, préparation du tween en pause, affichage de la pose initiale, puis lecture. Les clics rapides repartent de l’état courant. |
| Moyenne | Ancienne description CountVectorizer / MultinomialNB / probabilités | Description Emotion AI corrigée dans `data/projets.json`, utilisée aussi par le mode standard. |
| Moyenne | Cellules de scène 4 de même hauteur malgré la référence à TF-IDF | Pondérations effectivement calculées sur les six phrases pédagogiques : IDF lissée et normalisation L2. Leur portée illustrative est explicitée. |
| Moyenne | Titres de scène 5 trop proches du contenu sur petit portrait | Typographie et emplacement adaptés ; description secondaire masquée uniquement dans cette composition animée, avec contenu alternatif conservé. |
| Moyenne | Cartes réservées à l’évaluation empilées à leur taille complète | Miniatures pendant la réserve, agrandissement progressif pendant l’évaluation, sans changer la position finale du noyau. |
| Mineure | Passes GPU entièrement transparentes encore exécutées | Suppression des passes de structures, plaques et interfaces lorsque leur opacité est nulle. |
| Mineure | Ambiance finale calculée derrière l’aperçu ouvert | Animation d’ambiance suspendue tant que le dialogue est ouvert, ainsi que lorsque le document est masqué. |
| Majeure locale, restante | Deux captures existantes renvoyant 404 | ACL Windows protégées sur les deux fichiers ; accès non hérité par le serveur local. Correction bloquée par le contrôle d’autorisation, voir limites. |

Les positions et orientations des caméras existantes n’ont pas été réécrites : les tests n’ont pas mis en évidence de saut nécessitant une nouvelle trajectoire. Les transformations des scènes 1 et 2 ont été conservées. Les corrections de raccordement portent sur leurs couches de texte, pas sur la géométrie validée.

## Continuité et interactions

Les six relais ont été parcourus à plusieurs positions et dans les deux sens. Les états des sept scènes ont été comparés par lecture des pixels GPU après une descente puis une remontée, à progression et sélection équivalentes : différence moyenne nulle aux positions contrôlées lors de la validation globale. Cela valide ces points de contrôle, pas toutes les images possibles du parcours.

Les suites ciblées couvrent les six émotions illustratives de scène 3, les six phrases de scène 4, DATA / FEATURES / MODEL, les filtres et messages de scène 6, les changements de contexte, les sélections rapides, le clavier et les actions finales. L’aperçu reste dans `emotion-ai.php`, possède un en-tête opaque pendant son défilement et se ferme avec Échap. Aucun dépôt fictif n’est ajouté : l’action code reste conditionnelle à un lien réel.

## Performances et ressources

La mesure initiale observée avant regroupement comptait 422 rendus / 150 images affichées, sur environ 2,5 secondes. Le premier passage après regroupement comptait 153 rendus / 151 images, avec une médiane de 16,7 ms et un p95 de 16,8 ms. Le gain porte sur les calculs redondants, pas sur une augmentation démontrée des FPS.

Les passages headless suivants ont eu une cadence RAF différente ; leurs valeurs brutes figurent dans les rapports JSON et ne sont pas comparées comme un gain de FPS. Aucune cadence n’est garantie sur un appareil réel.

Trois cycles de démontage / remontage pour mouvement réduit conservent les mêmes ressources actives : 62 buffers, 3 textures, 13 programmes, 17 VAO, 13 ScrollTriggers et un canvas. Buffers, textures, programmes, triggers et canvas reviennent à zéro au démontage contrôlé. Pas de croissance observée sur ces cycles ; cela ne constitue pas une mesure exhaustive de la mémoire GPU. Aucun nouveau renderer ou contexte n’a été ajouté.

## Cohérence scientifique

La source disponible `data/emotion-ai/emotion-ai.json` documente **TfidfVectorizer + LinearSVC**, unigrammes et bigrammes, avec 20 classes françaises : amour, anxiété, colère, culpabilité, dégoût, ennui, espoir, fierté, frustration, gratitude, honte, jalousie, joie, nostalgie, peur, solitude, soulagement, surprise, sérénité et tristesse.

Aucun artefact entraîné Python / joblib / pickle n’a été retrouvé dans le projet inspecté. L’architecture est donc confirmée par la documentation locale, sans réentraînement ni validation indépendante de ses métriques. Les résultats attribués à l’auteur restent distincts des démonstrations fictives.

- Visage et réseaux : métaphores artistiques, sans reconnaissance faciale ni prétendue architecture neuronale du SVM.
- Six catégories des premières démonstrations : simplification illustrative ; NEUTRAL est explicitement hors modèle.
- Scène 4 : mini TF-IDF à unigrammes calculé sur six exemples anglais, distinct du vectoriseur français entraîné ; aucune inférence connectée.
- Scène 5 : petit TF-IDF pédagogique, séparation entraînement / évaluation illustrative ; pas de rétropropagation ni de statistiques inventées.
- Scène 6 : huit messages fictifs, quatre classes appartenant aux vingt classes documentées ; colonnes correspondant aux effectifs de cet échantillon et contextes présentés comme possibilités.
- Scène 7 : vingt classes issues des métadonnées, technologie réelle documentée et limites humaines de la classification.

LinearSVC ne fournit pas directement de probabilités calibrées. Aucune nouvelle probabilité, précision ou statistique d’utilisation n’a été fabriquée.

## Vérifications exécutées

Environnement : Windows, PHP 8.5.11, Edge / Chromium headless avec GPU natif, serveur PHP local sur `127.0.0.1:8879`. Véritables fichiers GSAP et ScrollTrigger locaux. Les polices distantes sont bloquées dans le banc ; les captures utilisent les polices de repli.

| Suite | Couverture | Résultat |
| --- | --- | --- |
| `audit-global.cjs` | Sept scènes, inverse, six relais, scroll continu, cycles de ressources, 375×667 / 844×390 / 768×1024, dialogue, réductions et absence de WebGL | 9 scénarios réussis |
| `scene-interieur.cjs` | Phases, inversions rapides, sélections, formats, thèmes, repli, tactile émulé | 11 réussis |
| `scene-langage.cjs` | Typographie, reprise GPU, six phrases et interruptions, inverse, resize, tactile, repli | 11 réussis |
| `scene-apprentissage.cjs` | Cartes, matrice, raccords après sélection, composantes, inverse, formats, repli, tactile | 9 réussis, dont un nouveau passage après la retouche des miniatures |
| `scene-experience.cjs` | Noyau, six phases, filtres, contextes, états vides, clics rapides et clavier | 10 réussis |
| `scene-conclusion.cjs` | Constellation, classes, sculpture, actions, fin de document, inverse, formats et repli | 10 réussis |
| `audit-complements.cjs` | Calcul TF-IDF, rechargement des scènes 4 / 6 / 7, deux thèmes sur sept scènes, perte réelle du contexte, mode standard | 5 réussis |
| `audit-recharge.cjs` | Trois rechargements ciblés : retour aux positions physiques et à 64 % des scènes 4 / 6 / 7 | Réussi |
| `son-souris.cjs` | Véritable AudioContext, énergie selon vitesse, courtes pauses, extinction, muet et réutilisation des boucles | Réussi |
| Contrôles syntaxiques | 23 fichiers PHP (entrée, src et templates), 47 modules JS hors vendor, JSON du projet | Aucune erreur |

Les anciens tests de scène 4 ont été adaptés pour attendre le rendu effectif, cibler les boutons dans leur scène et comparer les pixels avec tolérance aux arrondis, plutôt que supposer deux rendus synchrones ou un identifiant présent dans une seule scène. Le test de reprise vérifie explicitement la première pose de la nouvelle sélection à progression zéro.

Pas d’erreur JavaScript ou WebGL bloquante dans les suites réussies. Les pertes de contexte volontairement provoquées au démontage sont distinguées des erreurs de rendu. Les deux erreurs de ressources locales restantes sont documentées ci-dessous.

## Limites et état de publication

1. **Captures illisibles localement** : `assets/images/projets/6acb63f078586_apercu-ia1.png` et `6acb6409422b6_apercu-ia2.png`. Les fichiers existent mais leurs ACL protégées excluent le compte du serveur de test. Le contrôle automatique d’autorisation de la correction a échoué à cause d’une limite d’utilisation ; l’action n’a pas été exécutée. Aucune tentative de contournement. Le dialogue affiche son repli, mais il faut rétablir leur lecture puis retester les images avant validation finale.
2. **Introduction Three.js de `detail-projet.php` non validée de bout en bout** : ce réseau refuse les imports du CDN avec `net::ERR_NETWORK_ACCESS_DENIED`. Ce blocage ne concerne pas les sept scènes WebGL natives, effectivement testées. La règle clic / Espace et le délai de 2,5 secondes ont été contrôlés dans le code ; le module audio a été testé séparément. Le démarrage complet dans un navigateur connecté reste à vérifier.
3. **Matériel et navigateurs** : pas de téléphone ou pavé tactile physique, Firefox ni Safari disponibles. Les gestes tactiles sont émulés. Pas d’écoute subjective sur haut-parleurs, de test avec lecteur d’écran ni de mesure exhaustive de mémoire GPU.
4. **Modèle** : aucune inférence ni nouvelle évaluation du modèle entraîné effectuée ; les démonstrations restent clairement illustratives.

Le parcours autonome corrigé passe les vérifications exécutées. La publication de l’ensemble du portfolio ne doit pas être déclarée entièrement validée avant résolution des deux images et vérification de l’introduction sur un navigateur ayant accès à ses dépendances.

## Fichiers concernés

- Moteur et raccordements : `assets/js/commun/animations-communes.js`, `projet-core.js`, `assets/js/projets/emotion-ai.js`, `scene-comprendre.js`, `scene-interieur.js`, `scene-langage.js`, `scene-apprentissage.js`, `scene-experience.js`, `scene-conclusion.js`.
- Rendu et présentation : `langage-cibles.js`, `langage-rendu.js`, `apprentissage-rendu.js`, `experience-rendu.js`, `assets/css/projets/emotion-ai.css`, `emotion-ai.php`.
- Contenu : `data/projets.json` ; commentaire audio précisé dans `assets/js/projets/immersif.js`.
- Vérification : `tests/browser/audit-global.cjs`, `audit-complements.cjs`, `audit-recharge.cjs`, adaptation de `scene-langage.cjs` et commentaire dans `son-souris.cjs`.

Les preuves d’exécution et captures sont dans `artifacts/audit-global/validation/`, `complements/`, et dans les dossiers de tests ciblés. Les artefacts de test restent séparés des fichiers à publier.
