// Gestion de la liste commune, sans soumettre le formulaire du projet.
const zoneTechnologies = document.getElementById("gestion-technologies");
const listeTechnologies = zoneTechnologies.querySelector(".cases-technologies");
const panneauAjout = document.getElementById("ajout-technologie");
const boutonOuvrirAjout = document.getElementById("ouvrir-ajout-technologie");
const champTechnologie = document.getElementById("nouvelle-technologie");
const boutonAjouterTechnologie = document.getElementById("valider-ajout-technologie");
const messageTechnologies = document.getElementById("message-technologies");
let requeteTechnologieEnCours = false;

function fermerAjoutTechnologie() {
    panneauAjout.hidden = true;
    boutonOuvrirAjout.setAttribute("aria-expanded", "false");
    champTechnologie.value = "";
    boutonOuvrirAjout.focus();
}

boutonOuvrirAjout.addEventListener("click", function () {
    panneauAjout.hidden = false;
    boutonOuvrirAjout.setAttribute("aria-expanded", "true");
    champTechnologie.focus();
});
document.getElementById("annuler-ajout-technologie").addEventListener("click", fermerAjoutTechnologie);

function afficherTechnologies(technologies) {
    const selection = [];
    listeTechnologies.querySelectorAll("input:checked").forEach(function (caseSelectionnee) {
        selection.push(caseSelectionnee.value);
    });
    listeTechnologies.replaceChildren();

    technologies.forEach(function (nom) {
        const item = document.createElement("div");
        item.className = "technologie-item";
        const label = document.createElement("label");
        label.className = "case-technologie";
        const caseACocher = document.createElement("input");
        caseACocher.type = "checkbox";
        caseACocher.name = "technologies[]";
        caseACocher.value = nom;
        caseACocher.checked = selection.includes(nom);
        const texte = document.createElement("span");
        texte.textContent = nom;
        label.append(caseACocher, texte);

        const supprimer = document.createElement("button");
        supprimer.type = "button";
        supprimer.className = "supprimer-technologie";
        supprimer.dataset.nom = nom;
        supprimer.textContent = "×";
        supprimer.setAttribute("aria-label", "Supprimer " + nom + " de la liste disponible");
        item.append(label, supprimer);
        listeTechnologies.appendChild(item);
    });
}

async function enregistrerTechnologie(action, nom) {
    if (requeteTechnologieEnCours) {
        return false;
    }
    requeteTechnologieEnCours = true;
    boutonAjouterTechnologie.disabled = true;
    messageTechnologies.textContent = "Enregistrement en cours…";
    messageTechnologies.classList.remove("message-erreur");

    const donnees = new FormData();
    donnees.append("action", action);
    donnees.append("nom", nom);
    donnees.append("jeton", zoneTechnologies.dataset.jeton);

    try {
        const reponse = await fetch("admin.php", { method: "POST", body: donnees });
        // Une session expirée peut rediriger vers le formulaire de connexion.
        if (reponse.redirected) {
            throw new Error("Votre session a expiré. Reconnectez-vous avant de réessayer.");
        }
        const resultat = await reponse.json();
        if (!reponse.ok || !resultat.succes) {
            throw new Error(resultat.message || "Impossible d’enregistrer la technologie.");
        }
        afficherTechnologies(resultat.technologies);
        messageTechnologies.textContent = resultat.message;
        return true;
    } catch (erreur) {
        messageTechnologies.textContent = erreur.message;
        messageTechnologies.classList.add("message-erreur");
        return false;
    } finally {
        requeteTechnologieEnCours = false;
        boutonAjouterTechnologie.disabled = false;
    }
}

async function ajouterTechnologie() {
    const nom = champTechnologie.value.trim();
    if (nom === "") {
        messageTechnologies.textContent = "Saisissez le nom de la technologie.";
        champTechnologie.focus();
        return;
    }
    const succes = await enregistrerTechnologie("ajouter_technologie", nom);
    if (succes) {
        fermerAjoutTechnologie();
    }
}

boutonAjouterTechnologie.addEventListener("click", ajouterTechnologie);
champTechnologie.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
        event.preventDefault();
        ajouterTechnologie();
    }
});

listeTechnologies.addEventListener("click", function (event) {
    const bouton = event.target.closest(".supprimer-technologie");
    if (!bouton || requeteTechnologieEnCours) {
        return;
    }
    const nom = bouton.dataset.nom;
    ouvrirConfirmation(
        "supprimer_technologie",
        nom,
        "Supprimer la technologie « " + nom + " » ?",
        "Elle sera retirée de la liste disponible. Si un projet l’utilise, la suppression sera bloquée. Aucun code ni aucune dépendance ne sera modifié.",
        true
    );
});

// Les autres actions de la modale conservent leur fonctionnement habituel.
document.getElementById("confirmation-form").addEventListener("submit", async function (event) {
    const action = document.getElementById("confirmation-action").value;
    if (action !== "supprimer_technologie") {
        return;
    }
    event.preventDefault();
    const nom = document.getElementById("confirmation-id").value;
    fermerConfirmation();
    await enregistrerTechnologie(action, nom);
    boutonOuvrirAjout.focus();
});
