# Guide de démarrage et d’administration du portfolio

Ce guide explique comment récupérer le projet, le lancer sur son ordinateur, configurer l’accès administrateur et le courrier, puis gérer les projets, favoris et avis.

## 1. Prérequis

Installer les outils suivants :

- Git, pour cloner le dépôt.
- PHP 8.0 ou plus récent. Les extensions `mbstring`, `openssl`, `session`, `json`, `ctype`, `filter` et `hash` doivent être disponibles.
- Composer, pour installer PHPMailer.
- Un navigateur récent.

Vérifier les installations dans un terminal :

```sh
git --version
php -v
composer --version
```

## 2. Cloner et lancer le site

Remplacer l’URL par celle du dépôt GitHub du projet :

```sh
git clone https://github.com/Ahmed-Kharchiche/Portfolio.git
cd Portfolio
composer install
```

Créer le fichier de configuration local `config/secrets.php` (voir la section Courriels plus bas), puis lancer le serveur PHP depuis la racine du dépôt :

```sh
php -S 127.0.0.1:8000 -t .
```

Ouvrir ces adresses dans le navigateur :

- Site : <http://127.0.0.1:8000/>
- Connexion administrateur : <http://127.0.0.1:8000/login.php>

Arrêter le serveur avec `Ctrl+C` dans le terminal. Le serveur PHP intégré est prévu pour le développement local, pas pour héberger le site sur Internet.

## 3. Configurer l’accès administrateur

Le dépôt ne contient pas de mot de passe administrateur prêt à l’emploi. Chaque personne qui clone le projet choisit son propre mot de passe et crée son fichier local `config/secrets.php`.

Générer le hash du mot de passe choisi :

```sh
php -r "echo password_hash('Choisir-un-mot-de-passe', PASSWORD_DEFAULT), PHP_EOL;"
```

Créer `config/secrets.php` à partir de ce modèle et remplacer les valeurs :

```php
<?php

return [
    'mot_de_passe_hash' => 'COLLER_ICI_LE_HASH_GENERE',
    'smtp_email' => 'adresse-du-compte-smtp@example.com',
    'smtp_mot_de_passe' => 'mot-de-passe-smtp',
    'email_notification' => 'adresse-qui-recoit-les-notifications@example.com',
];
```

Ouvrir `login.php` dans le navigateur, saisir le mot de passe correspondant au hash et se connecter. Après cinq tentatives échouées, l’adresse IP est temporairement bloquée pendant une minute. La déconnexion se fait avec `logout.php` ou le bouton de déconnexion dans l’administration.

`config/secrets.php` est ignoré par Git. Ne jamais le committer, le publier ou envoyer son contenu dans un ticket. Sous Apache, `config/.htaccess` interdit également son accès direct par le navigateur.

## 4. Ajouter, modifier ou supprimer un projet

1. Se connecter puis ouvrir `admin.php`.
2. Remplir le titre et la description.
3. Choisir les technologies utilisées. Les choix proviennent du catalogue de technologies de l’administration.
4. Ajouter l’adresse du dépôt dans le champ du lien GitHub. C’est facultatif ; sans lien, le bouton de dépôt ne s’affiche pas.
5. Choisir le type de présentation. Le modèle standard convient aux projets sans page dédiée. Les autres choix utilisent les présentations spéciales disponibles.
6. Choisir une ou plusieurs images, puis enregistrer le projet.

Pour modifier un projet, utiliser son bouton de modification dans la liste d’administration. Pour le retirer, utiliser son bouton de suppression et confirmer. Les images téléversées sont enregistrées dans `assets/images/projets/`. Le site conserve les anciennes images d’un projet modifié, sauf si elles sont explicitement retirées dans le formulaire.

Les technologies globales peuvent être ajoutées depuis la zone « Technologies utilisées ». Une technologie déjà associée à un projet ne peut pas être supprimée tant qu’elle est utilisée.

Les textes et images d’une page de présentation spéciale, comme Kharchiche Konsolidated, sont définis dans ses fichiers PHP/CSS et ses ressources associées. Ajouter le projet dans l’administration ne réécrit pas le contenu de ces pages spécifiques.

## 5. Mettre un projet en favori sur l’accueil

Dans la liste des projets de l’administration, cliquer sur l’étoile de la carte. Une étoile sélectionnée indique que le projet apparaît dans le carousel de l’accueil. Cliquer à nouveau pour retirer le favori.

La sélection est sauvegardée dans `data/projets_favoris.json`. Un projet doit avoir un titre unique, car le favori de projet est actuellement enregistré à partir de son titre.

## 6. Gérer les avis et les commentaires

Un visiteur peut déposer un avis depuis `avis.php` en indiquant un nom ou pseudonyme, une note de 1 à 5 et un commentaire. Les nouveaux avis ne sont pas publiés automatiquement.

Dans l’administration :

- **Publier** rend l’avis visible sur la page des avis.
- **Supprimer** retire définitivement l’avis.
- L’étoile permet d’afficher un avis parmi les avis mis en avant sur l’accueil.

Les avis sont enregistrés dans `data/avis.json`. Les avis mis en avant sont enregistrés séparément dans `data/avis_favoris.json`. Un avis supprimé est également retiré des favoris.

## 7. Configurer la réception des courriels

Le formulaire de contact, les nouveaux avis et les connexions administrateur envoient des notifications par SMTP. Le fichier qui fournit les identifiants est **`config/secrets.php`**. Les trois pages chargent les valeurs de ce fichier ; les noms des clés doivent rester identiques au modèle ci-dessus.

Le serveur SMTP, le port et le chiffrement sont actuellement définis dans le code :

- Hôte : `smtp.ionos.fr`
- Port : `587`
- Sécurité : STARTTLS

L’adresse `smtp_email` doit être le compte autorisé à envoyer avec ce serveur, et `smtp_mot_de_passe` son mot de passe SMTP. `email_notification` est l’adresse qui reçoit les messages. Si une personne utilise son propre fournisseur de messagerie, elle doit remplacer l’hôte, le port et le chiffrement dans `src/services/contact.php`, `login.php` et `avis.php` selon les paramètres SMTP de ce fournisseur. Elle peut aussi y déplacer ces paramètres dans `config/secrets.php`, en conservant une configuration cohérente dans les trois usages.

Une notification qui échoue ne bloque pas la connexion administrateur ni l’enregistrement d’un avis. Les erreurs d’envoi sont écrites dans le journal d’erreurs PHP. L’envoi des messages du formulaire de contact, lui, affiche une erreur à l’utilisateur si le SMTP ne fonctionne pas. Le serveur local doit pouvoir établir des connexions sortantes SMTP ; certains réseaux ou fournisseurs les bloquent.

Pour tester le courrier localement, configurer un compte SMTP de test ou les identifiants autorisés de son propre fournisseur. Ne pas utiliser ni partager les identifiants personnels d’Ahmed.

## 8. Où sont enregistrées les données ?

| Fichier ou dossier | Contenu |
| --- | --- |
| `data/projets.json` | Projets, descriptions, technologies, liens et références aux images |
| `data/projets_favoris.json` | Projets mis en avant sur l’accueil |
| `data/avis.json` | Avis, commentaires et état de publication |
| `data/avis_favoris.json` | Avis mis en avant sur l’accueil |
| `data/technologies.json` | Catalogue de technologies proposé dans l’administration |
| `assets/images/projets/` | Images liées aux projets et images téléversées |
| `config/secrets.php` | Hash administrateur et configuration SMTP privée, créé localement |

Ces fichiers sont modifiés par l’application. Pour repartir d’un état vierge, arrêter le serveur et réinitialiser les fichiers JSON depuis une copie propre du dépôt. Faire une sauvegarde avant toute suppression ou réinitialisation.

## 9. Problèmes courants

- **La page ne s’ouvre pas** : vérifier que le serveur PHP tourne depuis la racine du dépôt et que l’adresse/port sont corrects.
- **PHPMailer est introuvable** : relancer `composer install`.
- **Erreur concernant `mb_strlen`** : activer l’extension PHP `mbstring`.
- **Les modifications ne s’enregistrent pas** : vérifier que PHP peut écrire dans `data/` et `assets/images/projets/`.
- **L’envoi de courriel échoue** : vérifier les identifiants SMTP, l’hôte, le port, STARTTLS et les journaux PHP. Tester aussi si le réseau autorise les connexions sortantes sur le port 587.
- **Une image n’apparaît pas** : vérifier que son chemin dans `data/projets.json` correspond à un fichier existant sous `assets/images/projets/`.

## 10. Notes pour la mise en ligne

Avant la mise en ligne, créer `config/secrets.php` sur l’hébergement, choisir un mot de passe administrateur propre à cet environnement et vérifier que PHP peut écrire dans les dossiers de données et d’images. Ne pas téléverser les fichiers secrets dans le dépôt Git. Conserver une sauvegarde des fichiers JSON et des images téléversées avant chaque mise à jour.
