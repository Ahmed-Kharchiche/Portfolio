<?php
// Contenu public : README, code et précisions de l’auteur. Aucun secret ici.
return [
    'fonctionnalites' => [
        ['01', 'Un profil à découvrir', 'L’accueil met en avant les projets et avis favoris. La page À propos rassemble le parcours, la formation et cinq groupes de compétences.', 'Les pages PHP composent le contenu avec un header et un footer partagés. Le thème clair ou sombre est mémorisé dans le navigateur.'],
        ['02', 'Un catalogue à explorer', 'Le visiteur trie les projets par nom ou par date, filtre les technologies et parcourt leurs images.', 'Les cartes sont générées depuis les objets Projet. JavaScript lit leurs informations pour les trier, les filtrer et piloter les carrousels.'],
        ['03', 'Plusieurs lectures d’un projet', 'La fiche immersive propose un bouton « Voir la présentation ». Il ouvre une présentation standard ou une page dédiée, selon le projet.', 'Une liste blanche de templates relie chaque projet à son point d’entrée PHP. Emotion AI, Kharchiche Konsolidated et cette page restent indépendants.'],
        ['04', 'Des contenus administrables', 'L’administration permet d’ajouter, modifier ou supprimer les projets, de gérer leurs images et de choisir les favoris. Les avis y sont modérés avant publication.', 'Les gestionnaires PHP lisent et enregistrent les fichiers JSON. La connexion vérifie un hash de mot de passe et limite les tentatives par adresse IP.'],
        ['05', 'Un vocabulaire de technologies', 'Un administrateur peut enrichir la liste des technologies. La suppression utilise la modale de confirmation commune et reste bloquée si un projet utilise cette technologie.', 'Une requête JavaScript transmet la demande au serveur, qui valide le nom, contrôle le jeton de session et vérifie les références des projets. Le formulaire en cours reste rempli.'],
        ['06', 'Un contact direct', 'Le visiteur saisit ses coordonnées et son message sans quitter le site. Une confirmation ou une erreur lui indique le résultat de l’envoi.', 'PHP valide les données, puis PHPMailer prépare un e-mail en texte brut envoyé via SMTP IONOS. Un jeton de session, un champ antispam et un délai entre les envois complètent ce traitement.'],
        ['07', 'Une dimension interactive', 'L’accueil propose une présentation animée et un carrousel. Les projets possèdent une introduction immersive ; Emotion AI dispose aussi de son propre parcours graphique.', 'Three.js sert à l’introduction immersive et à certains décors. Emotion AI utilise un rendu WebGL2 natif piloté par GSAP et ScrollTrigger : ce sont deux expériences différentes.'],
    ],
    'technologies' => [
        ['PHP', 'Assemble les pages, traite les formulaires, vérifie les sessions et coordonne les accès aux fichiers. Pas de framework PHP ajouté.'],
        ['HTML & CSS', 'Structurent les contenus et les composants. Les variables CSS portent les couleurs des deux thèmes ; les media queries adaptent les compositions.'],
        ['JavaScript', 'Gère les événements, les filtres, les tris, les galeries, les favoris et les interactions avec l’administration.'],
        ['Three.js', 'Construit la présentation immersive partagée : scène, caméra, objets, rendu et interactions. Il ne sert pas de moteur aux scènes autonomes d’Emotion AI.'],
        ['WebGL2 · GSAP', 'Le rendu graphique propre à Emotion AI est synchronisé avec le défilement via GSAP et ScrollTrigger 3.13.0, fournis localement avec un repli CDN.'],
        ['JSON', 'Conserve les projets, avis, favoris et technologies. Les classes de données sont distinctes des gestionnaires chargés de lire et d’écrire les fichiers. Aucune base SQL sur ce site.'],
        ['Composer · PHPMailer', 'Composer installe la dépendance d’e-mail depuis le fichier de verrouillage. PHPMailer assure les messages de contact et les notifications.'],
        ['Git · GitHub · IONOS', 'Le dépôt Git distant est hébergé sur GitHub. La documentation décrit un hébergement PHP et les services IONOS. Aucun pipeline de déploiement automatisé n’est confirmé.'],
    ],
    'contributions' => [
        ['Conception', 'Je définis les besoins, le contenu à présenter et les évolutions souhaitées. Mes consignes précisent les parcours, les contraintes et le niveau de simplicité attendu.', 'L’IA propose des structures et traduit les demandes en solutions et en code. La répartition des toutes premières décisions n’est pas détaillée dans le README.'],
        ['Design & contenu', 'Je fournis les informations personnelles, les ressources et les retours sur les interfaces, puis je demande les ajustements.', 'L’IA a conçu les pages spéciales et aidé à intégrer des textes et à corriger des détails visuels. Cette page est elle aussi réalisée avec l’IA.'],
        ['Développement', 'Je présente les pages classiques et la base du portfolio comme principalement mon travail. L’attribution de chaque fichier ancien n’est pas documentée.', 'Contributions importantes : mode immersif, présentation Emotion AI, page Kharchiche Konsolidated, cette présentation, contact SMTP et gestion des technologies dans l’admin.'],
        ['Animations', 'Je définis le résultat souhaité et donne les consignes d’interaction et les retours de validation.', 'Le mode immersif et l’expérience Emotion AI font partie des réalisations principalement développées avec l’IA, selon ma déclaration. Aucune nouvelle animation complexe sur cette page.'],
        ['Tests & corrections', 'Je formule des retours concrets : hauteur du texte d’accueil, confirmation de suppression, taille stable des technologies et comportement des liens.', 'L’IA applique les corrections et exécute les contrôles disponibles. Les limites des vérifications sont indiquées dans les rapports ; ils ne prouvent pas une validation sur tous les appareils.'],
        ['Déploiement & maintenance', 'Le site et sa configuration d’hébergement sont présents ; mon rôle exact dans chaque opération de mise en ligne n’est pas détaillé dans le README.', 'L’IA a fourni de l’aide à la configuration locale, à la documentation et aux contrôles. Aucun déploiement autonome par l’IA n’est établi pour cette livraison.'],
    ],
    'defis' => [
        ['Faire évoluer sans tout dupliquer', 'Les pages et ressources doivent rester faciles à retrouver quand de nouvelles présentations arrivent.', 'Le README documente le rangement par responsabilités : src, templates et assets. Les entrées publiques restent à la racine et partagent les composants de navigation.'],
        ['Gérer les images proprement', 'Un contenu modifiable implique des fichiers envoyés, des références persistées et des images parfois partagées.', 'L’administration vérifie le type des images, leur donne un nom unique et la suppression d’un projet préserve les images encore utilisées par les autres.'],
        ['Relier les références du catalogue', 'Une technologie supprimée ne doit pas effacer silencieusement des informations sur des projets.', 'Le serveur refuse sa suppression tant qu’un projet la référence, après le passage par la confirmation JavaScript commune.'],
        ['Maintenir une expérience graphique lisible', 'Le défilement, les changements de contexte WebGL et la préférence de mouvement réduit peuvent perturber un parcours animé.', 'L’audit Emotion AI du 8 novembre 2026 documente le regroupement des rendus, le nettoyage des ressources et le retour au contenu statique. Cela concerne ce parcours, sans garantir tous les navigateurs.'],
        ['Envoyer un message depuis le site', 'Un formulaire mailto dépend du logiciel de messagerie du visiteur et quitte le parcours du portfolio.', 'Le traitement SMTP côté serveur remplace ce comportement. L’expéditeur reste le compte configuré ; l’adresse du visiteur devient l’adresse de réponse.'],
    ],
    'galerie' => [
        ['accueil', 'Accueil', 'index.php'],
        ['presentation', 'Présentation personnelle', 'apropos.php'],
        ['competences', 'Compétences', 'apropos.php'],
        ['projets', 'Catalogue des projets', 'projets.php'],
        ['detail', 'Fiche immersive', 'detail-projet.php?id=projet_6ac0cfaaf3a1b'],
        ['administration', 'Administration', null],
        ['emotion-ai', 'Présentation Emotion AI', 'emotion-ai.php'],
        ['kharchiche-konsolidated', 'Présentation Kharchiche Konsolidated', 'kharchiche-konsolidated.php'],
        ['mobile', 'Version mobile', null],
    ],
];
