<?php

use PHPMailer\PHPMailer\PHPMailer;

require_once __DIR__ . '/../../vendor/autoload.php';

function validerMessageContact(array $champs): array
{
    $erreurs = [];
    foreach (['nom' => 120, 'sujet' => 200, 'message' => 10000] as $champ => $limite) {
        if (preg_match('/^.{1,' . $limite . '}$/us', $champs[$champ]) !== 1) {
            $erreurs[] = 'Le champ ' . $champ . ' est obligatoire et doit contenir au maximum ' . $limite . ' caractères.';
        }
    }
    if (strlen($champs['email']) > 254 || !filter_var($champs['email'], FILTER_VALIDATE_EMAIL)) {
        $erreurs[] = 'Saisissez une adresse e-mail valide.';
    }
    foreach (['nom', 'sujet', 'email'] as $champ) {
        if (preg_match('/[\r\n\x00]/', $champs[$champ])) {
            $erreurs[] = 'Le nom, le sujet et l’adresse e-mail doivent tenir sur une seule ligne.';
            break;
        }
    }
    return $erreurs;
}

function preparerMailContact(array $config, array $champs): PHPMailer
{
    $mail = new PHPMailer(true);
    $mail->isSMTP();
    $mail->Host = 'smtp.ionos.fr';
    $mail->SMTPAuth = true;
    $mail->Username = $config['smtp_email'];
    $mail->Password = $config['smtp_mot_de_passe'];
    $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
    $mail->Port = 587;
    $mail->Timeout = 15;
    $mail->CharSet = 'UTF-8';

    // L’expéditeur reste le compte SMTP ; Répondre utilise l’adresse du visiteur.
    $mail->setFrom($config['smtp_email'], 'Contact portfolio Ahmed');
    $mail->addAddress($config['email_notification']);
    $mail->addReplyTo($champs['email'], $champs['nom']);
    $mail->isHTML(false);
    $mail->Subject = '[Contact portfolio] ' . $champs['sujet'];
    $mail->Body = "Nom : " . $champs['nom'] . "\n"
        . "Email : " . $champs['email'] . "\n"
        . "Sujet : " . $champs['sujet'] . "\n\n"
        . $champs['message'];
    return $mail;
}
