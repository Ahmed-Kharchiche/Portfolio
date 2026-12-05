# Livraison — Kharchiche Konsolidated

## Architecture analysée
- `emotion-ai.php` est le point d’entrée autonome à la racine, avec un identifiant projet.
- Styles : `assets/css/projets/emotion-ai.css`, base commune `assets/css/projets/base.css`.
- Script : `assets/js/projets/emotion-ai.js` et modules 3D associés.
- Données : `data/emotion-ai/emotion-ai.json`. Images communes : `assets/images/projets/` ; modèle 3D : `assets/modeles/` ; sons : `assets/sons/`.
- Les cartes de `projets.php` et le carrousel d’accueil ouvrent `detail-projet.php?id=…`.
- Cette page charge `templates/projets/immersif.php`. Son bouton « Voir la présentation » construit l’URL depuis `Projet::getTemplate()`.
- `Projet::TEMPLATES` est la liste blanche, utilisée aussi par le formulaire d’administration.
- Header et footer : `templates/layout/`. Pas de réécriture d’URL à la racine. Les `.htaccess` de config et data interdisent leur accès HTTP, sans empêcher les includes PHP.

## Intégration réalisée
Même mécanisme et mêmes emplacements logiques pour la nouvelle page, avec le template `kharchiche-konsolidated`. Aucun fichier Emotion AI modifié. Aucun moteur 3D repris. Aucun JavaScript spécifique nécessaire : galerie en grille et accordéons HTML natifs. Les interactions CSS respectent reduced-motion.

L’identifiant existant `projet_6ac0cf7f0abc0`, la description et la date sont conservés. Le titre, les technologies et les images de cette seule fiche ont été corrigés. Son ancien lien vers le dépôt du portfolio a été retiré car ce n’était pas le dépôt de l’application. L’administration propose le nouveau template et conserve les nouvelles technologies.

## Fichiers créés
- `kharchiche-konsolidated.php`
- `assets/css/projets/kharchiche-konsolidated.css`
- `data/kharchiche-konsolidated/downloads.php`
- `assets/images/projets/kharchiche-konsolidated/{hotel.jpg,logo.jpg,chambresimplee.jpg,chambredouble.jpg,chambrevip.jpg}`
- `assets/images/projets/kharchiche-konsolidated/captures/README.md`
- `assets/downloads/kharchiche-konsolidated/` : les quatre installateurs exacts fournis.
- `tests/kharchiche-konsolidated-smoke.php`
- Ce document.

Fichiers existants modifiés : `src/modeles/Projet.php`, `admin.php`, `data/projets.json`.
Les autres changements déjà présents dans le dossier de travail n’ont pas été modifiés pour cette mission.

## Accès
`kharchiche-konsolidated.php` ou `kharchiche-konsolidated.php?id=projet_6ac0cf7f0abc0`.
Depuis les projets : Voir le projet → Voir la présentation. Retours vers les projets et la fiche immersive présents.

## Sources de contenu
Le JAR déjà présent dans `assets/downloads/Kharchiche Konsolidated/app/` a été examiné en lecture : POM Maven, FXML, signatures et bytecode Java. Les cinq visuels ont été extraits de ce JAR existant. Aucun installateur fourni n’a été extrait ou modifié. Les tarifs 78, 132 et 330 euros ont été vérifiés. Contrôle des adresses déjà utilisées confirmé ; pas de vérification par envoi d’e-mail annoncée. GitHub Actions n’est pas présenté comme vérifié, les sources et workflows complets étant absents.

## Installateurs
- Windows : `Kharchiche-Konsolidated-Setup.exe` — 77 978 624 octets.
- Apple Silicon : `Kharchiche-Konsolidated-1.0.0-arm64.dmg` — 79 221 601 octets.
- Mac Intel : `Kharchiche-Konsolidated-1.0.0-x64.dmg` — 80 838 417 octets.
- Linux : `kharchiche-konsolidated-1.0.0-x64.deb` — 69 664 158 octets.

SHA-256 source/copie identiques pour les quatre fichiers. HTTP HEAD 200 et Content-Length correct pour chacun sur le serveur local PHP. Pas de préchargement des installateurs. Les tailles affichées en Mio sont calculées côté serveur. Si un fichier disparaît, un message remplace son lien.

Le dossier d’application Windows préexistant avec un runtime reste intact ; il ne fait pas partie des nouveaux téléchargements et n’a pas été dupliqué.

## Vérifications
- `php -l` sur la page, la configuration, le modèle et admin : OK.
- `php tests/kharchiche-konsolidated-smoke.php` avec serveur local sur 127.0.0.1:8000 : OK.
- Réponses HTTP page spéciale, index, liste des projets, fiches immersives et page Emotion AI : OK, aucune erreur PHP détectée.
- Header/footer, quatre liens, onze emplacements, ancres, ressources locales, rejet d’un identifiant d’un autre projet, conservation du template dans le modèle : OK.
- `git diff --check` : OK.
- Revue des règles CSS : grilles adaptatives, focus visibles, accordéons natifs, coupure des noms de fichiers et reduced-motion.

## À compléter / limites des tests
- Les onze captures réelles ne sont pas fournies. Déposer les PNG nommés dans `captures/README.md` ; la galerie les affiche automatiquement. Aucun faux écran créé.
- Hôte navigateur indisponible : pas de validation visuelle desktop/mobile, de vérification effective des débordements ou de parcours clavier dans un navigateur.
- Installation et lancement Windows/macOS/Linux non testés ; signature/notarisation non vérifiées.
- Hébergement de production non accessible : les fichiers répondent localement ; vérifier les éventuelles restrictions de distribution de l’hébergeur lors du déploiement.
- Aucun commit ni push effectué.
