<?php
// Serveur requis : php -d extension=mbstring -S 127.0.0.1:8011 -t .
require_once __DIR__ . '/../src/gestionnaires/GestionnaireProjets.php';
function verifierPortfolio(bool $condition, string $message): void
{
    if (!$condition) {
        throw new RuntimeException($message);
    }
    echo "OK : $message\n";
}
function chargerPortfolio(string $chemin): string
{
    $reponse = file_get_contents('http://127.0.0.1:8011/' . $chemin);
    verifierPortfolio($reponse !== false, 'HTTP ' . $chemin);
    verifierPortfolio(preg_match('/(?:Fatal error|Warning|Notice|Deprecated):/', $reponse) !== 1, 'aucune erreur PHP');
    return $reponse;
}
$page = chargerPortfolio('portfolio-web.php');
verifierPortfolio(str_contains($page, '<header') && str_contains($page, '<footer'), 'composants communs présents');
verifierPortfolio(str_contains($page, 'Rôle de l’IA') && str_contains($page, 'Cette étude du portfolio est également réalisée avec l’IA'), 'attribution explicite de cette page');
verifierPortfolio(substr_count($page, 'Capture à ajouter') === 9, 'neuf emplacements honnêtes en attente de captures');
verifierPortfolio(!str_contains($page, '<canvas') && !str_contains($page, 'type="module"'), 'aucun moteur graphique chargé sur la page statique');
verifierPortfolio(!str_contains($page, 'config/secrets.php'), 'aucun chemin de secret exposé dans la page');
$detail = chargerPortfolio('detail-projet.php?id=projet_6ac0cfaaf3a1b');
verifierPortfolio(str_contains($detail, 'portfolio-web.php?id=projet_6ac0cfaaf3a1b'), 'bouton vers la présentation dédiée');
$catalogue = chargerPortfolio('projets.php');
verifierPortfolio(str_contains($catalogue, 'Portfolio Web Personnel') && str_contains($catalogue, 'detail-projet.php?id=projet_6ac0cfaaf3a1b'), 'carte du projet intégrée');
$accueil = chargerPortfolio('index.php');
verifierPortfolio(str_contains($accueil, 'Portfolio Web Personnel'), 'favori conservé après changement du titre');
foreach (['emotion-ai.php?id=projet_6acb63d1d1a7e', 'kharchiche-konsolidated.php?id=projet_6ac0cf7f0abc0'] as $chemin) {
    chargerPortfolio($chemin);
}
preg_match_all('/(?:href|src)="([^"]+)"/', $page, $liens);
foreach (array_unique($liens[1]) as $lien) {
    $lien = html_entity_decode($lien, ENT_QUOTES, 'UTF-8');
    if ($lien === '#') {
        continue;
    }
    if (str_starts_with($lien, '#')) {
        verifierPortfolio(str_contains($page, 'id="' . substr($lien, 1) . '"'), 'ancre ' . $lien);
    } elseif (!preg_match('~^(?:https?:|mailto:)~', $lien)) {
        verifierPortfolio(is_file(__DIR__ . '/../' . explode('?', $lien)[0]), 'ressource locale ' . $lien);
    }
}
$gestionnaire = new GestionnaireProjets(__DIR__ . '/../data/projets.json');
$projet = $gestionnaire->trouverParId('projet_6ac0cfaaf3a1b');
verifierPortfolio(Projet::depuisTableau($projet->versTableau())->getTemplate() === 'portfolio-web', 'template conservé après conversion du modèle admin');
$technologies = json_decode(file_get_contents(__DIR__ . '/../data/technologies.json'), true, 512, JSON_THROW_ON_ERROR);
verifierPortfolio(array_diff($projet->getTechnologies(), $technologies) === [], 'technologies du projet disponibles dans l’admin');
foreach (['inconnu', 'projet_6acb63d1d1a7e', 'projet_6ac0cf7f0abc0'] as $id) {
    $headers = get_headers('http://127.0.0.1:8011/portfolio-web.php?id=' . $id);
    verifierPortfolio(str_contains($headers[0], '404'), 'identifiant étranger refusé');
}
$headers = get_headers('http://127.0.0.1:8011/portfolio-web.php?id[]=invalide');
verifierPortfolio(str_contains($headers[0], '404'), 'identifiant de type tableau refusé');
chargerPortfolio('assets/css/projets/portfolio-web.css');
chargerPortfolio('assets/images/projets/portfolio-web/couverture.svg');
