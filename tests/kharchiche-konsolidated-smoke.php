<?php
$base = 'http://127.0.0.1:8000/';
function check(bool $condition, string $label): void { if (!$condition) { throw new RuntimeException($label); } echo "OK $label\n"; }
function get(string $url): string { $content = file_get_contents($url); check($content !== false, "HTTP $url"); check(!preg_match('/(?:Fatal error|Warning|Notice):/', $content), 'aucune erreur PHP'); return $content; }
$page = get($base.'kharchiche-konsolidated.php');
check(substr_count($page, 'download=') === 4, 'quatre téléchargements');
check(str_contains($page, '<header') && str_contains($page, '<footer'), 'header et footer');
check(substr_count($page, 'Capture à venir') === 11, 'onze emplacements de captures');
$detail = get($base.'detail-projet.php?id=projet_6ac0cf7f0abc0');
check(str_contains($detail, 'kharchiche-konsolidated.php?id=projet_6ac0cf7f0abc0'), 'accès à la présentation dédiée');
$emotion = get($base.'detail-projet.php?id=projet_6acb63d1d1a7e');
check(str_contains($emotion, 'emotion-ai.php?id=projet_6acb63d1d1a7e'), 'accès Emotion AI conservé');
get($base.'emotion-ai.php?id=projet_6acb63d1d1a7e');
get($base.'projets.php'); get($base.'index.php');
foreach ((require __DIR__.'/../data/kharchiche-konsolidated/downloads.php') as $d) {
    $url=$base.'assets/downloads/kharchiche-konsolidated/'.rawurlencode($d['file']);
    $headers=get_headers($url,true);
    check(str_contains($headers[0], '200'), 'distribution accessible : '.$d['file']);
    check((int)$headers['Content-Length'] === filesize(__DIR__.'/../assets/downloads/kharchiche-konsolidated/'.$d['file']), 'taille HTTP exacte');
}
preg_match_all('/(?:href|src)="([^"]+)"/', $page, $matches);
foreach (array_unique($matches[1]) as $link) {
    $link=html_entity_decode($link,ENT_QUOTES,'UTF-8');
    if (str_starts_with($link,'#')) { check(str_contains($page,'id="'.substr($link,1).'"'), 'ancre '.$link); }
    elseif (!preg_match('~^(https?:|mailto:)~',$link)) { check(is_file(__DIR__.'/../'.explode('?',$link)[0]), 'ressource locale '.$link); }
}
$context=stream_context_create(['http'=>['ignore_errors'=>true]]);
file_get_contents($base.'kharchiche-konsolidated.php?id=projet_6acb63d1d1a7e',false,$context);
$status = get_headers($base.'kharchiche-konsolidated.php?id=projet_6acb63d1d1a7e');
check(str_contains($status[0],'404'), 'rejet d’un autre projet');
require_once __DIR__.'/../src/gestionnaires/GestionnaireProjets.php';
$manager=new GestionnaireProjets(__DIR__.'/../data/projets.json');
$p=$manager->trouverParId('projet_6ac0cf7f0abc0');
check(Projet::depuisTableau($p->versTableau())->getTemplate()==='kharchiche-konsolidated','conservation du template dans le modèle admin');
