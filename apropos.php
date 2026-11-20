<?php
// #region CONFIGURATION DE LA PAGE
$titre_page = "À propos";
$page_css = "pages/apropos.css";
include 'templates/layout/header.php';
// #endregion
?>

<main class="apropos">
    <h1>À PROPOS DE MOI</h1>
    <div class="ligne-titre"></div>

    <section class="presentation">
        <p>Je m'appelle <strong>Ahmed Kharchiche</strong> et je suis étudiant en <strong>2ᵉ année de BUT Informatique à l'IUT de Valence</strong>.</p>
        <p>Passionné par la programmation, je m'intéresse particulièrement au <strong>développement logiciel, à l'intelligence artificielle et au machine learning</strong>. J'aime concevoir des applications, résoudre des problèmes et développer des projets concrets.</p>
    </section>

    <section class="formation">
        <h2>Ma formation</h2>
        <div class="bloc-apropos">
            <h3>BUT Informatique</h3>
            <p><strong>IUT de Valence | 2025 – 2028</strong></p>
            <p>Formation en programmation, algorithmique, bases de données, conception logicielle et développement d'applications.</p>
        </div>
        <div class="bloc-apropos">
            <h3>Baccalauréat général</h3>
            <p><strong>Lycée du Dauphiné — Romans-sur-Isère | 2025</strong></p>
            <p>Mention Bien · Spécialités Mathématiques et Numérique et Sciences Informatiques (NSI).</p>
        </div>
    </section>

    <section class="competences">
        <h2>Mes compétences</h2>
        <div class="groupe-competences">
            <h3>Programmation</h3>
            <ul class="technologies-apropos">
                <li>Python</li><li>Java</li><li>C</li>
            </ul>
        </div>
        <div class="groupe-competences">
            <h3>Développement web</h3>
            <ul class="technologies-apropos">
                <li>PHP</li><li>JavaScript</li><li>HTML</li><li>CSS</li>
            </ul>
        </div>
        <div class="groupe-competences">
            <h3>Bases de données</h3>
            <ul class="technologies-apropos">
                <li>MySQL</li><li>PostgreSQL</li><li>SQLite</li>
            </ul>
        </div>
        <div class="groupe-competences">
            <h3>Intelligence artificielle</h3>
            <ul class="technologies-apropos">
                <li>scikit-learn</li><li>Pandas</li><li>Matplotlib</li>
            </ul>
        </div>
        <div class="groupe-competences">
            <h3>Outils et technologies</h3>
            <ul class="technologies-apropos">
                <li>Git</li><li>GitLab</li><li>JavaFX</li><li>JUnit</li><li>UML</li><li>Three.js</li><li>GSAP</li>
            </ul>
        </div>
    </section>

    <section class="objectif">
        <h2>Mon objectif</h2>
        <p>Mon ambition est de devenir <strong>ingénieur en intelligence artificielle ou en développement logiciel</strong>.</p>
        <p>Je souhaite approfondir mes compétences en machine learning et en ingénierie logicielle pour concevoir des <strong>applications intelligentes complètes</strong>, de leur conception jusqu'à leur déploiement.</p>
        <p>Actuellement, je recherche un <strong>stage du 29 mars au 11 juin 2027</strong>, principalement en intelligence artificielle ou en développement logiciel.</p>
    </section>
</main>

<?php include 'templates/layout/footer.php'; ?>
