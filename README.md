# Portfolio — Ahmed Kharchiche

Portfolio personnel réalisé en PHP, HTML, CSS et JavaScript. Il présente les projets, les compétences et le parcours d'Ahmed Kharchiche, avec un espace d'administration pour gérer les projets et modérer les avis.

Les données sont conservées dans des fichiers JSON : aucune base de données n'est nécessaire. Composer installe PHPMailer, utilisé pour les notifications par e-mail. Les animations utilisent notamment Three.js, chargé depuis un CDN.

La présentation Emotion AI utilise GSAP et ScrollTrigger **3.13.0**, fournis localement dans `assets/js/vendor/` avec un repli CDN. Son développement et ses tests sont décrits dans [la note de livraison de la scène 2](docs/emotion-ai-scene2.md).

## Fonctionnalités

- Accueil avec projets et avis favoris sélectionnés dans l'administration.
- Catalogue de projets avec tri, filtres par technologie et carrousels d'images.
- Présentation immersive des projets et présentations `standard`, `emotion-ai`, `kharchiche-konsolidated` et `portfolio-web`.
- Dépôt d'avis, notation et publication après validation dans l'administration.
- Administration des projets, des images, des favoris et des avis ; catalogue de technologies modifiable avec confirmation et blocage des suppressions si un projet les utilise.
- Connexion administrateur par mot de passe, avec limitation des tentatives par adresse IP.
- Thème clair/sombre et animations JavaScript.
- Page « À propos » avec sommaire de navigation, formation repliable, compétences par onglets et qualités extensibles.
- Formulaire de contact traité par PHP et envoyé par PHPMailer via SMTP IONOS, sans ouvrir la messagerie du visiteur. Validation serveur, jeton de session, champ antispam et délai entre les envois.

## Prérequis

- **PHP 8.0 minimum**, notamment pour les propriétés promues et l'opérateur `?->` employés dans le code.
- Extensions PHP **mbstring**, **session**, **json**, **ctype**, **filter** et **hash**. `mbstring` est nécessaire pour l'affichage des descriptions de projets.
- Extension **openssl** pour les notifications SMTP avec STARTTLS.
- Accès en écriture PHP aux dossiers `data/` et `assets/images/projets/` pour utiliser les fonctions d'administration.
- **Composer** pour installer les dépendances à partir de `composer.lock`.
- Navigateur récent avec prise en charge des modules JavaScript ; WebGL pour les scènes 3D. Un accès Internet est nécessaire au chargement des bibliothèques servies par CDN.

Il n'y a pas d'installation npm ni de compilation des ressources à effectuer.

## Installation locale

Le dépôt démarre avec un catalogue de projets et d’avis vide. Les pages spéciales sont conservées et restent consultables même avant l’ajout de projets depuis l’administration.

Le dépôt démarre avec un catalogue de projets et d’avis vide. Les pages spéciales sont conservées et restent consultables même avant l’ajout de projets depuis l’administration.

Depuis la racine du projet :

```sh
composer install
```

Créer ensuite `config/secrets.php` avec les quatre clés attendues :

```php
<?php

return [
    'mot_de_passe_hash' => 'REMPLACER_PAR_UN_HASH_PASSWORD_HASH',
    'smtp_email' => 'adresse-du-compte-smtp@example.com',
    'smtp_mot_de_passe' => 'REMPLACER_PAR_LE_MOT_DE_PASSE_SMTP',
    'email_notification' => 'destinataire@example.com',
];
```

Le mot de passe administrateur est stocké sous forme de hash. Pour en générer un, remplacer la valeur d'exemple dans cette commande puis reporter le résultat dans `mot_de_passe_hash` :

```sh
php -r "echo password_hash('REMPLACER_PAR_VOTRE_MOT_DE_PASSE', PASSWORD_DEFAULT), PHP_EOL;"
```

Sur l'installation locale de démonstration, le mot de passe administrateur est `admin`. Pour toute mise en ligne, remplacez-le par un mot de passe personnel et mettez à jour son hash dans `config/secrets.php`.

Les notifications de connexion et de nouvel avis utilisent actuellement le serveur **`smtp.ionos.fr`**, le port **587** et **STARTTLS**, définis dans `login.php` et `avis.php`. Les identifiants SMTP doivent correspondre à ce service. Une erreur de notification est journalisée par PHP et ne bloque pas la connexion ou l'enregistrement de l'avis.

Par défaut, le projet utilise le serveur SMTP d'IONOS. Il est également possible d'utiliser Gmail, Outlook ou tout autre fournisseur SMTP en adaptant les paramètres de connexion dans `login.php` et `avis.php`, ainsi que les identifiants dans `config/secrets.php`. Pour la configuration SMTP, consultez la documentation officielle ou un tutoriel correspondant à votre fournisseur de messagerie.

`config/secrets.php` est ignoré par Git et ne doit pas être ajouté au dépôt. Le fichier `config/.htaccess` en interdit l'accès HTTP sous Apache lorsque les règles `.htaccess` sont activées.

Lancer le serveur de développement depuis la racine :

```sh
php -S 127.0.0.1:8000 -t .
```

Ouvrir ensuite [le portfolio local](http://127.0.0.1:8000/) ou [la connexion administrateur](http://127.0.0.1:8000/login.php).

Le serveur PHP intégré est destiné au développement local et ne lit pas les fichiers `.htaccess`.

## Organisation des fichiers

```text
.
├── index.php                    # Accueil
├── projets.php                  # Catalogue des projets
├── detail-projet.php            # Présentation immersive d'un projet
├── standard.php                 # Présentation standard d'un projet
├── emotion-ai.php               # Présentation dédiée à Emotion AI
├── kharchiche-konsolidated.php   # Application hôtelière et téléchargements
├── portfolio-web.php             # Étude du portfolio et contributions humain/IA
├── apropos.php                  # Présentation, parcours, compétences et objectifs
├── contact.php                  # Coordonnées et formulaire SMTP
├── avis.php                     # Consultation et dépôt d'avis
├── login.php / logout.php       # Connexion et déconnexion
├── admin.php                    # Gestion des projets et des avis
├── confidentialite.php          # Politique de confidentialité
├── src/
│   ├── modeles/                 # Classes Avis et Projet
│   └── gestionnaires/           # Lecture/écriture JSON et gestion des favoris
├── templates/
│   ├── layout/                 # En-tête et pied de page
│   ├── composants/             # Cartes, confirmation et bouton de retour en haut
│   └── projets/                # Vue immersive partagée
├── assets/
│   ├── css/
│   │   ├── base/               # Styles communs
│   │   ├── layout/             # En-tête et pied de page
│   │   ├── composants/         # Cartes, carrousels, thème et confirmation
│   │   ├── pages/              # Styles propres aux pages
│   │   └── projets/            # Styles des présentations de projets
│   ├── js/
│   │   ├── commun/             # Comportements partagés
│   │   ├── composants/         # Interactions des composants
│   │   ├── pages/              # Scripts propres aux pages, dont les onglets À propos
│   │   ├── projets/            # Scripts des présentations de projets
│   │   └── vendor/             # Distributions GSAP et ScrollTrigger
│   ├── images/
│   │   ├── interface/          # Images de l'interface
│   │   └── projets/            # Images des projets et fichiers téléversés
│   ├── sons/                   # Ressources audio
│   └── cv/                     # CV à fournir
├── config/                     # Configuration privée et règle Apache
├── data/                       # Données JSON
├── vendor/                     # Dépendances gérées par Composer
├── composer.json / composer.lock
└── sitemap.xml
```

Les pages accessibles au visiteur restent à la racine pour conserver leurs URL et les liens existants. `src/` contient les classes PHP, `templates/` les éléments d'affichage partagés et `assets/` les ressources chargées par le navigateur. Les fichiers de `vendor/` se gèrent avec Composer.

### Repères après le rangement

| Ancien emplacement | Nouvel emplacement |
| --- | --- |
| `includes/Projet.php`, `includes/Avis.php` | `src/modeles/` |
| `includes/Gestionnaire*.php` | `src/gestionnaires/` |
| `includes/header.php`, `includes/footer.php` | `templates/layout/` |
| `includes/affichage_*.php`, `includes/bouton_haut.php`, `includes/confirm/confirmation.php` | `templates/composants/` (noms avec tirets) |
| `includes/templates/immersif.php` | `templates/projets/immersif.php` |
| `css/` | `assets/css/`, réparti par rôle |
| `js/` | `assets/js/`, réparti par rôle |
| `includes/confirm/confirmation.css` et `.js` | `assets/css/composants/` et `assets/js/composants/` |
| `images/` | `assets/images/`, réparti entre interface et projets |
| `sons/`, `cv/` | `assets/sons/`, `assets/cv/` |

Les noms des scripts JavaScript utilisent des minuscules et des tirets, par exemple `accueil.js`, `projets-tri.js` et `liste-deroulante.js`.

## Données et fichiers locaux

| Fichier | Rôle |
| --- | --- |
| `data/projets.json` | Projets, technologies, descriptions, images et choix de présentation |
| `data/projets_favoris.json` | Projets mis en avant sur l'accueil |
| `data/avis.json` | Avis déposés et état de publication |
| `data/avis_favoris.json` | Avis mis en avant sur l'accueil |
| `data/emotion-ai/emotion-ai.json` | Contenu et résultats de la présentation Emotion AI |
| `data/tentatives_login.json` | Suivi local des tentatives de connexion ; présent dans `.gitignore`, mais déjà suivi dans ce dépôt |

Le processus PHP doit pouvoir écrire dans `data/` et dans `assets/images/projets/` pour enregistrer les modifications, les avis, les tentatives de connexion et les images envoyées depuis l'administration. Sur un hébergement, conserver ces données et les images téléversées lors des mises à jour du site.

Les chemins d'images enregistrés dans `data/projets.json` sont relatifs à la racine du site et commencent par `assets/images/projets/`. Un déplacement d'image doit aussi être reporté dans les données qui la référencent.

Le bouton de téléchargement de l'accueil attend **`assets/cv/CV_Ahmed_Kharchiche.pdf`**. Ce fichier est présent dans le dossier de travail au moment de cette mise à jour ; veiller à le conserver au déploiement.

La page de confidentialité dispose désormais de `assets/css/pages/confidentialite.css`. Elle décrit notamment le contact SMTP, les avis, les sessions et les préférences de thème.

## Faire évoluer le portfolio

### Ajouter ou modifier un projet

Se connecter via `login.php`, puis ouvrir `admin.php`. L'administration permet de renseigner le titre, la description, les technologies, le lien du dépôt, les images et le choix de présentation. Les avis reçus se publient également depuis cette page. Les boutons de favoris choisissent les éléments mis en avant sur l'accueil.

Les présentations existantes sont accessibles avec l'identifiant d'un projet :

```text
detail-projet.php?id=IDENTIFIANT
standard.php?id=IDENTIFIANT
emotion-ai.php?id=IDENTIFIANT
kharchiche-konsolidated.php?id=IDENTIFIANT
portfolio-web.php?id=IDENTIFIANT
```

La liste des présentations autorisées est définie dans `src/modeles/Projet.php` (`Projet::TEMPLATES`). Ajouter une présentation implique de prévoir sa page PHP, ses ressources dans `assets/css/projets/` et `assets/js/projets/`, puis son entrée dans cette liste. Le changement de présentation s'appuie sur le nom de cette page PHP.

### Ajouter une page ou un composant

Créer la page PHP à la racine et réutiliser les fichiers de `templates/layout/`. Placer son CSS dans `assets/css/pages/` et ses scripts dans `assets/js/pages/`. La variable `$page_css` contient le chemin relatif à `assets/css/`, par exemple `pages/ma-page.css`.

Un élément d'affichage réutilisable va dans `templates/composants/`, avec ses styles et scripts dans les dossiers `composants/` correspondants. Les classes de données restent dans `src/modeles/` ; les accès aux fichiers JSON restent dans `src/gestionnaires/`.

Pour les inclusions PHP, utiliser `__DIR__` afin de construire un chemin depuis le fichier qui effectue l'inclusion. Les liens HTML se résolvent depuis l'URL de la page affichée ; les imports de modules JavaScript et les URL CSS se résolvent depuis le fichier de ressource concerné.

### Vérifier une modification

Contrôler la syntaxe des fichiers PHP modifiés avec `php -l chemin/du/fichier.php`, puis lancer le serveur local. Vérifier les pages concernées ainsi que les onglets Console et Réseau du navigateur, en particulier après un déplacement de CSS, de script ou d'image. Pour une modification de l'administration, contrôler aussi la sauvegarde des données et les fichiers téléversés sur une copie locale des données.

La page « À propos » utilise `assets/css/pages/apropos.css` et `assets/js/pages/apropos.js`. Ses interactions sont réalisées en JavaScript natif : les éléments `details` gèrent les contenus dépliables et les onglets affichent les compétences de la catégorie choisie. Pour les modifier, mettre à jour le balisage de `apropos.php` et les catégories correspondantes dans `apropos.js`.

## Évolutions et attribution des contributions

Cette section complète le README initial à partir du code actuel et des précisions
fournies par Ahmed pendant les échanges de développement. Le README initial
ne contenait pas de répartition détaillée du travail et ne constitue pas, à lui
seul, une preuve de l’auteur de chaque fichier.

### Travail personnel et assistance IA

- Ahmed définit les besoins, fournit les informations personnelles et les ressources,
  précise les parcours attendus et demande les évolutions. Les échanges documentent
  ses retours sur le formulaire de contact, les liens, les confirmations, les tailles
  des technologies et les groupes de compétences de la page À propos.
- Selon sa déclaration, les pages classiques et la base du portfolio sont
  principalement son travail. L’attribution exhaustive de leurs lignes, de leur
  design initial et des décisions d’architecture anciennes n’est pas documentée.
- Le mode immersif, la présentation web Emotion AI, la page Kharchiche Konsolidated
  et la nouvelle page de présentation du portfolio font partie des réalisations
  principalement développées avec l’IA. Cela concerne les présentations web, pas
  une attribution automatique des applications ou modèles présentés.
- D’autres contributions importantes de l’IA sont documentées : traitement SMTP
  du formulaire de contact, gestion des technologies dans l’administration,
  réécriture de la politique de confidentialité et corrections ciblées de styles.
- La collaboration passe par les besoins exprimés, les propositions, les retours,
  les corrections et les tests possibles. Aucun pourcentage humain/IA n’est établi.
- Le rôle précis dans chaque opération de déploiement n’est pas documenté.
  Aucun déploiement autonome ni pipeline CI/CD n’est confirmé par cette livraison.
- Ahmed annonce une future page Held–Karp réalisée avec l’IA ; elle n’est pas
  incluse ni présentée comme déjà livrée dans cette mission.

### État actuel et sources complémentaires

- `docs/audit-final-emotion-ai.md` documente un audit au 8 novembre 2026.
  Le mode immersif partagé utilise Three.js ; le parcours autonome Emotion AI
  utilise WebGL2 natif avec GSAP / ScrollTrigger. Les moteurs sont distincts.
- `docs/kharchiche-konsolidated.md` décrit l’intégration de sa page spéciale et
  des quatre installateurs réels.
- `docs/portfolio-web.md` décrit la nouvelle étude du portfolio et ses vérifications.
- `data/technologies.json` conserve le catalogue administrable ;
  `src/gestionnaires/GestionnaireTechnologies.php` gère ses modifications.
- `src/services/contact.php` valide et prépare les e-mails. Les destinataires et
  identifiants restent dans la configuration privée existante.
- `data/portfolio-web/contenu.php` rassemble les contenus publics de cette étude.

### Limites et perspectives vérifiables

Les captures réelles de la nouvelle galerie restent à fournir. Le navigateur de
contrôle était indisponible pendant cette livraison. Les réceptions SMTP, le
rendu sur appareils physiques et les accès aux dépendances distantes doivent être
vérifiés sur l’hébergement cible. Les rapports d’audit antérieurs ne remplacent
pas une nouvelle validation complète.

Le catalogue des filtres de `projets.php` reste fixe, contrairement au catalogue
administrable. Les jetons CSRF couvrent le contact et les actions de technologies,
mais pas encore toutes les actions de projets et d’avis. Le délai antispam du
contact est lié à la session. Le stockage JSON ne fournit pas de transaction
multi-fichiers. Ce sont des pistes d’amélioration, sans développement inclus dans
la mission de présentation. Aucune feuille de route multilingue n’est documentée.
