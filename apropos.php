<?php
$titre_page = "À propos";
$page_css = "pages/apropos.css";
include 'templates/layout/header.php';
?>

<main id="presentation" class="apropos">
    <h1>À propos de moi</h1>
    <div class="ligne-titre"></div>

    <div class="apropos-layout">
        <aside class="sommaire" aria-label="Sommaire de la page">
            <h2>Sommaire</h2>
            <a href="#presentation" class="actif" aria-current="location" aria-label="Présentation" title="Présentation"><img class="sommaire-icone" src="assets/images/interface/sommaire/presentation.svg" alt=""><span class="sommaire-texte">Présentation</span></a>
            <a href="#formation" aria-label="Formation" title="Formation"><img class="sommaire-icone" src="assets/images/interface/sommaire/formation.svg" alt=""><span class="sommaire-texte">Formation</span></a>
            <a href="#competences" aria-label="Compétences" title="Compétences"><img class="sommaire-icone" src="assets/images/interface/sommaire/competences.svg" alt=""><span class="sommaire-texte">Compétences</span></a>
            <a href="#qualites" aria-label="Qualités" title="Qualités"><img class="sommaire-icone" src="assets/images/interface/sommaire/qualites.svg" alt=""><span class="sommaire-texte">Qualités</span></a>
            <a href="#methode" aria-label="Méthode" title="Méthode"><img class="sommaire-icone" src="assets/images/interface/sommaire/methode.svg" alt=""><span class="sommaire-texte">Méthode</span></a>
            <a href="#ia" aria-label="Intelligence artificielle" title="Intelligence artificielle"><img class="sommaire-icone" src="assets/images/interface/sommaire/intelligence-artificielle.svg" alt=""><span class="sommaire-texte">Intelligence artificielle</span></a>
            <a href="#interets" aria-label="Langues et intérêts" title="Langues et intérêts"><img class="sommaire-icone" src="assets/images/interface/sommaire/langues-interets.svg" alt=""><span class="sommaire-texte">Langues et intérêts</span></a>
            <a href="#objectif" aria-label="Objectifs" title="Objectifs"><img class="sommaire-icone" src="assets/images/interface/sommaire/objectifs.svg" alt=""><span class="sommaire-texte">Objectifs</span></a>
        </aside>

        <div class="apropos-contenu">
            <section class="profil">
                <h2 id="formation">Mon profil</h2>
                <p>Je m'appelle <strong>Ahmed Kharchiche</strong> et je suis étudiant en <strong>2ᵉ année de BUT Informatique à l’IUT de Valence</strong>, rattaché à l’Université Grenoble Alpes.</p>
                <p>Je m’intéresse au développement logiciel et web, à l’intelligence artificielle et au machine learning. J’aime comprendre les systèmes, résoudre des problèmes et transformer mes idées en applications concrètes.</p>
                <p>La conception de produits numériques m’intéresse aussi : leur identité visuelle, leur ergonomie et l’expérience utilisateur.</p>
                <div class="chiffres">
                    <div><strong>15,42/20</strong><span>Moyenne de première année</span></div>
                    <div><strong>1er / 47</strong><span>Optimisation d’applications</span></div>
                    <div><strong>19/20</strong><span>NSI au baccalauréat</span></div>
                </div>
            </section>

            <section>
                <h2 id="competences">Ma formation</h2>
                <details>
                    <summary>BUT Informatique <span>IUT de Valence · Université Grenoble Alpes · 2025–2028</span></summary>
                    <div class="details-contenu">
                        <p>Parcours : Réalisation d’applications, conception, développement et validation.</p>
                        <p>J’étudie la programmation, le développement web, l’algorithmique, les bases de données, l’architecture logicielle, les systèmes, les réseaux, les tests et la gestion de projet.</p>
                        <ul><li>Moyenne générale : <strong>15,42/20</strong></li><li>Optimisation d’applications : <strong>1er sur 47</strong></li><li>Statistiques descriptives : 17,80/20</li><li>Bases de données : 16,75/20</li><li>Méthodes numériques : 16,40/20</li><li>Travail d’équipe : 18/20</li></ul>
                    </div>
                </details>
                <details>
                    <summary>Baccalauréat général <span>Lycée des Métiers du Dauphiné · 2025 · Mention Bien</span></summary>
                    <div class="details-contenu"><p>Spécialités Mathématiques et Numérique et Sciences Informatiques.</p><ul><li>Moyenne générale : 14,41/20</li><li>NSI : 19/20</li><li>Mathématiques : 16/20</li></ul></div>
                </details>
            </section>

            <section class="competences-section">
                <h2 id="qualites">Mes compétences techniques</h2>
                <div class="onglets" role="tablist" aria-label="Catégories de compétences">
                    <button class="onglet actif" type="button" data-categorie="programmation" role="tab" aria-selected="true">Code</button>
                    <button class="onglet" type="button" data-categorie="web" role="tab" aria-selected="false">Web</button>
                    <button class="onglet" type="button" data-categorie="ia" role="tab" aria-selected="false">IA & données</button>
                    <button class="onglet" type="button" data-categorie="bases" role="tab" aria-selected="false">Bases de données</button>
                    <button class="onglet" type="button" data-categorie="architecture" role="tab" aria-selected="false">Architecture</button>
                    <button class="onglet" type="button" data-categorie="outils" role="tab" aria-selected="false">Outils</button>
                    <button class="onglet" type="button" data-categorie="design" role="tab" aria-selected="false">Design</button>
                </div>
                <div class="competence-contenu" role="tabpanel" aria-live="polite">
                    <h3 id="titre-competences">Programmation</h3>
                    <ul id="liste-competences" class="technologies-apropos"></ul>
                    <p id="description-competences"></p>
                </div>
            </section>

            <section>
                <h2>Mes qualités personnelles et professionnelles</h2>
                <p>Clique sur une qualité pour découvrir comment elle se traduit dans mon travail.</p>
                <div class="grille-qualites">
                    <details><summary>Patience</summary><p>Je prends le temps d’analyser les difficultés et d’essayer plusieurs solutions.</p></details>
                    <details><summary>Apprentissage</summary><p>Je comprends rapidement de nouvelles notions et j’aime découvrir des outils.</p></details>
                    <details><summary>Créativité</summary><p>J’aime imaginer le produit et ses usages avant de le réaliser.</p></details>
                    <details><summary>Rigueur</summary><p>Je fais attention aux détails et à la qualité du résultat.</p></details>
                    <details><summary>Autonomie</summary><p>Je sais organiser mon travail et chercher les informations nécessaires.</p></details>
                    <details id="methode"><summary>Initiative</summary><p>Je propose des améliorations et j’explore de nouvelles possibilités.</p></details>
                    <details><summary>Curiosité</summary><p>J’aime comprendre comment fonctionnent les technologies et à quoi elles servent.</p></details>
                    <details><summary>Résolution de problèmes</summary><p>Je cherche la cause, compare les solutions et vérifie leurs résultats.</p></details>
                    <details><summary>Ouverture aux retours</summary><p>Les conseils m’aident à remettre mes choix en question et à progresser.</p></details>
                    <details><summary>Adaptabilité</summary><p>Je peux contribuer à des sujets variés, du code à la conception d’interfaces.</p></details>
                    <details><summary>Amélioration continue</summary><p>Je reviens sur mon travail pour le rendre plus clair, simple et fiable.</p></details>
                </div>
            </section>

            <section>
                <h2 id="ia">Ma manière de travailler</h2>
                <p>Je cherche à comprendre le besoin avant de choisir une solution technique.</p>
                <ol class="etapes-travail">
                    <li><strong>Comprendre</strong><span>Les besoins et les objectifs</span></li>
                    <li><strong>Analyser</strong><span>Les contraintes et les attentes</span></li>
                    <li><strong>Imaginer</strong><span>Le fonctionnement de la solution</span></li>
                    <li><strong>Concevoir</strong><span>L’architecture et les interfaces</span></li>
                    <li><strong>Développer</strong><span>Les fonctionnalités progressivement</span></li>
                    <li><strong>Tester</strong><span>Le fonctionnement de l’application</span></li>
                    <li><strong>Améliorer</strong><span>Les erreurs et les détails</span></li>
                    <li><strong>Optimiser</strong><span>La qualité du résultat final</span></li>
                </ol>
            </section>

            <section>
                <h2 id="interets">Mon rapport à l’intelligence artificielle</h2>
                <p>L’intelligence artificielle est un domaine que je souhaite approfondir. J’utilise aussi ces outils pour explorer des solutions, apprendre, prototyper et repérer des pistes d’amélioration.</p>
                <p>Je veux comprendre et vérifier les résultats, les adapter aux besoins réels et garder un regard critique sur leurs limites.</p>
            </section>

            <section>
                <h2 id="objectif">Langues et centres d’intérêt</h2>
                <div class="deux-colonnes"><div><h3>Langues</h3><ul><li>Français : langue maternelle</li><li>Anglais : B1, en progression</li><li>Espagnol : B1</li></ul></div><div><h3>Centres d’intérêt</h3><ul><li>Intelligence artificielle et programmation</li><li>Design numérique et 3D</li><li>Jeux vidéo et football</li><li>Course à pied, voyages et cultures</li></ul></div></div>
            </section>

            <section class="objectif">
                <h2>Mon objectif professionnel</h2>
                <p>Je souhaite devenir <strong>ingénieur en intelligence artificielle</strong> et développer de solides compétences en ingénierie logicielle.</p>
                <p>Mon objectif est de concevoir des applications intelligentes complètes, des besoins et des données jusqu’au développement et aux tests. Je souhaite apprendre auprès d’équipes expérimentées et contribuer à des produits utiles, bien conçus et fiables.</p>
            </section>
        </div>
    </div>
</main>
<script src="assets/js/pages/apropos.js"></script>
<?php include 'templates/layout/footer.php'; ?>
