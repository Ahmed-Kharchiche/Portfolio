// #region COMPETENCES

const competences = {
    programmation: {
        titre: "Programmation",
        elements: ["Python", "Java", "C", "PHP", "JavaScript", "SQL", "Bash"],
        description: "Python est mon langage de prédilection, notamment pour l’IA, l’automatisation et l’algorithmique."
    },
    web: {
        titre: "Développement web",
        elements: ["PHP", "JavaScript", "HTML", "CSS", "Symfony", "DOM", "Front-end", "Back-end"],
        description: "Je conçois des interfaces et des fonctionnalités web, dont des systèmes d’authentification et des espaces d’administration."
    },
    ia: {
        titre: "Intelligence artificielle et données",
        elements: ["scikit-learn", "Pandas", "Matplotlib", "Traitement des données", "Classification de textes", "Évaluation de modèles"],
        description: "J’expérimente le machine learning, l’analyse statistique et la comparaison de performances algorithmiques."
    },
    bases: {
        titre: "Bases de données",
        elements: ["MySQL", "PostgreSQL", "SQLite", "Modélisation", "Requêtes SQL"],
        description: "Je travaille sur la conception de bases relationnelles et leur intégration dans des applications."
    },
    architecture: {
        titre: "Conception et architecture logicielle",
        elements: ["UML", "POO", "MVC", "SOLID", "Design Patterns", "Tests unitaires"],
        description: "Je m’intéresse à la structure des applications et à la qualité et maintenabilité du code."
    },
    outils: {
        titre: "Outils et environnements",
        elements: ["Git", "GitLab", "GitHub", "VS Code", "IntelliJ IDEA", "Linux", "JavaFX", "JUnit"],
        description: "J’utilise ces outils pour développer, gérer le code et travailler dans différents environnements."
    },
    design: {
        titre: "Design et expériences interactives",
        elements: ["UX/UI", "Prototypage", "Identité visuelle", "Three.js", "GSAP", "Animation web"],
        description: "J’aime associer la qualité technique d’une application à son esthétique et à sa facilité d’utilisation."
    }
};

const boutonsOnglets = document.querySelectorAll(".onglet");
const titreCompetences = document.querySelector("#titre-competences");
const listeCompetences = document.querySelector("#liste-competences");
const descriptionCompetences = document.querySelector("#description-competences");

function afficherCompetences(categorie) {
    const contenu = competences[categorie];
    if (!contenu) return;

    titreCompetences.textContent = contenu.titre;
    descriptionCompetences.textContent = contenu.description;
    listeCompetences.replaceChildren();

    contenu.elements.forEach(element => {
        const puce = document.createElement("li");
        puce.textContent = element;
        listeCompetences.appendChild(puce);
    });

    boutonsOnglets.forEach(bouton => {
        const actif = bouton.dataset.categorie === categorie;
        bouton.classList.toggle("actif", actif);
        bouton.setAttribute("aria-selected", actif ? "true" : "false");
    });
}

boutonsOnglets.forEach(bouton => {
    bouton.addEventListener("click", () => {
        afficherCompetences(bouton.dataset.categorie);
    });
});

afficherCompetences("programmation");

// #endregion


// #region SOMMAIRE

const liensSommaire = document.querySelectorAll(".sommaire a[href^='#']");

const ancresSommaire = [...liensSommaire]
    .map(lien => ({
        lien,
        cible: document.querySelector(lien.getAttribute("href"))
    }))
    .filter(item => item.cible);

// Distance entre le haut de l'écran et le titre.
const decalage = 200;

// Navigation vers les titres.
ancresSommaire.forEach(({ lien, cible }) => {

    if (lien.getAttribute("href") === "#presentation") return;

    cible.style.scrollMarginTop = decalage + "px";

    lien.addEventListener("click", event => {
        event.preventDefault();

        cible.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

        lien.blur();
    });
});

// Sélection automatique pendant le défilement.
function actualiserSommaire() {
    if (!ancresSommaire.length) return;

    const margeGlobale = parseFloat(
        getComputedStyle(document.documentElement).scrollPaddingTop
    ) || 0;

    const seuil = decalage + margeGlobale + 5;

    let active = ancresSommaire[0];

    for (const ancre of ancresSommaire) {
        if (ancre.cible.getBoundingClientRect().top <= seuil) {
            active = ancre;
        } else {
            break;
        }
    }

    const basPage = window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 2;

    if (basPage) {
        active = ancresSommaire[ancresSommaire.length - 1];
    }

    liensSommaire.forEach(lien => {
        const actif = lien === active.lien;

        lien.classList.toggle("actif", actif);

        if (actif) {
            lien.setAttribute("aria-current", "location");
        } else {
            lien.removeAttribute("aria-current");
        }
    });
}

window.addEventListener("scroll", actualiserSommaire, { passive: true });
window.addEventListener("resize", actualiserSommaire);

actualiserSommaire();

// #endregion
