# Livraison — Portfolio Web Personnel

## Sources et méthode

Le README principal a été lu intégralement avant les modifications. Il décrit
la finalité du site, PHP/HTML/CSS/JavaScript, le stockage JSON, PHPMailer,
les conventions src/templates/assets, les URL et la configuration IONOS.
Il décrivait encore le contact comme mailto, ne mentionnait pas les nouvelles
technologies administrables et ne donnait pas de répartition humain/IA.

Le code a servi à vérifier l’état actuel : catalogue et filtres, affichage des
cartes, modèle Projet et liste blanche, vue immersive, contact SMTP, stockage,
connexion, gestionnaires et composants communs. Le dépôt Git distant correspond
au lien GitHub existant du portfolio.

Les notes `docs/audit-final-emotion-ai.md` et
`docs/kharchiche-konsolidated.md` complètent l’analyse. L’audit distingue le
mode immersif Three.js du parcours autonome Emotion AI en WebGL2 natif avec
GSAP/ScrollTrigger. Ses tests restent des vérifications historiques, pas des
tests rejoués pendant cette livraison.

Les attributions ajoutées au README et à la page proviennent des déclarations
d’Ahmed et des échanges visibles : mode immersif, Emotion AI, Kharchiche
Konsolidated et cette page réalisés principalement avec l’IA ; contributions
significatives sur le contact SMTP, les technologies administrables et la
politique de confidentialité. L’attribution exhaustive du socle, les décisions
initiales et le détail du déploiement ne sont pas documentés. Aucun pourcentage,
calendrier inventé ou niveau de maîtrise supposé.

## Intégration

Page PHP à la racine, CSS dans assets/css/projets, contenu public dans data,
ressources dans assets/images/projets. Header et footer réutilisés. Aucun script
spécifique nécessaire : page statique, galerie en grille, transitions CSS légères.
Le lissage commun est désactivé sur cette page. Les styles sont limités à `.pw` ;
la seule règle de header est conditionnée à la présence de cette page.

Accès : `portfolio-web.php` ou
`portfolio-web.php?id=projet_6ac0cfaaf3a1b`.

Parcours existant conservé : carte → detail-projet.php → Voir la présentation.
Le nouveau template est disponible dans l’administration via Projet::TEMPLATES.
Un identifiant d’un autre projet ou un paramètre de type tableau renvoie 404.
Aucune nouvelle réécriture d’URL.

## Contenu livré

Hero et schéma de composition clairement identifié ; origine et objectifs ;
sept groupes de fonctionnalités avec usage et réalisation ; parcours visiteur ;
galerie ; architecture et dossiers ; technologies ; contributions avec tableau
et processus de collaboration ; compétences mobilisées ; défis et solutions ;
évolution documentée ; état actuel, vérifications restantes et perspectives ;
liens de retour, contact et dépôt GitHub.

## Fichiers créés

- `portfolio-web.php`
- `assets/css/projets/portfolio-web.css`
- `data/portfolio-web/contenu.php`
- `assets/images/projets/portfolio-web/couverture.svg`
- `assets/images/projets/portfolio-web/captures/README.md`
- `tests/portfolio-web-smoke.php`
- `docs/portfolio-web.md`

## Fichiers existants modifiés pour cette mission

- `src/modeles/Projet.php` : entrée portfolio-web dans la liste blanche.
- `data/projets.json` : seule la fiche du portfolio est changée pour cette mission
  (titre, description auparavant copiée de l’hôtel, technologies, couverture,
  template). Identifiant, date et dépôt conservés.
- `data/projets_favoris.json` : correspondance du nouveau titre pour conserver
  le favori existant. Aucun autre favori modifié pour cette mission.
- `data/technologies.json` : Three.js, GSAP et PHPMailer ajoutés pour que
  l’administration conserve les technologies de cette fiche.
- `README.md` : actualisation des informations périmées et documentation explicite
  des contributions et limites, en distinguant le README initial de ses ajouts.

Les autres modifications préexistantes du dossier de travail restent intactes.
Aucun fichier de la page Emotion AI ou Kharchiche Konsolidated modifié ici.

## Galerie et ressources

La précédente image Snapshot_1.PNG a été inspectée : elle montre un personnage
sur un décor nocturne, pas le portfolio. Elle n’est donc pas présentée comme une
capture du site. Le fichier original est conservé et seule la référence de cette
fiche change.

La nouvelle couverture SVG est un visuel typographique, pas une fausse interface.
Neuf emplacements acceptent automatiquement les captures PNG nommées dans
`captures/README.md`. En leur absence, le texte « Capture à ajouter » apparaît.
Les pages publiques correspondantes sont liées. Aucun lien d’accès à l’admin
n’est proposé dans la galerie ; sa capture devra être anonymisée avant publication.

## Tests exécutés

Serveur local : PHP 8.5.11 sur 127.0.0.1:8011, avec mbstring activé pour ce
processus (extension requise par les cartes existantes, sans changer php.ini).

- php -l : page, données PHP, modèle et script de contrôle — OK.
- `php tests/portfolio-web-smoke.php` — OK : pages HTTP, header/footer,
  attribution IA, galerie honnête, absence de moteur 3D sur cette page,
  lien depuis la fiche, carte, maintien du favori, ressources locales, ancres,
  roundtrip du template admin, technologies et refus des mauvais identifiants.
- Emotion AI et Kharchiche Konsolidated répondent sans erreur PHP détectée.
  Aucun test WebGL rejoué.
- `php tests/technologies-test.php` — OK.
- `php tests/contact-test.php` — OK ; aucun e-mail envoyé.
- git diff --check — OK (avertissements de conversion LF/CRLF uniquement).
- Revue CSS : grilles responsives, focus visibles, tableau contenu dans une zone
  défilable, reduced-motion et absence de ressource préchargée volumineuse.

## Vérifications impossibles / éléments à compléter

L’inventaire CUA ne fournit aucun navigateur : hôte navigateur et connexion native
indisponibles. Il n’y a donc pas de capture visuelle de cette livraison, ni de
validation effective desktop/mobile, de navigation clavier ou de débordements
dans un navigateur. Les règles CSS ont été revues, sans transformer cette revue
en prétendue validation visuelle.

Les neuf captures réelles restent à fournir. Le déploiement IONOS, les dépendances
CDN et la réception SMTP ne sont pas testés pendant cette mission. Les anciennes
limites d’audit ne sont pas annoncées comme résolues. Aucune nouvelle fonction
métier ni page Held–Karp n’a été développée. Aucun commit ni push effectué.
