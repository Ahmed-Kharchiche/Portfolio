<?php

class GestionnaireTechnologies
{
    private string $cheminFichier;

    public function __construct(string $cheminFichier)
    {
        $this->cheminFichier = $cheminFichier;
    }

    public function getToutes(): array
    {
        $contenu = file_get_contents($this->cheminFichier);
        if ($contenu === false) {
            throw new RuntimeException('Impossible de lire les technologies.');
        }
        return json_decode($contenu, true, 512, JSON_THROW_ON_ERROR);
    }

    public function ajouter(string $nom): void
    {
        $nom = trim($nom);
        if (preg_match('/^[^\x00-\x1F\x7F<>]{1,60}$/u', $nom) !== 1) {
            throw new InvalidArgumentException('Saisissez un nom de 1 à 60 caractères, sans balises ni caractères de contrôle.');
        }
        $technologies = $this->getToutes();
        foreach ($technologies as $technologie) {
            if (preg_match('/^' . preg_quote($nom, '/') . '$/iu', $technologie) === 1) {
                throw new InvalidArgumentException('Cette technologie existe déjà.');
            }
        }
        $technologies[] = $nom;
        $this->sauvegarder($technologies);
    }

    public function supprimer(string $nom, array $projets): void
    {
        $technologies = $this->getToutes();
        if (!in_array($nom, $technologies, true)) {
            throw new InvalidArgumentException('Technologie introuvable.');
        }
        $utilisateurs = [];
        foreach ($projets as $projet) {
            if (in_array($nom, $projet->getTechnologies(), true)) {
                $utilisateurs[] = $projet->getTitre();
            }
        }
        if ($utilisateurs !== []) {
            throw new InvalidArgumentException('Suppression impossible. Technologie utilisée par : ' . implode(', ', $utilisateurs) . '. Retirez-la d’abord de ces projets.');
        }
        $technologies = array_values(array_diff($technologies, [$nom]));
        $this->sauvegarder($technologies);
    }

    private function sauvegarder(array $technologies): void
    {
        $json = json_encode($technologies, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
        if (file_put_contents($this->cheminFichier, $json, LOCK_EX) === false) {
            throw new RuntimeException('Impossible d’enregistrer les technologies.');
        }
    }
}
