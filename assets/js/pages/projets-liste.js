// Positions des cartes et interactions du carousel d'accueil.
const cartes = document.querySelectorAll(".carte-3d");
const conteneur = document.getElementById("carousel-conteneur");

if (cartes.length > 0 && conteneur) {
    const nombreCartes = cartes.length;
    const espacementX = cartes[0].getBoundingClientRect().width - 90;
    const profondeurZ = 150;
    const angleInclinaison = 35;
    const petitEcran = window.matchMedia("(max-width: 700px)");
    let indexActif = 0;

    function actualiserPositions(focus = false) {
        cartes.forEach((carte, index) => {
            let decalage = index - indexActif;

            if (decalage > nombreCartes / 2) decalage -= nombreCartes;
            if (decalage < -nombreCartes / 2) decalage += nombreCartes;

            const distance = Math.abs(decalage);
            const echelle = focus && index === indexActif ? 1.07 : 1;

            if (petitEcran.matches) {
                carte.style.transform = `translateX(0) translateZ(0) rotateY(0) scale(${echelle})`;
                carte.style.opacity = index === indexActif ? 1 : 0;
                carte.style.pointerEvents = index === indexActif ? "auto" : "none";
            } else {
                carte.style.transform = `translateX(${decalage * espacementX}px) translateZ(${-distance * profondeurZ}px) rotateY(${-decalage * angleInclinaison}deg) scale(${echelle})`;
                carte.style.opacity = distance <= 2 ? 1 - distance * 0.35 : 0;
                carte.style.pointerEvents = distance <= 2 ? "auto" : "none";
            }

            carte.style.zIndex = nombreCartes - distance;
        });
    }

    function tourner(direction) {
        indexActif = (indexActif + direction + nombreCartes) % nombreCartes;
        actualiserPositions(true);
        window.setTimeout(() => actualiserPositions(), 600);
    }

    cartes.forEach((carte, index) => {
        carte.addEventListener("click", () => {
            if (index === indexActif) {
                window.location.href = carte.dataset.lien;
            } else {
                indexActif = index;
                actualiserPositions(true);
                window.setTimeout(() => actualiserPositions(), 600);
            }
        });
    });

    let progressionSwipe = 0;
    conteneur.addEventListener("wheel", evenement => {
        evenement.preventDefault();
        progressionSwipe += evenement.deltaX * 0.2;

        if (progressionSwipe > 260) {
            tourner(1);
            progressionSwipe = 0;
        } else if (progressionSwipe < -260) {
            tourner(-1);
            progressionSwipe = 0;
        }
    }, { passive: false });

    petitEcran.addEventListener("change", () => actualiserPositions());
    actualiserPositions();
}
