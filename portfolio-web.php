<?php
require_once __DIR__ . '/src/gestionnaires/GestionnaireProjets.php';
require_once __DIR__ . '/src/modeles/Projet.php';
$gestionnaire = new GestionnaireProjets(__DIR__ . '/data/projets.json');
$id = $_GET['id'] ?? 'projet_portfolio_web';
$projet = is_string($id) ? $gestionnaire->trouverParId($id) : null;
if ($projet === null) {
    $projet = new Projet(
        'projet_portfolio_web',
        'Portfolio Web Personnel',
        'Étude du portfolio, de son architecture et de son développement.',
        ['PHP', 'HTML', 'CSS', 'JavaScript', 'Three.js', 'GSAP', 'PHPMailer'],
        'https://github.com/Ahmed-Kharchiche/Portfolio',
        ['assets/images/projets/portfolio-web/couverture.svg'],
        null,
        'portfolio-web'
    );
}
$contenu = require __DIR__ . '/data/portfolio-web/contenu.php';
$e = static fn($valeur): string => htmlspecialchars((string) $valeur, ENT_QUOTES, 'UTF-8');
$titre_page = 'Portfolio Web Personnel';
$page_css = 'projets/portfolio-web.css';
$sans_smooth = true;
include __DIR__ . '/templates/layout/header.php';
?>
<main class="pw" id="pw-debut">
    <div class="pw-top"><a href="projets.php">← Tous les projets</a><span>ÉTUDE DE PROJET / DÉVELOPPEMENT WEB</span><a href="#contributions">Mon travail & l’IA ↗</a></div>
    <section class="pw-hero" aria-labelledby="pw-titre">
        <div>
            <p class="pw-kicker">AHMED KHARCHICHE · PROJET PERSONNEL</p>
            <h1 id="pw-titre">Portfolio<br>Web <em>Personnel.</em></h1>
            <p class="pw-subtitle">Un site pour présenter mes projets.<br>Un projet pour montrer comment je développe.</p>
            <p>Parcours, compétences et réalisations informatiques réunis dans un portfolio PHP évolutif. Derrière les pages : des contenus administrables, des fichiers JSON et des présentations interactives, avec une utilisation de l’IA explicitée.</p>
            <div class="pw-actions"><a class="pw-button" href="#fonctionnalites">Découvrir le projet ↓</a><a class="pw-link" href="#architecture">Explorer la technique ↗</a></div>
        </div>
        <div class="pw-map" role="img" aria-label="Composition du portfolio : pages publiques, composants partagés et administration alimentée par des données JSON">
            <div class="pw-map-label"><span>LE SITE, EN COUCHES</span><span aria-hidden="true">&lt;/&gt;</span></div>
            <div class="pw-map-row"><span>01 / PRÉSENTER</span><strong>Profil. Projets. Parcours.</strong><small>Pages PHP · HTML · CSS</small></div>
            <div class="pw-map-row"><span>02 / EXPLORER</span><strong>Filtrer. Découvrir. Interagir.</strong><small>JavaScript · Three.js · WebGL2</small></div>
            <div class="pw-map-row"><span>03 / FAIRE ÉVOLUER</span><strong>Administrer. Publier. Relier.</strong><small>Gestionnaires PHP · JSON · SMTP</small></div>
            <p>Schéma de composition · pas une capture d’écran</p>
        </div>
    </section>
    <ul class="pw-stack" aria-label="Technologies du portfolio">
        <?php foreach (['PHP', 'JavaScript', 'HTML', 'CSS', 'Three.js', 'GSAP', 'JSON', 'PHPMailer'] as $tech): ?><li><?= $e($tech) ?></li><?php endforeach; ?>
    </ul>
    <nav class="pw-nav" aria-label="Dans cette étude de projet"><a href="#origine">L’intention</a><a href="#fonctionnalites">Les fonctionnalités</a><a href="#galerie">Les interfaces</a><a href="#architecture">La technique</a><a href="#contributions">Les contributions</a><a href="#perspectives">La suite</a></nav>

    <section class="pw-section pw-split" id="origine">
        <div><p class="pw-kicker">01 / L’INTENTION</p><h2>Un portfolio.<br><em>Un projet à part entière.</em></h2></div>
        <div><p>J’ai créé ce portfolio pour présenter mes compétences, mon parcours et mes projets informatiques. C’est la finalité décrite dans le README : donner accès à mes réalisations tout en disposant d’un espace pour les gérer.</p><p>Le code permet de faire évoluer les contenus sans réécrire chaque page : projets, images, technologies, avis et favoris passent par l’administration. Les présentations dédiées prolongent cette base commune avec une mise en page propre à chaque projet.</p><p>Le résultat associe une structure web classique à des expériences graphiques plus exploratoires. Le README décrit les choix techniques et leur organisation ; il ne détaille pas l’origine de chaque choix esthétique ni une comparaison avec des modèles prêts à l’emploi.</p></div>
    </section>

    <section class="pw-section" id="fonctionnalites">
        <p class="pw-kicker">02 / LES POSSIBILITÉS</p><h2>Une vitrine à parcourir.<br><em>Des contenus à faire vivre.</em></h2>
        <div class="pw-features">
            <?php foreach ($contenu['fonctionnalites'] as [$numero, $titre, $usage, $technique]): ?>
            <article class="pw-feature"><span class="pw-number"><?= $e($numero) ?></span><div><h3><?= $e($titre) ?></h3><p><?= $e($usage) ?></p><p class="pw-implementation"><strong>Côté code</strong> <?= $e($technique) ?></p></div></article>
            <?php endforeach; ?>
        </div>
    </section>

    <section class="pw-section" id="parcours">
        <p class="pw-kicker">03 / LE PARCOURS VISITEUR</p><h2>Du premier regard<br><em>à la prise de contact.</em></h2>
        <ol class="pw-journey">
            <li><strong>Arriver</strong><p>L’accueil présente mon identité et les projets mis en avant.</p></li>
            <li><strong>Me découvrir</strong><p>À propos réunit ma formation, mes compétences et mon objectif.</p></li>
            <li><strong>Choisir un projet</strong><p>Le catalogue propose le tri, les filtres et les images des réalisations.</p></li>
            <li><strong>Approfondir</strong><p>La fiche immersive donne accès à « Voir la présentation », standard ou dédiée.</p></li>
            <li><strong>Échanger</strong><p>Le formulaire de contact permet d’envoyer une demande depuis le site.</p></li>
        </ol>
        <a class="pw-link" href="index.php">Explorer le portfolio depuis l’accueil ↗</a>
    </section>

    <section class="pw-section" id="galerie">
        <p class="pw-kicker">04 / LES INTERFACES</p><h2>Le site,<br><em>dans ses différents contextes.</em></h2>
        <p class="pw-lead">Les captures réelles restent à compléter. Chaque emplacement est identifié ; les pages publiques sont accessibles directement pour découvrir le résultat actuel.</p>
        <div class="pw-gallery">
            <?php foreach ($contenu['galerie'] as [$nom, $titre, $lien]): $image = 'assets/images/projets/portfolio-web/captures/' . $nom . '.png'; ?>
            <figure>
                <?php if (is_file(__DIR__ . '/' . $image)): ?>
                    <a href="<?= $e($image) ?>"><img src="<?= $e($image) ?>" alt="Capture du portfolio : <?= $e($titre) ?>" loading="lazy" decoding="async"></a>
                <?php else: ?>
                    <div class="pw-capture-manquante"><span aria-hidden="true">▧</span><span>Capture à ajouter</span></div>
                <?php endif; ?>
                <figcaption><strong><?= $e($titre) ?></strong><?php if ($lien !== null): ?><a href="<?= $e($lien) ?>">Voir la page ↗</a><?php else: ?><span><?= $nom === 'administration' ? 'Capture publique anonymisée uniquement' : 'Capture sur smartphone à fournir' ?></span><?php endif; ?></figcaption>
            </figure>
            <?php endforeach; ?>
        </div>
    </section>

    <section class="pw-section" id="architecture">
        <p class="pw-kicker">05 / L’ARCHITECTURE</p><h2>Des responsabilités séparées.<br><em>Une structure qui reste lisible.</em></h2>
        <p class="pw-lead">Les pages accessibles restent à la racine. Le serveur PHP construit le HTML ; JavaScript enrichit ensuite les interactions dans le navigateur. Aucun framework applicatif et aucune base SQL ne sont nécessaires au portfolio.</p>
        <div class="pw-architecture" aria-label="Flux : navigateur, pages PHP et composants, gestionnaires et données JSON">
            <div><span>NAVIGATEUR</span><strong>HTML · CSS · JavaScript</strong><p>Contenus, interactions et rendu graphique</p></div><span aria-hidden="true">↔</span>
            <div><span>SERVEUR PHP</span><strong>Pages + templates</strong><p>Composants, modèles et gestionnaires</p></div><span aria-hidden="true">↔</span>
            <div><span>PERSISTANCE</span><strong>Fichiers JSON</strong><p>Projets, avis, favoris et technologies</p></div>
        </div>
        <div class="pw-folders">
            <article><code>src/</code><h3>Les données et les traitements</h3><p>Les modèles Projet et Avis représentent les contenus. Les gestionnaires lisent et écrivent les données. Le service de contact prépare et valide les messages.</p></article>
            <article><code>templates/</code><h3>Les éléments partagés</h3><p>Header, footer, cartes, confirmation et vue immersive sont réutilisés. Les pages spéciales conservent leur propre point d’entrée PHP.</p></article>
            <article><code>assets/</code><h3>Les ressources du navigateur</h3><p>CSS et JavaScript sont répartis entre base, layout, composants, pages et projets. Images, sons, modèle 3D et téléchargements ont leur emplacement.</p></article>
            <article><code>data/ · config/</code><h3>La persistance et la configuration</h3><p>Les JSON conservent les contenus. La configuration privée est séparée et ignorée par Git. Des règles Apache protègent ces dossiers lorsque les fichiers .htaccess sont pris en compte.</p></article>
        </div>
        <div class="pw-note"><h3>Hébergement et limites du stockage</h3><p>Le README décrit une installation PHP avec Composer et un hébergement IONOS. Le serveur doit pouvoir écrire les données et les images ajoutées. Ces contenus doivent être préservés lors des mises à jour. Le serveur PHP local ne lit pas les règles .htaccess ; les protections doivent être adaptées au serveur de production.</p><p>Les écritures des projets et des technologies utilisent un verrou, mais la lecture puis la modification de plusieurs fichiers ne constituent pas une transaction de base de données. Cette approche convient au périmètre actuel ; elle mérite d’être réévaluée si les écritures simultanées se multiplient.</p></div>
    </section>

    <section class="pw-section" id="technologies">
        <p class="pw-kicker">06 / LES OUTILS</p><h2>Chaque technologie<br><em>a son rôle.</em></h2>
        <div class="pw-tech-grid"><?php foreach ($contenu['technologies'] as [$titre, $description]): ?><article><h3><?= $e($titre) ?></h3><p><?= $e($description) ?></p></article><?php endforeach; ?></div>
    </section>

    <section class="pw-section pw-contributions" id="contributions">
        <p class="pw-kicker">07 / MON TRAVAIL & L’IA</p><h2>Une démarche personnelle.<br><em>Une assistance assumée.</em></h2>
        <p class="pw-lead">Je ne présente pas chaque ligne de ce site comme écrite seul. Je distingue le socle que j’attribue à mon travail, les réalisations développées avec l’IA et les éléments dont la répartition exacte n’est pas documentée.</p>
        <div class="pw-contribution-intro"><article><h3>Mon rôle</h3><p>Je porte le projet, les besoins et les informations à présenter. Je fournis les consignes et les ressources, examine les propositions et demande les corrections. Les échanges montrent notamment mes choix sur la navigation, les formulaires, les confirmations et la présentation des compétences.</p></article><article><h3>Le rôle de l’IA</h3><p>Le mode immersif, la présentation Emotion AI et la page Kharchiche Konsolidated font partie des réalisations principalement développées avec l’IA. Cette étude du portfolio est également réalisée avec l’IA. Le traitement SMTP du contact, la gestion des technologies et la réécriture de la politique de confidentialité sont d’autres contributions importantes.</p></article></div>
        <div class="pw-table-wrap" role="region" aria-label="Tableau des contributions, défilable horizontalement" tabindex="0"><table><caption>Répartition documentée, sans pourcentage d’attribution</caption><thead><tr><th scope="col">Domaine</th><th scope="col">Mon rôle</th><th scope="col">Rôle de l’IA</th></tr></thead><tbody>
            <?php foreach ($contenu['contributions'] as [$domaine, $humain, $ia]): ?><tr><th scope="row"><?= $e($domaine) ?></th><td><?= $e($humain) ?></td><td><?= $e($ia) ?></td></tr><?php endforeach; ?>
        </tbody></table></div>
        <h3 class="pw-subheading">Notre manière de travailler</h3>
        <ol class="pw-process"><li><strong>Définir</strong><p>J’exprime le besoin et les contraintes, parfois avec une capture ou un contenu précis.</p></li><li><strong>Proposer</strong><p>L’IA analyse les fichiers et prépare une solution, ou un aperçu lorsque je le demande.</p></li><li><strong>Ajuster</strong><p>Je donne mes retours ; le code et la présentation sont corrigés par étapes.</p></li><li><strong>Vérifier</strong><p>Les contrôles réalisables sont exécutés et leurs limites sont explicitées.</p></li></ol>
        <div class="pw-note"><h3>Ce que cette démarche met au travail</h3><p>Cette collaboration mobilise l’analyse des besoins, la lecture du code, l’intégration, le débogage et l’évaluation des propositions générées. Mes retours conduisent à des règles concrètes : ne pas supprimer une technologie utilisée, conserver le formulaire en cours et éviter les changements de taille à la sélection.</p><p>Il s’agit d’exemples observables de ma participation. Le README ne fournit pas de bilan pédagogique mesuré ni d’attribution exhaustive des fichiers ; aucun niveau de maîtrise ou pourcentage n’en est déduit.</p></div>
        <p class="pw-source">Sources : README et code du portfolio, notes de livraison et précisions de l’auteur pendant cette réalisation. L’ajout futur d’une page Held–Karp avec l’IA est annoncé ; cette page n’est pas présentée comme déjà livrée.</p>
    </section>

    <section class="pw-section" id="defis">
        <p class="pw-kicker">08 / LES DÉFIS TECHNIQUES</p><h2>Les détails qui font<br><em>tenir l’ensemble.</em></h2>
        <div class="pw-challenges"><?php foreach ($contenu['defis'] as [$titre, $probleme, $solution]): ?><article><h3><?= $e($titre) ?></h3><p><?= $e($probleme) ?></p><p><strong>La réponse apportée.</strong> <?= $e($solution) ?></p></article><?php endforeach; ?></div>
    </section>

    <section class="pw-section" id="evolution">
        <p class="pw-kicker">09 / UN PROJET QUI ÉVOLUE</p><h2>Une base commune.<br><em>Des ajouts progressifs.</em></h2>
        <ol class="pw-timeline">
            <li><span>STRUCTURATION · ÉTAPE NON DATÉE</span><h3>Ranger les responsabilités</h3><p>Le README décrit le passage des anciens dossiers includes, css et js vers src, templates et assets, tout en conservant les URL publiques.</p></li>
            <li><span>FONCTIONNALITÉS · PRÉSENTES DANS LE README</span><h3>Administrer et mettre en avant</h3><p>Projets, avis modérés, images, favoris, tri et filtres constituent le socle documenté, sans date d’introduction détaillée pour chacun.</p></li>
            <li><span>AUDIT DOCUMENTÉ · 8 NOVEMBRE 2026</span><h3>Fiabiliser Emotion AI</h3><p>Une note locale décrit les corrections de rendu, les interactions, le mouvement réduit et les limites des tests de l’expérience autonome.</p></li>
            <li><span>ÉVOLUTIONS RÉCENTES · ÉCHANGES DE DÉVELOPPEMENT</span><h3>Présenter les projets en profondeur</h3><p>Kharchiche Konsolidated reçoit sa page et ses téléchargements. Le contact passe au SMTP, la liste des technologies devient administrable et cette étude du portfolio complète les présentations.</p></li>
        </ol>
    </section>

    <section class="pw-section" id="perspectives">
        <p class="pw-kicker">10 / LA SUITE</p><h2>Un état réel.<br><em>Des pistes identifiées.</em></h2>
        <div class="pw-perspectives"><article><span class="pw-status">DÉVELOPPÉ</span><h3>Un socle utilisable</h3><p>Pages publiques, gestion des contenus, modération, présentations de projets et contact côté serveur sont présents dans le code.</p></article><article><span class="pw-status">À COMPLÉTER / VÉRIFIER</span><h3>Une validation à poursuivre</h3><p>Captures réelles, réception SMTP sur l’hébergement, parcours sur appareils physiques et vérification des dépendances graphiques. Le filtre public garde une liste fixe ; il ne reprend pas encore automatiquement le catalogue administrable.</p></article><article><span class="pw-status">ENVISAGÉ</span><h3>Des améliorations ciblées</h3><p>Étendre la protection CSRF à toutes les actions de l’admin et au dépôt d’avis, renforcer l’antispam au-delà d’une session et harmoniser les tests d’accessibilité. Une page Held–Karp avec l’IA est annoncée, sans réalisation incluse ici.</p></article></div>
        <p class="pw-source">Ces pistes proviennent des limites visibles dans le code et des échanges. Le README ne définit pas de calendrier ni de feuille de route multilingue ; aucune de ces améliorations n’est annoncée comme déjà implémentée.</p>
    </section>
    <section class="pw-closing" aria-labelledby="pw-fin"><p class="pw-kicker">LE RÉSULTAT</p><h2 id="pw-fin">Mon travail,<br><em>visible et expliqué.</em></h2><p>Ce portfolio présente mes réalisations et rend lisible la façon dont elles sont construites, avec leurs choix, leurs limites et les outils employés.</p><div class="pw-actions"><a class="pw-button" href="projets.php">Retour aux projets ↗</a><?php if ($projet->aUnLienGitlab()): ?><a class="pw-link" href="<?= $e($projet->getGitlab()) ?>" target="_blank" rel="noopener noreferrer">Voir le dépôt GitHub ↗</a><?php endif; ?><a class="pw-link" href="contact.php">Me contacter ↗</a></div></section>
    <div class="pw-bottom"><span>Portfolio Web Personnel · Ahmed Kharchiche</span><a href="#pw-debut">Retour en haut ↑</a></div>
</main>
<?php include __DIR__ . '/templates/layout/footer.php'; ?>
