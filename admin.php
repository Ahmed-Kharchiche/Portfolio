<?php
session_start();

// #region PROTECTION DE LA PAGE
// avant tout le reste
if (
        ($_SESSION["connecte"] ?? false) !== true ||
        ($_SESSION["version_admin"] ?? 0) !== 1
) {
    session_unset();
    session_destroy();
    header("Location: login.php");
    exit;
}
// #endregion

// #region DÉPENDANCES ET GESTIONNAIRES
require_once 'src/modeles/Projet.php';
require_once 'src/gestionnaires/GestionnaireProjets.php';
require_once 'templates/composants/affichage-projets.php';

require_once 'src/modeles/Avis.php';
require_once 'src/gestionnaires/GestionnaireAvis.php';
require_once 'templates/composants/affichage-avis.php';
require_once 'templates/composants/confirmation.php';

$gestionnaire = new GestionnaireProjets("data/projets.json");
$gestionnaireAvis = new GestionnaireAvis("data/avis.json");
// #endregion



// #region AJOUT RETRAIT FAVORIS AVIS
if (
        $_SERVER["REQUEST_METHOD"] === "POST"
        && ($_POST["action"] ?? "") === "toggle_favori_avis"
) {
    header("Content-Type: application/json; charset=utf-8");

    $id = $_POST["id"] ?? "";

    // Vérifier que l'avis existe
    if (
            !is_string($id)
            || $gestionnaireAvis->trouverParId($id) === null
    ) {
        http_response_code(400);
        echo json_encode([
                "succes" => false,
                "message" => "Avis introuvable."
        ]);
        exit;
    }

    // Ajouter ou retirer le favori
    if ($gestionnaireAvis->estFavori($id)) {
        $gestionnaireAvis->retirerFavori($id);
        $favori = false;
    } else {
        $gestionnaireAvis->ajouterFavori($id);
        $favori = true;
    }

    echo json_encode([
            "succes" => true,
            "favori" => $favori
    ]);
    exit;
}
// #endregion

// #region AJOUT RETRAIT FAVORIS PROJETS
if (
        $_SERVER["REQUEST_METHOD"] === "POST"
        && ($_POST["action"] ?? "") === "toggle_favori"
) {
    header("Content-Type: application/json; charset=utf-8");

    $titreProjet = $_POST["titre"] ?? "";

    // Vérifier que le titre est valide
    if (!is_string($titreProjet) || $titreProjet === "") {
        http_response_code(400);
        echo json_encode([
                "succes" => false,
                "message" => "Titre du projet invalide."
        ]);
        exit;
    }
    $projetExiste = false;
    foreach ($gestionnaire->getTous() as $projet) {
        if ($projet->getTitre() === $titreProjet) {
            $projetExiste = true;
            break;
        }
    }
    if (!$projetExiste) {
        http_response_code(400);
        echo json_encode([
                "succes" => false,
                "message" => "Projet introuvable."
        ]);
        exit;
    }
    if ($gestionnaire->estFavori($titreProjet)) {
        $gestionnaire->retirerFavori($titreProjet);
        $favori = false;
    } else {
        $gestionnaire->ajouterFavori($titreProjet);
        $favori = true;
    }
    echo json_encode([
            "succes" => true,
            "favori" => $favori
    ]);
    exit;
}
// #endregion

// #region PARAMÈTRES DE L'ADMIN
require_once 'src/gestionnaires/GestionnaireTechnologies.php';
$gestionnaireTechnologies = new GestionnaireTechnologies(__DIR__ . '/data/technologies.json');
$technologies_disponibles = $gestionnaireTechnologies->getToutes();

if (!isset($_SESSION['jeton_technologies'])) {
    $_SESSION['jeton_technologies'] = bin2hex(random_bytes(32));
}

// Ces requêtes ne soumettent pas le formulaire du projet en cours.
if ($_SERVER['REQUEST_METHOD'] === 'POST'
    && in_array($_POST['action'] ?? '', ['ajouter_technologie', 'supprimer_technologie'], true)) {
    header('Content-Type: application/json; charset=utf-8');
    $jeton = $_POST['jeton'] ?? '';
    if (!is_string($jeton) || !hash_equals($_SESSION['jeton_technologies'], $jeton)) {
        http_response_code(403);
        echo json_encode(['succes' => false, 'message' => 'Session invalide. Rechargez la page.']);
        exit;
    }
    try {
        $nom = $_POST['nom'] ?? '';
        if (!is_string($nom)) {
            throw new InvalidArgumentException('Nom de technologie invalide.');
        }
        if ($_POST['action'] === 'ajouter_technologie') {
            $gestionnaireTechnologies->ajouter($nom);
            $message = 'Technologie ajoutée à la liste disponible.';
        } else {
            $gestionnaireTechnologies->supprimer($nom, $gestionnaire->getTous());
            $message = 'Technologie supprimée de la liste disponible.';
        }
        echo json_encode(['succes' => true, 'message' => $message, 'technologies' => $gestionnaireTechnologies->getToutes()]);
    } catch (InvalidArgumentException $exception) {
        http_response_code(400);
        echo json_encode(['succes' => false, 'message' => $exception->getMessage()]);
    } catch (Throwable $exception) {
        error_log($exception->getMessage());
        http_response_code(500);
        echo json_encode(['succes' => false, 'message' => 'Impossible d’enregistrer les technologies. Réessayez.']);
    }
    exit;
}

$extensions_images = ["jpg", "jpeg", "png", "gif", "webp"];
// #endregion


// #region ENREGISTREMENT DES IMAGES
/**
 * Enregistre les images envoyées dans assets/images/projets/ et renvoie leurs chemins.
 * Seuls les vrais fichiers image (extension autorisée + contenu vérifié) sont acceptés.
 */
function enregistrerImages(array $fichiers, array $extensionsAutorisees): array
{
    $chemins = [];

    if (!isset($fichiers["name"]) || !is_array($fichiers["name"])) {
        return $chemins;
    }

    foreach ($fichiers["name"] as $i => $nomFichier) {
        if (($fichiers["error"][$i] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
            continue;
        }

        $extension = strtolower(pathinfo($nomFichier, PATHINFO_EXTENSION));
        $temporaire = $fichiers["tmp_name"][$i];

        if (!in_array($extension, $extensionsAutorisees, true) || @getimagesize($temporaire) === false) {
            continue;
        }

        // Nom nettoyé + préfixe unique pour ne jamais écraser une image existante
        $nomPropre = preg_replace('/[^A-Za-z0-9_-]/', '_', pathinfo($nomFichier, PATHINFO_FILENAME));
        $chemin = "assets/images/projets/" . uniqid() . "_" . $nomPropre . "." . $extension;

        if (move_uploaded_file($temporaire, $chemin)) {
            $chemins[] = $chemin;
        }
    }

    return $chemins;
}
// #endregion

// #region PROJET À MODIFIER
$projetAModifier = null;
if (isset($_GET["id"])) {
    $projetAModifier = $gestionnaire->trouverParId($_GET["id"]);
    if ($projetAModifier === null) {
        header("Location: admin.php");
        exit;
    }
}
// #endregion

// #region TRAITEMENT DES FORMULAIRES (POST)
if ($_SERVER["REQUEST_METHOD"] === "POST") {
    $action = $_POST["action"] ?? "";
    $id = $_POST["id"] ?? "";

    // On ne garde que les technologies de la liste autorisée
    $technologiesChoisies = array_values(array_intersect(
            (array) ($_POST["technologies"] ?? []),
            $technologies_disponibles
    ));

    // Template de la page projet : valeur de la liste blanche de Projet, sinon null (page standard)
    $templateChoisi = $_POST["template"] ?? "";
    $templateChoisi = (is_string($templateChoisi) && $templateChoisi !== "") ? $templateChoisi : null;

    switch ($action) {
        // #region PROJETS
        case "ajouter":
            $projet = new Projet(
                    null,
                    trim($_POST["titre"] ?? ""),
                    trim($_POST["description"] ?? ""),
                    $technologiesChoisies,
                    trim($_POST["gitlab"] ?? ""),
                    enregistrerImages($_FILES["images"] ?? [], $extensions_images),
                    date("Y-m-d"),
                    $templateChoisi
            );
            $gestionnaire->ajouter($projet);
            break;

        case "modifier":
            $projet = $gestionnaire->trouverParId($id);
            if ($projet !== null) {
                $projet->setTitre(trim($_POST["titre"] ?? ""));
                $projet->setDescription(trim($_POST["description"] ?? ""));
                $projet->setTechnologies($technologiesChoisies);
                $projet->setGitlab(trim($_POST["gitlab"] ?? ""));
                $projet->setTemplate($templateChoisi);

                // Garde les anciennes images (sauf celles supprimées) et ajoute les nouvelles
                $imagesConservees = array_values(array_diff(
                        $projet->getImages(),
                        (array) ($_POST["images_supprimees"] ?? [])
                ));
                $nouvellesImages = enregistrerImages($_FILES["images"] ?? [], $extensions_images);
                $projet->setImages(array_merge($imagesConservees, $nouvellesImages));

                $gestionnaire->sauvegarder();
            }
            break;

        case "supprimer":
            if ($id !== "") {
                $gestionnaire->supprimer($id);
            }
            break;
        // #endregion

        // #region AVIS
        case "publier_avis":
            if ($id !== "") {
                $gestionnaireAvis->publier($id);
            }
            break;

        case "supprimer_avis":
            if ($id !== "") {
                $gestionnaireAvis->supprimer($id);
            }
            break;
    }
    // #endregion

    header("Location: admin.php");
    exit;
}
// #endregion




// #region AVIS EN ATTENTE ET PUBLIES
// getNonPublies() renvoie directement des objets Avis : plus rien à convertir
$avisEnAttente = $gestionnaireAvis->getNonPublies();
$avisPublies = $gestionnaireAvis->getPublies();
// #endregion

// #region VALEURS DU FORMULAIRE
$modeModification = ($projetAModifier !== null);
$titreFormulaire = $modeModification ? "Modifier le projet" : "Ajouter un projet";
$texteBouton = $modeModification ? "Sauvegarder les modifications" : "Ajouter le projet";
$titre = $projetAModifier?->getTitre() ?? "";
$description = $projetAModifier?->getDescription() ?? "";
$gitlab = $projetAModifier?->getGitlab() ?? "";
$technologiesProjet = $projetAModifier?->getTechnologies() ?? [];
$templateProjet = $projetAModifier?->getTemplate();
// #endregion

// #region CONFIGURATION DE LA PAGE
$titre_page = "Administration";
$page_css = "pages/admin.css";
include 'templates/layout/header.php';
// #endregion
?>

    <!-- #region PAGE ADMIN -->
    <main class="admin">
        <!-- #region BARRE DU HAUT -->
        <div class="top-bar">
            <h1>Espace admin</h1>
            <a class="bouton-deconnexion" href="logout.php">Se déconnecter</a>
        </div>
        <!-- #endregion -->

        <!-- #region FORMULAIRE DE PROJET -->
        <section class="ajout-projet">
            <h2><?php echo htmlspecialchars($titreFormulaire); ?></h2>
            <form class="formulaire-projet" method="POST" enctype="multipart/form-data">
                <!-- Action -->
                <input type="hidden" name="action" value="<?php echo $modeModification ? "modifier" : "ajouter"; ?>">
                <!-- ID uniquement en modification -->
                <?php if ($modeModification): ?>
                    <input type="hidden" name="id" value="<?php echo htmlspecialchars($projetAModifier->getId()); ?>">
                <?php endif; ?>

                <!-- TITRE -->
                <div class="champ">
                    <label for="titre">Titre du projet</label>
                    <input type="text" id="titre" name="titre" placeholder="Ex : Application de réservation" value="<?php echo htmlspecialchars($titre); ?>" required>
                </div>

                <!-- DESCRIPTION -->
                <div class="champ">
                    <label for="description">Description</label>
                    <textarea id="description" name="description" rows="4" placeholder="Décris brièvement ton projet..." required><?php echo htmlspecialchars($description); ?></textarea>
                </div>

                <!-- TECHNOLOGIES -->
                <div class="champ" id="gestion-technologies" data-jeton="<?= htmlspecialchars($_SESSION['jeton_technologies'], ENT_QUOTES, 'UTF-8') ?>">
                    <div class="entete-technologies">
                        <p class="label-technologies">Technologies utilisées</p>
                        <button type="button" class="bouton-technologie" id="ouvrir-ajout-technologie" aria-expanded="false" aria-controls="ajout-technologie">+ Ajouter une technologie</button>
                    </div>
                    <div class="cases-technologies">
                        <?php foreach ($technologies_disponibles as $techno): ?>
                            <div class="technologie-item">
                                <label class="case-technologie">
                                    <input type="checkbox" name="technologies[]" value="<?= htmlspecialchars($techno, ENT_QUOTES, 'UTF-8') ?>" <?= in_array($techno, $technologiesProjet, true) ? 'checked' : '' ?>>
                                    <span><?= htmlspecialchars($techno, ENT_QUOTES, 'UTF-8') ?></span>
                                </label>
                                <button type="button" class="supprimer-technologie" data-nom="<?= htmlspecialchars($techno, ENT_QUOTES, 'UTF-8') ?>" aria-label="Supprimer <?= htmlspecialchars($techno, ENT_QUOTES, 'UTF-8') ?> de la liste disponible">×</button>
                            </div>
                        <?php endforeach; ?>
                    </div>
                    <div id="ajout-technologie" hidden>
                        <label for="nouvelle-technologie">Nouvelle technologie</label>
                        <div class="saisie-technologie">
                            <input type="text" id="nouvelle-technologie" maxlength="60" placeholder="Ex. : Docker">
                            <button type="button" class="bouton-technologie" id="valider-ajout-technologie">Ajouter</button>
                            <button type="button" class="bouton-technologie" id="annuler-ajout-technologie">Annuler</button>
                        </div>
                        <p class="aide-technologies">Les technologies ajoutées seront disponibles pour tous les projets.</p>
                    </div>
                    <p id="message-technologies" role="status" aria-live="polite"></p>
                </div>
                <!-- GITHUB -->
                <div class="champ">
                    <label for="gitlab">Lien GitHub</label>
                    <input type="url" id="gitlab" name="gitlab" placeholder="https://github.com/..." value="<?php echo htmlspecialchars($gitlab); ?>">
                </div>

                <!-- VERSION SIMPLE DE LA PAGE -->
                <div class="champ">
                    <label for="template">Mise en scène de la version simple</label>
                    <select id="template" name="template" class="liste-perso">
                        <?php foreach (Projet::TEMPLATES as $cle => $libelle): ?>
                            <option value="<?php echo htmlspecialchars($cle); ?>"<?php echo $templateProjet === $cle ? " selected" : ""; ?>><?php echo htmlspecialchars($libelle); ?></option>
                        <?php endforeach; ?>
                    </select>
                </div>

                <!-- IMAGES -->
                <div class="champ">
                    <label for="images"><?php echo $modeModification ? "Ajouter des images" : "Images du projet"; ?></label>
                    <label class="zone-fichier">
                        <img src="assets/images/interface/upload.png" alt="Ajouter des images">
                        <span>Ajouter des images</span>
                        <input type="file" id="images" name="images[]" accept="image/*" multiple <?php echo $modeModification ? "" : "required"; ?>>
                    </label>
                    <div id="aperçu-images" class="aperçu-images">
                        <?php if ($modeModification): ?>
                            <?php foreach ($projetAModifier->getImages() as $image): ?>
                                <div class="aperçu-image image-existante">
                                    <img src="<?php echo htmlspecialchars($image); ?>" alt="Image du projet">
                                    <div class="aperçu-image-nom"><?php echo htmlspecialchars(basename($image)); ?></div>
                                    <button type="button" class="supprimer-image" data-image="<?php echo htmlspecialchars($image); ?>" aria-label="Supprimer l'image">×</button>
                                </div>
                            <?php endforeach; ?>
                        <?php endif; ?>
                    </div>
                </div>

                <!-- BOUTON -->
                <button class="bouton-ajouter" type="submit"><?php echo htmlspecialchars($texteBouton); ?></button>
            </form>
        </section>
        <!-- #endregion -->

        <!-- #region LISTE DES PROJETS -->
        <div class="grille-projets">
            <?php foreach ($gestionnaire->getTous() as $projet): ?>
                <?php afficherCarteProjet($projet, true); ?>
            <?php endforeach; ?>
        </div>
        <!-- #endregion -->

        <!-- #region AVIS EN ATTENTE -->
        <section class="avis-admin">
            <h2>Avis reçus</h2>
            <?php if (empty($avisEnAttente)): ?>
                <p class="aucun-avis">Aucun avis en attente.</p>
            <?php else: ?>
                <?php foreach ($avisEnAttente as $avis): ?>
                    <?php afficherCarteAvis($avis, true); ?>
                <?php endforeach; ?>
            <?php endif; ?>
        </section>
        <!-- #endregion -->
        <!-- #region AVIS PUBLIÉS -->
        <section class="petits-avis">
            <h2>Avis</h2>

            <div class="tri-avis">
                <label for="tri-avis">Trier par</label>
                <select id="tri-avis" class="liste-perso">
                    <option value="original">Ordre d'origine</option>
                    <option value="note-desc">Plus d'étoiles</option>
                    <option value="note-asc">Moins d'étoiles</option>
                    <option value="recent">Plus récent</option>
                    <option value="ancien">Plus ancien</option>
                </select>
            </div>

            <div class="liste-petits-avis">
                <?php foreach ($avisPublies as $avis): ?>
                    <?php afficherPetitAvis($avis,true); ?>
                <?php endforeach; ?>
            </div>
        </section>
        <!-- #endregion -->

    </main>
    <!-- #endregion -->
    <!-- #region MODALE ET SCRIPTS -->
<?php afficherConfirmation(); ?>
    <script src="assets/js/pages/administration.js"></script>
    <script src="assets/js/pages/technologies-admin.js"></script>
    <script src="assets/js/composants/carrousel.js"></script>
    <script src="assets/js/composants/favoris-projets.js"></script>
    <script src="assets/js/composants/favoris-avis.js"></script>
    <script src="assets/js/pages/avis-tri.js"></script>
    <script src="assets/js/composants/liste-deroulante.js"></script>
    <!-- #endregion -->
<?php include 'templates/layout/footer.php'; ?>
