<?php
// #region CONFIGURATION DE LA PAGE
$titre_page = "Projets";
$page_css = "pages/projets.css";

require_once 'src/modeles/Projet.php';
require_once 'src/gestionnaires/GestionnaireProjets.php';
require_once 'templates/composants/affichage-projets.php';
// #endregion

// #region DONNÉES DES PROJETS
$gestionnaire = new GestionnaireProjets("data/projets.json");

$technologies_disponibles = [
        "Python",
        "Java",
        "C",
        "SQL",
        "PHP",
        "HTML",
        "CSS",
        "JavaScript"
];
$technologies_disponibles = json_decode((string) file_get_contents(__DIR__ . '/data/technologies.json'), true) ?: $technologies_disponibles;
// #endregion

include 'templates/layout/header.php';
?>
    <!-- #region PAGE PROJETS -->
    <main class="projets">
        <!-- #region TITRE DE LA PAGE -->
        <div class="titre-page-projets">
            <h1>MES PROJETS</h1>
            <div class="ligne-titre"></div>
            <p>Un aperçu de mes réalisations scolaires et personnelles</p>
        </div>
        <!-- #endregion -->
        <!-- #region INTRODUCTION -->
        <div class="intro-projets">
            <p class="intro-gauche">
                Ces projets représentent une partie de mon parcours en informatique et de ma progression au fil de ma formation. Ils me permettent de mettre en pratique mes compétences en développement, en algorithmique, en gestion de données et progressivement en intelligence artificielle.
            </p>
            <p class="intro-droite">
                Chaque projet m'a permis de travailler sur des problématiques différentes, tout en développant ma capacité à concevoir, structurer et réaliser des applications fonctionnelles.
            </p>
        </div>
        <!-- #endregion -->
        <!-- #region LISTE DES PROJETS -->
        <?php $projets = $gestionnaire->getTous(); ?>
        <?php if (empty($projets)): ?>
            <p class="message-vide">Aucun projet ajouté pour l'instant.</p>
        <?php else: ?>
            <!-- #region TRI -->
            <div class="tri-projets">
                <label for="tri-projets">Trier par</label>
                <select id="tri-projets" class="liste-perso">
                    <option value="original">Ordre d'origine</option>
                    <option value="az">Nom A → Z</option>
                    <option value="za">Nom Z → A</option>
                    <option value="recent">Plus récent</option>
                    <option value="ancien">Plus ancien</option>
                </select>
            </div>
            <!-- #endregion -->
            <!-- #region FILTRES PAR TECHNOLOGIE -->
            <div class="filtre-technologies">
                <span class="filtre-titre">Technologies</span>
                <div class="technologies-filtres">
                    <?php foreach ($technologies_disponibles as $technologie): ?>
                        <label class="filtre-technologie">
                            <input type="checkbox" value="<?php echo htmlspecialchars($technologie); ?>">
                            <span><?php echo htmlspecialchars($technologie); ?></span>
                        </label>
                    <?php endforeach; ?>
                </div>
            </div>
            <!-- #endregion -->
            <!-- #region GRILLE DES PROJETS -->
            <div class="grille-projets">
                <?php foreach ($projets as $projet): ?>
                    <?php afficherCarteProjet($projet); ?>
                <?php endforeach; ?>
            </div>
            <!-- #endregion -->
        <?php endif; ?>
        <!-- #endregion -->
        <!-- #region MINI-JEU -->
        <section class="zone-jeu">
            <div class="zone-jeu-entete">
                <h2>Petite pause</h2>
                <p>Un mini-jeu pour se détendre entre deux projets.</p>
            </div>
            <div id="zone-jeu-contenu" class="zone-jeu-contenu">
                <p class="zone-jeu-vide">Bientôt un jeu ici 🎮</p>
            </div>
        </section>
        <!-- #endregion -->
    </main>
    <!-- #endregion -->
    <!-- #region SCRIPTS -->
    <script src="assets/js/pages/projets.js"></script>
    <script src="assets/js/pages/projets-tri.js"></script>
    <script src="assets/js/composants/carrousel.js"></script>
    <script src="assets/js/composants/liste-deroulante.js"></script>
    <script src="assets/js/pages/dino-bugs.js"></script>
    <!-- #endregion -->
<?php include 'templates/layout/footer.php'; ?>
