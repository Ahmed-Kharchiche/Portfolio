<?php
session_start();
require_once __DIR__ . '/src/services/contact.php';

if (!isset($_SESSION['jeton_contact'])) {
    $_SESSION['jeton_contact'] = bin2hex(random_bytes(32));
}
$champs = ['nom' => '', 'email' => '', 'sujet' => '', 'message' => ''];
$erreurs = [];
$messageEnvoye = $_SESSION['contact_envoye'] ?? false;
unset($_SESSION['contact_envoye']);

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    foreach ($champs as $nom => $valeur) {
        $champs[$nom] = is_string($_POST[$nom] ?? null) ? trim($_POST[$nom]) : '';
    }
    $jeton = $_POST['jeton_contact'] ?? '';
    if (!is_string($jeton) || !hash_equals($_SESSION['jeton_contact'], $jeton)) {
        $erreurs[] = 'Le formulaire a expiré. Veuillez réessayer.';
    }
    $erreurs = array_merge($erreurs, validerMessageContact($champs));
    if (($_POST['site_web'] ?? '') !== '') {
        $erreurs[] = 'Le message n’a pas pu être envoyé.';
    }
    if (time() - ($_SESSION['dernier_essai_contact'] ?? 0) < 60) {
        $erreurs[] = 'Veuillez patienter une minute avant un nouvel envoi.';
    }
    if ($erreurs === []) {
        $_SESSION['dernier_essai_contact'] = time();
        try {
            $config = require __DIR__ . '/config/secrets.php';
            $mail = preparerMailContact($config, $champs);
            $mail->send();
            $_SESSION['contact_envoye'] = true;
            $_SESSION['jeton_contact'] = bin2hex(random_bytes(32));
            header('Location: contact.php#formulaire-contact', true, 303);
            exit;
        } catch (Throwable $exception) {
            error_log('Erreur envoi formulaire contact : ' . $exception->getMessage());
            $erreurs[] = 'L’envoi est indisponible pour le moment. Votre message est conservé ci-dessous ; veuillez réessayer plus tard.';
        }
    }
}
$e = static fn(string $valeur): string => htmlspecialchars($valeur, ENT_QUOTES, 'UTF-8');

// #region CONFIGURATION DE LA PAGE
$titre_page = "Contact";
$page_css = "pages/contact.css";

include 'templates/layout/header.php';
// #endregion
?>

    <!-- #region PAGE CONTACT -->
    <main class="contact">

        <!-- #region INTRODUCTION -->
        <section class="contact-intro">
            <h1>ME CONTACTER</h1>
            <div class="ligne-titre"></div>

            <p>
                Une question, une proposition de stage ou simplement envie
                d'échanger ? N'hésitez pas à me contacter.
            </p>
        </section>
        <!-- #endregion -->

        <!-- #region COORDONNÉES ET FORMULAIRE -->
        <section class="contact-contenu">

            <!-- #region COORDONNÉES -->
            <div class="contact-infos">

                <div class="contact-bloc">
                    <h2>Email</h2>
                    <a href="mailto:kharchiche.ahmed@gmail.com">
                        kharchiche.ahmed@gmail.com
                    </a>
                </div>

                <div class="contact-bloc">
                    <h2>GitHub</h2>
                    <a href="https://github.com/Ahmed-Kharchiche" target="_blank">
                        github.com/Ahmed-Kharchiche
                    </a>
                </div>

                <div class="contact-bloc">
                    <h2>LinkedIn</h2>
                    <a href="https://www.linkedin.com/in/ahmed-kharchiche/" target="_blank">
                        Mon profil LinkedIn
                    </a>
                </div>

                <div class="contact-bloc">
                    <h2>Localisation</h2>
                    <p>Romans-sur-Isère / Valence</p>
                </div>

            </div>
            <!-- #endregion -->

            <!-- #region FORMULAIRE -->
            <div class="formulaire-contact" id="formulaire-contact">

                <h2>Envoyer un message</h2>

                <?php if ($messageEnvoye): ?>
                    <p class="contact-succes" role="status">Votre message a bien été envoyé. Merci de m’avoir contacté !</p>
                <?php endif; ?>
                <?php if ($erreurs !== []): ?>
                    <div class="contact-erreurs" role="alert">
                        <?php foreach ($erreurs as $erreur): ?>
                            <p><?= $e($erreur) ?></p>
                        <?php endforeach; ?>
                    </div>
                <?php endif; ?>
                <form action="contact.php#formulaire-contact" method="post">
                    <input type="hidden" name="jeton_contact" value="<?= $e($_SESSION['jeton_contact']) ?>">
                    <div class="contact-antispam" aria-hidden="true">
                        <label for="site_web">Laissez ce champ vide</label>
                        <input type="text" id="site_web" name="site_web" tabindex="-1" autocomplete="off">
                    </div>

                    <div class="champ">
                        <label for="nom">Nom</label>
                        <input
                            type="text"
                            id="nom"
                            name="nom" value="<?= $e($champs['nom']) ?>"
                            placeholder="Votre nom"
                            required
                        >
                    </div>

                    <div class="champ">
                        <label for="email">Email</label>
                        <input
                            type="email"
                            id="email"
                            name="email" value="<?= $e($champs['email']) ?>"
                            placeholder="votre@email.com"
                            required
                        >
                    </div>

                    <div class="champ">
                        <label for="sujet">Sujet</label>
                        <input
                            type="text"
                            id="sujet"
                            name="sujet" value="<?= $e($champs['sujet']) ?>"
                            placeholder="Sujet du message"
                            required
                        >
                    </div>

                    <div class="champ">
                        <label for="message">Message</label>
                        <textarea
                            id="message"
                            name="message"
                            rows="6"
                            placeholder="Votre message..."
                            required
                        ><?= $e($champs['message']) ?></textarea>
                    </div>

                    <p class="mention-confidentialite">Votre nom, votre adresse e-mail et votre message sont transmis à Ahmed Kharchiche pour traiter votre demande. Tous les champs sont obligatoires. Pour en savoir plus sur leur conservation et vos droits, consultez la <a href="confidentialite.php#contact">politique de confidentialité</a>.</p>
                    <button type="submit">Envoyer le message</button>

                </form>

            </div>
            <!-- #endregion -->

        </section>
        <!-- #endregion -->

    </main>

<?php include 'templates/layout/footer.php'; ?>
    <!-- #endregion -->