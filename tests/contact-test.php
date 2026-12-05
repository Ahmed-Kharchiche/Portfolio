<?php
require_once __DIR__ . '/../src/services/contact.php';
function verifierContact(bool $condition, string $message): void {
    if (!$condition) {
        throw new RuntimeException($message);
    }
    echo "OK : $message\n";
}
$champs = ['nom'=>'Visiteur de test', 'email'=>'visiteur@example.com', 'sujet'=>'Question sur le portfolio', 'message'=>"Bonjour Ahmed,\nVoici un message avec des accents : été."];
verifierContact(validerMessageContact($champs) === [], 'message valide accepté');
foreach (['email'=>'invalide', 'nom'=>"Nom\r\nBcc: tiers@example.com", 'sujet'=>str_repeat('a',201), 'message'=>''] as $champ=>$valeur) {
    $invalide=$champs;
    $invalide[$champ]=$valeur;
    verifierContact(validerMessageContact($invalide) !== [], 'champ invalide refusé : '.$champ);
}
$config=['smtp_email'=>'admin@example.com', 'smtp_mot_de_passe'=>'mot-de-passe-fictif', 'email_notification'=>'destinataire@example.com'];
$mail=preparerMailContact($config,$champs);
verifierContact($mail->preSend(), 'construction du message MIME sans envoi réseau');
verifierContact($mail->getToAddresses()[0][0] === 'destinataire@example.com', 'destinataire fixé par la configuration');
verifierContact($mail->From === 'admin@example.com', 'expéditeur SMTP conservé');
verifierContact($mail->getReplyToAddresses()[0][0] === 'visiteur@example.com', 'réponse adressée au visiteur');
verifierContact(str_contains($mail->Body, $champs['message']), 'message présent dans le corps');
verifierContact(str_contains($mail->getSentMIMEMessage(), 'text/plain'), 'message en texte brut');
