<?php
// Noms fixes : aucun chemin de téléchargement ne provient de la requête HTTP.
return [
    ['name'=>'Windows', 'icon'=>'⊞', 'detail'=>'Windows 10 / 11', 'arch'=>'x64 · 64 bits', 'format'=>'Programme d’installation .exe', 'file'=>'Kharchiche-Konsolidated-Setup.exe', 'button'=>'Télécharger pour Windows'],
    ['name'=>'macOS — Apple Silicon', 'icon'=>'◈', 'detail'=>'Puces Apple M1, M2, M3, M4 ou plus récentes', 'arch'=>'ARM64', 'format'=>'Image disque .dmg', 'file'=>'Kharchiche-Konsolidated-1.0.0-arm64.dmg', 'button'=>'Télécharger pour Apple Silicon'],
    ['name'=>'macOS — Intel', 'icon'=>'◈', 'detail'=>'Mac avec processeur Intel', 'arch'=>'x64', 'format'=>'Image disque .dmg', 'file'=>'Kharchiche-Konsolidated-1.0.0-x64.dmg', 'button'=>'Télécharger pour Mac Intel'],
    ['name'=>'Linux', 'icon'=>'⌘', 'detail'=>'Ubuntu, Debian et distributions compatibles', 'arch'=>'x64', 'format'=>'Paquet .deb', 'file'=>'kharchiche-konsolidated-1.0.0-x64.deb', 'button'=>'Télécharger pour Linux'],
];
