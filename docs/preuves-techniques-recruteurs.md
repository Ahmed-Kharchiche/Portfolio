# Inventaire des preuves techniques pour un recruteur

## Méthode de lecture

Cet inventaire distingue les éléments présents dans le dépôt au 5 décembre 2026, les contrôles exécutés pendant cette revue et les preuves qui restent à produire. La présence d'une fonctionnalité ou d'un document ne prouve pas l'auteur de chaque ligne, un déploiement réussi ou une mesure de qualité. Aucun prompt, historique, résultat, métrique ou contribution non vérifiable n'est reconstitué ici.

## Preuves déjà présentes dans le dépôt

### Architecture et organisation

- Code PHP organisé entre `src/modeles/`, `src/gestionnaires/`, `src/services/` et `templates/`.
- Pages PHP distinctes pour le catalogue, les fiches immersives et les présentations spéciales.
- Données projets, avis et technologies enregistrées en JSON ; PHPMailer installé par Composer.
- Documentation de l'organisation dans `README.md`, le guide local et les études des pages spéciales.

### Tests et validation

- Tests PHP : `tests/contact-test.php`, `tests/technologies-test.php`, `tests/portfolio-web-smoke.php` et `tests/kharchiche-konsolidated-smoke.php`.
- Scénarios navigateur dans `tests/browser/` : parcours Emotion AI, scènes, navigation et audits.
- Ces fichiers sont des procédures et scénarios ; leurs résultats historiques ne sont pas garantis par leur présence.

### Sécurité

- Authentification par mot de passe haché et `password_verify()` ; limitation temporaire des tentatives.
- Validation serveur du contact, jeton de session, champ antispam et délai entre envois.
- Envoi SMTP avec PHPMailer ; configuration privée dans `config/secrets.php`, ignoré par Git.
- `.htaccess` protège `config/` et `data/` sur Apache lorsque ces règles sont actives.
- Validation du type des images téléversées et noms uniques dans l'administration.

### IA et contributions

- Les pages spéciales et rapports décrivent les contributions assistées par IA et certaines limites d'attribution.
- Les échanges de développement contiennent des exemples de consignes, de corrections et de décisions, mais pas de journal versionné exhaustif.
- Aucun recueil de prompts bruts, comparaison systématique de sorties IA ou historique complet humain/IA n'a été identifié dans le dépôt.

### Choix techniques et visuels

- Les pages spéciales décrivent les choix et parcours d'Emotion AI, Kharchiche Konsolidated et Portfolio Web.
- Les variables de thème sont dans `assets/css/base/global.css` ; CSS adaptatif et scripts sont rangés dans `assets/`.
- Les images du projet hôtelier sont présentes. Les dossiers de captures prévoient l'ajout de captures réelles, actuellement absentes.

### Performances, responsive, accessibilité et historique

- Règles CSS responsive et logique du carousel pour un seul projet sur petit écran.
- Des libellés, textes alternatifs et éléments sémantiques existent ; cela ne remplace pas un audit complet.
- Des scripts d'audit navigateur sont présents, mais aucune mesure Lighthouse reproductible n'est présentée ici comme résultat établi.
- Git contient un historique de commits à consulter. Il ne prouve pas seul la répartition des tâches ou les revues de code.
- Le README et les notes de livraison décrivent certaines améliorations ; aucun journal complet avant/après n'a été identifié.

## Vérifications exécutées pendant cette revue

Contrôles effectués le 5 décembre 2026 sur la copie locale, après vidage des fichiers projets, avis et favoris :

- `php -l` réussi sur les pages PHP principales et les gestionnaires touchés.
- `node --check` réussi sur `assets/js/pages/projets-liste.js` et `assets/js/pages/apropos.js`.
- `tests/contact-test.php` réussi : validation d'entrées et construction MIME en mémoire, sans envoi réseau.
- `tests/technologies-test.php` réussi après remise des JSON à un encodage lisible par PHP.
- HTTP 200 pour l'accueil, projets, avis, contact, confidentialité, À propos, Emotion AI, Kharchiche Konsolidated et Portfolio Web ; aucune erreur PHP ni ressource locale manquante dans les réponses contrôlées.
- Les quatre installateurs de Kharchiche Konsolidated (Windows, macOS ARM, macOS x64, Linux) ont renvoyé HTTP 200 et leurs longueurs correspondaient aux fichiers locaux.
- Aucune connexion SMTP réelle, soumission d'avis, action admin destructive, navigation sur appareil physique ou vérification visuelle multi-navigateurs n'a été faite.
- La sauvegarde Git avant suppression n'a pas pu être créée : l'écriture sous `.git` est refusée par l'environnement. Aucune image candidate n'a donc été supprimée.

## Preuves manquantes ou à renforcer

| Sujet | État observé | Prochaine preuve utile |
| --- | --- | --- |
| Tests unitaires et intégration | Quelques scripts, couverture limitée | Scénarios reproductibles, cas limites et sorties datées |
| Connexion et administration | Code présent ; parcours authentifié non exercé ici | Test local avec compte de test et données temporaires |
| Courriels | SMTP implémenté ; livraison non vérifiée | Compte de test ou bac à sable SMTP, sans publier d'identifiants |
| Sécurité | Protections ponctuelles visibles ; audit global absent | Revue CSRF, sessions, POST, fichiers téléversés et en-têtes |
| Performance | Aucune série de mesures établie | Rapports Lighthouse datés sur un environnement représentatif |
| IA | Descriptions et échanges, pas de journal exhaustif | Exemples réels anonymisés : demande, sortie retenue, adaptation, vérification, limites |
| Contributions | Certaines limites reconnues | Tableau par fonctionnalité validé par l'auteur |
| Choix visuels | Pages et styles présents, peu de versions de conception archivées | Maquettes datées, raisons des choix et comparatif authentique |
| Historique | Git présent, récit de versions incomplet | Chronologie dérivée des commits réels et contexte confirmé |
| Responsive | Règles CSS et logique mobile présentes | Captures multi-largeurs et essai sur appareil réel |
| Accessibilité | Quelques pratiques visibles, audit complet absent | Clavier, lecteur d'écran, contrastes, focus et préférence de mouvement |
| Difficultés | Notes de projet disponibles, registre incomplet | Cas décrits par l'auteur avec problème, solution et validation vérifiable |

## Catalogue vide et pages spéciales

`data/projets.json`, `data/avis.json`, `data/projets_favoris.json` et `data/avis_favoris.json` sont vides pour repartir d'un état propre. Le catalogue des technologies et les données de présentation spéciales sont conservés. Les pages spéciales disposent de valeurs de secours pour rester consultables sans projet enregistré.

## Confidentialité

Ne jamais publier `config/secrets.php`, le hash admin, les mots de passe SMTP, les données personnelles ou des captures administratives sensibles. Les rapports publics doivent utiliser des données de démonstration et masquer les valeurs de configuration.
