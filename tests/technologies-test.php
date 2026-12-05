<?php
require_once __DIR__ . '/../src/modeles/Projet.php';
require_once __DIR__ . '/../src/gestionnaires/GestionnaireTechnologies.php';
function verifier(bool $condition, string $message): void {
    if (!$condition) {
        throw new RuntimeException($message);
    }
    echo "OK : $message\n";
}
$fichier = tempnam(sys_get_temp_dir(), 'technologies-');
file_put_contents($fichier, '["Python"]');
try {
    $gestionnaire = new GestionnaireTechnologies($fichier);
    $gestionnaire->ajouter(' Docker ');
    verifier($gestionnaire->getToutes() === ['Python', 'Docker'], 'ajout et nettoyage du nom');
    foreach (['docker', '', '<script>'] as $nom) {
        $refuse = false;
        try {
            $gestionnaire->ajouter($nom);
        } catch (InvalidArgumentException $exception) {
            $refuse = true;
        }
        verifier($refuse, 'doublon ou nom invalide refusé');
    }
    $projet = new Projet('test', 'Projet de test', '', ['Python']);
    $refuse = false;
    try {
        $gestionnaire->supprimer('Python', [$projet]);
    } catch (InvalidArgumentException $exception) {
        $refuse = str_contains($exception->getMessage(), 'Projet de test');
    }
    verifier($refuse, 'suppression utilisée bloquée avec nom du projet');
    verifier(in_array('Python', $gestionnaire->getToutes(), true), 'technologie utilisée conservée');
    verifier($projet->getTechnologies() === ['Python'], 'projet inchangé');
    $gestionnaire->supprimer('Docker', [$projet]);
    verifier((new GestionnaireTechnologies($fichier))->getToutes() === ['Python'], 'suppression inutilisée enregistrée');
    $catalogue = new GestionnaireTechnologies(__DIR__ . '/../data/technologies.json');
    $projets = json_decode(file_get_contents(__DIR__ . '/../data/projets.json'), true, 512, JSON_THROW_ON_ERROR);
    foreach ($projets as $donnees) {
        verifier(array_diff($donnees['technologies'], $catalogue->getToutes()) === [], 'technologies conservées : '.$donnees['titre']);
    }
} finally {
    unlink($fichier);
}
