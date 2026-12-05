<?php
// Page d'accueil du portfolio
// #region CONFIGURATION DE LA PAGE
$titre_page = "Accueil";
$url_canonique = "https://ahmed-kharchiche.com/";
$page_css = "pages/accueil.css";
require_once 'src/gestionnaires/GestionnaireProjets.php';
require_once 'src/gestionnaires/GestionnaireAvis.php';

require_once 'templates/composants/affichage-projets.php';
require_once 'templates/composants/affichage-avis.php';

include 'templates/layout/header.php';
// #endregion

// #region PROJETS FAVORIS
$gestionnaireProjets = new GestionnaireProjets("data/projets.json");
$gestionnaireAvis = new GestionnaireAvis(__DIR__ . '/data/avis.json');


$projetsFavoris = $gestionnaireProjets->getProjetsFavoris();
$avisFavoris = $gestionnaireAvis->getAvisFavoris();
$lienCodePortfolio = 'https://github.com/Ahmed-Kharchiche/Portfolio';


// #endregion
?>

    <!-- #region PRÉSENTATION -->
    <section class="hero">
        <br><br>
        <h1 id="nom">AHMED KHARCHICHE</h1>
        <p id="presentation"></p>
        <div class="zone">

            <script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js" defer></script>
            <script src="assets/js/pages/reseau.js" defer></script>

        </div>

        <div class="hero-boutons">
            <a href="projets.php" class="bouton">Découvrir mes projets</a>
            <a href="assets/cv/CV_Ahmed_Kharchiche.pdf" class="bouton bouton-secondaire" download>Télécharger mon CV</a>
        </div>
    </section>
    <!-- #endregion -->

    <!-- #region TECHNOLOGIES -->
    <section class="technos">
        <h2>Quelques technologies</h2>
        <ul>
            <li>Python</li>
            <li>Java</li>
            <li>C</li>
            <li>SQL</li>
            <li>PHP</li>
            <li>HTML / CSS</li>
        </ul>
    </section>
    <!-- #endregion -->

    <!-- #region APERÇU DES PROJETS -->
    <section class="apercu-projets">
        <h2 class="projects-title">Quelques projets</h2>

        <div class="carousel-conteneur" id="carousel-conteneur"><div class="carousel-3d" id="carousel">

                <?php foreach ($projetsFavoris as $projet): ?>

                    <div
                            class="carte-3d"
                            data-lien="detail-projet.php?id=<?php echo urlencode($projet->getId()); ?>"
                    >
                        <h3>
                            <?php echo htmlspecialchars($projet->getTitre()); ?>
                        </h3>

                        <div class="image-carte">
                            <img
                                    src="<?php echo htmlspecialchars($projet->getPremiereImage()); ?>"
                                    alt="<?php echo htmlspecialchars($projet->getTitre()); ?>"
                                    loading="lazy"
                                    decoding="async"
                            >
                        </div>
                    </div>
                <?php endforeach; ?>

            </div>

            <p class="carousel-astuce">Selectionne la carte avec un clic et choisis la avec un double clic</p>
        </div>
    </section>
    <?php if (!empty($lienCodePortfolio)): ?>
        <a class="lien-code-accueil"
           href="<?php echo htmlspecialchars($lienCodePortfolio, ENT_QUOTES, 'UTF-8'); ?>"
           target="_blank"
           rel="noopener noreferrer"
           aria-label="Ouvrir le code source du portfolio sur GitHub">
            <img src="assets/images/interface/github.png" alt="">
            <span class="separateur-lien-code" aria-hidden="true">|</span>
            <span>Code source</span>
            <img class="icone-lien-externe" src="assets/images/interface/fleche-externe.svg" alt="">
        </a>
    <?php endif; ?>
    <section class="appercu-avis">
        <h2>Quelques avis</h2>

        <div class="avis-boutons">
            <a href="avis.php" class="bouton">
                Voir plus d'avis
            </a>
            <a href="avis.php#ajouter-avis" class="bouton bouton-secondaire">
                Ajouter mon avis
            </a>
        </div>

        <?php foreach ($avisFavoris as $avis): ?>
            <?php afficherPetitAvis($avis); ?>
        <?php endforeach; ?>
    </section>
    <!-- #endregion -->
    <!-- #region SCRIPTS -->
    <script src="assets/js/pages/accueil.js" defer></script>
    <script src="assets/js/pages/projets-liste.js" defer></script>
    <script src="assets/js/pages/presentation.js" defer></script>
    <!-- #endregion -->


<?php include 'templates/layout/footer.php'; ?>
