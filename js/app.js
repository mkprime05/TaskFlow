import { state, STATUS, setTasks, resetFilters } from "./state.js";
import { loadTasks, saveTasks } from "./storage.js";
import {
  validateTask,
  createTask,
  updateTask,
  filterTasks,
  sortTasks,
  getStats,
} from "./tasks.js";
import { renderTaskList, renderStats, openModal, closeModal } from "./ui.js";
import { debounce } from "./utils.js";

const listeTachesEl = document.getElementById("listeTaches");
const formulaireTache = document.getElementById("formulaireTache");
const modaleTache = document.getElementById("modification");
const modaleSuppression = document.getElementById("fenetreSuppression");
const boutonEnregistrer = document.getElementById("enregistrerTache");
const boutonNouvelleTache = document.getElementById("nouvelleTache");
const boutonFermerModale = document.getElementById("fermerCroixModal");
const boutonAnnulerModale = document.getElementById("annulerModification");
const boutonConfirmerSuppression = document.getElementById(
  "confirmerSuppression",
);
const boutonAnnulerSuppression = document.getElementById("annulerSuppression");
const boutonExporterTaches = document.getElementById("exporterTaches");
const boutonImporterTaches = document.getElementById("boutonImporterTaches");
const champImporterTaches = document.getElementById("importerTaches");

const champRecherche = document.getElementById("rechercherTache");
const filtrePriorite = document.getElementById("filtrePriorite");
const filtreCategorie = document.getElementById("filtreCategorie");
const triTaches = document.getElementById("trierTaches");

const champTitre = document.getElementById("titreTache");
const champDescription = document.getElementById("descriptionTache");
const champPriorite = document.getElementById("prioriteTache");
const champCategorie = document.getElementById("categorieTache");
const champStatut = document.getElementById("statutTache");
const champEcheance = document.getElementById("echeanceTache");
const aideStatut = document.getElementById("aideStatut");
const titreModale = document.getElementById("titreFormulaire");

export function render() {
  const tachesFiltrees = filterTasks(state.tasks, state.filters);
  const tachesTriees = sortTasks(tachesFiltrees, state.sortBy);
  const statistiques = getStats(state.tasks);

  renderStats(statistiques);
  renderTaskList(listeTachesEl, tachesTriees, state.filters.query);
}

function ouvrirCreation(boutonOrigine) {
  state.editingTaskId = null;
  formulaireTache.reset();
  if (titreModale) titreModale.textContent = "Nouvelle tâche";
  if (boutonEnregistrer) boutonEnregistrer.textContent = "Créer la tâche";
  if (champStatut) {
    champStatut.value = STATUS.TODO;
    champStatut.disabled = true;
  }
  if (aideStatut) {
    aideStatut.style.display = "block";
  }
  openModal(modaleTache, boutonOrigine);
}

function ouvrirModification(idTache, boutonOrigine) {
  const tache = state.tasks.find((item) => item.id === idTache);
  if (!tache) return;
  state.editingTaskId = tache.id;
  if (titreModale) titreModale.textContent = "Modifier la tâche";
  if (champTitre) champTitre.value = tache.title;
  if (champDescription) champDescription.value = tache.description || "";
  if (champPriorite) champPriorite.value = tache.priority || "Moyenne";
  if (champCategorie) champCategorie.value = tache.category || "Travail";
  if (champEcheance) champEcheance.value = tache.dueDate || "";
  if (boutonEnregistrer)
    boutonEnregistrer.textContent = "Enregistrer les modifications";
  if (champStatut) {
    champStatut.value = tache.status;
    champStatut.disabled = false;
  }
  if (aideStatut) {
    aideStatut.style.display = "none";
  }
  openModal(modaleTache, boutonOrigine);
}

function demanderSuppression(idTache, boutonOrigine) {
  const tache = state.tasks.find((item) => item.id === idTache);
  if (!tache) return;
  state.deletingTaskId = tache.id;
  openModal(modaleSuppression, boutonOrigine);
}

function basculerStatut(idTache) {
  const tachesMisesAJour = state.tasks.map((tache) => {
    if (tache.id !== idTache) return tache;
    const prochainStatut =
      tache.status === STATUS.DONE ? STATUS.TODO : STATUS.DONE;
    return updateTask(tache, { status: prochainStatut });
  });
  setTasks(tachesMisesAJour);
  saveTasks(state.tasks);
  render();
}

function reinitialiserFiltres() {
  resetFilters();
  if (champRecherche) champRecherche.value = "";
  if (filtrePriorite) filtrePriorite.value = "ALL";
  if (filtreCategorie) filtreCategorie.value = "ALL";
  const boutonsFiltres = document.querySelectorAll(
    ".filtres-statut__bouton",
  );
  boutonsFiltres.forEach((bouton) => {
    bouton.classList.remove("filtres-statut__bouton--actif");
    if (bouton.getAttribute("data-statut") === "ALL") {
      bouton.classList.add("filtres-statut__bouton--actif");
    }
  });
  mettreAJourRechercheDansURL();
  render();
}

if (formulaireTache) {
  formulaireTache.addEventListener("submit", (event) => {
    event.preventDefault();
    const donnees = {
      title: champTitre ? champTitre.value : "",
      description: champDescription ? champDescription.value : "",
      priority: champPriorite ? champPriorite.value : "Moyenne",
      category: champCategorie ? champCategorie.value : "Travail",
      dueDate: champEcheance ? champEcheance.value : "",
      status: champStatut ? champStatut.value : STATUS.TODO,
    };

    const erreurs = validateTask(donnees);
    if (Object.keys(erreurs).length > 0) {
      if (champTitre) {
        champTitre.setCustomValidity(erreurs.title || "");
        champTitre.reportValidity();
        champTitre.focus();
      }
      return;
    }
    if (champTitre) champTitre.setCustomValidity("");
    const idTacheModifiee = state.editingTaskId;
    if (state.editingTaskId) {
      const tachesMisesAJour = state.tasks.map((tache) =>
        tache.id === state.editingTaskId
          ? updateTask(tache, {
              title: donnees.title,
              description: donnees.description,
              priority: donnees.priority,
              category: donnees.category,
              dueDate: donnees.dueDate,
              status: donnees.status,
            })
          : tache,
      );
      setTasks(tachesMisesAJour);
    } else {
      const nouvelleTache = createTask(donnees);
      setTasks([...state.tasks, nouvelleTache]);
    }
    saveTasks(state.tasks);
    state.editingTaskId = null;
    closeModal(modaleTache);
    render();
    if (idTacheModifiee) {
      const boutonModifier = [
        ...document.querySelectorAll('[data-action="edit"]'),
      ].find((bouton) => bouton.dataset.id === idTacheModifiee);
      (boutonModifier || boutonNouvelleTache)?.focus();
    }
  });
}

if (listeTachesEl) {
  listeTachesEl.addEventListener("click", (event) => {
    const cibleAction = event.target.closest("[data-action]");
    if (!cibleAction) return;
    const action = cibleAction.dataset.action;
    const id = cibleAction.dataset.id;
    if (action === "toggle" && id) {
      basculerStatut(id);
    } else if (action === "edit" && id) {
      ouvrirModification(id, cibleAction);
    } else if (action === "delete" && id) {
      demanderSuppression(id, cibleAction);
    } else if (action === "reset-filters") {
      reinitialiserFiltres();
    }
  });
}

document.addEventListener("click", (event) => {
  const boutonFiltre = event.target.closest(".filtres-statut__bouton");
  if (!boutonFiltre) return;
  const valeurStatut = boutonFiltre.getAttribute("data-statut");
  if (!valeurStatut) return;
  document
    .querySelectorAll(".filtres-statut__bouton")
    .forEach((btn) =>
      btn.classList.remove("filtres-statut__bouton--actif"),
    );
  boutonFiltre.classList.add("filtres-statut__bouton--actif");
  state.filters.status = valeurStatut;
  mettreAJourRechercheDansURL();
  render();
});

if (champRecherche) {
  champRecherche.addEventListener(
    "input",
    debounce((event) => {
      state.filters.query = event.target.value;
      mettreAJourRechercheDansURL();
      render();
    }, 300),
  );
}

if (filtrePriorite) {
  filtrePriorite.addEventListener("change", (event) => {
    state.filters.priority = event.target.value;
    mettreAJourRechercheDansURL();
    render();
  });
}

if (filtreCategorie) {
  filtreCategorie.addEventListener("change", (event) => {
    state.filters.category = event.target.value;
    mettreAJourRechercheDansURL();
    render();
  });
}

if (triTaches) {
  triTaches.addEventListener("change", (event) => {
    state.sortBy = event.target.value;
    mettreAJourRechercheDansURL();
    render();
  });
}

if (boutonNouvelleTache) {
  boutonNouvelleTache.addEventListener("click", () =>
    ouvrirCreation(boutonNouvelleTache),
  );
}
if (boutonFermerModale) {
  boutonFermerModale.addEventListener("click", () => closeModal(modaleTache));
}
if (boutonAnnulerModale) {
  boutonAnnulerModale.addEventListener("click", () => closeModal(modaleTache));
}
if (boutonAnnulerSuppression) {
  boutonAnnulerSuppression.addEventListener("click", () =>
    closeModal(modaleSuppression),
  );
}
if (boutonConfirmerSuppression) {
  boutonConfirmerSuppression.addEventListener("click", () => {
    if (!state.deletingTaskId) return;
    const tachesRestantes = state.tasks.filter(
      (tache) => tache.id !== state.deletingTaskId,
    );
    state.deletingTaskId = null;
    setTasks(tachesRestantes);
    saveTasks(state.tasks);
    closeModal(modaleSuppression);
    render();
  });
}

if (boutonExporterTaches) {
  boutonExporterTaches.addEventListener("click", exporterTaches);
}

if (boutonImporterTaches && champImporterTaches) {
  boutonImporterTaches.addEventListener("click", () => {
    champImporterTaches.click();
  });
}

if (champImporterTaches) {
  champImporterTaches.addEventListener("change", importerTachesDepuisJson);
}

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    if (
      modaleTache &&
      modaleTache.classList.contains("fenetre-modal--ouverte")
    ) {
      closeModal(modaleTache);
    }
    if (
      modaleSuppression &&
      modaleSuppression.classList.contains("fenetre-modal--ouverte")
    ) {
      closeModal(modaleSuppression);
    }
  }
});

function exporterTaches() {
  const donnees = {
    version: 2,
    tasks: state.tasks,
  };
  const contenuJson = JSON.stringify(donnees, null, 2);
  const blob = new Blob([contenuJson], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const lien = document.createElement("a");
  lien.href = url;
  lien.download = "taskflow-taches.json";
  lien.click();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

function importerTachesDepuisJson(event) {
  const fichier = event.target.files[0];
  if (!fichier) return;
  const lecteur = new FileReader();
  lecteur.onload = () => {
    try {
      const contenu = JSON.parse(lecteur.result);
      if (!Array.isArray(contenu.tasks)) {
        throw new Error("Le fichier ne contient pas de tableau de tasks");
      }
      const erreurs = contenu.tasks
        .map((tache) => validateTask(tache))
        .filter((erreur) => Object.keys(erreur).length > 0);
      if (erreurs.length > 0) {
        throw new Error("Une ou plusieurs tâches sont invalides");
      }
      setTasks(contenu.tasks);
      saveTasks(state.tasks);
      render();
      event.target.value = "";
    } catch {
      event.target.value = "";
      alert("Le fichier sélectionné n'est pas un JSON TaskFlow valide");
    }
  };
  lecteur.readAsText(fichier);
}

function chargerRechercheDepuisURL() {
  const parametres = new URLSearchParams(window.location.search);
  state.filters.query = parametres.get("q") || "";
  const statut = parametres.get("status");
  const statutsValides = ["ALL", "todo", "doing", "done"];
  state.filters.status = statutsValides.includes(statut) ? statut : "ALL";
  document
    .querySelectorAll(".filtres-statut__bouton")
    .forEach((bouton) => {
      bouton.classList.toggle(
        "filtres-statut__bouton--actif",
        bouton.getAttribute("data-statut") === state.filters.status,
      );
    });

  const priorite = parametres.get("priority");
  const prioriteValides = ["ALL", "Basse", "Moyenne", "Haute"];
  state.filters.priority = prioriteValides.includes(priorite)
    ? priorite
    : "ALL";
  if (filtrePriorite) {
    filtrePriorite.value = state.filters.priority;
  }

  const categorie = parametres.get("category");
  const categorieValides = ["ALL", "Travail", "Personnel", "Etudes", "Autres"];
  state.filters.category = categorieValides.includes(categorie)
    ? categorie
    : "ALL";
  if (filtreCategorie) {
    filtreCategorie.value = state.filters.category;
  }

  const tri = parametres.get("sort");
  const triValides = ["default", "title", "dueDate"];
  state.sortBy = triValides.includes(tri) ? tri : "default";
  if (triTaches) {
    triTaches.value = state.sortBy;
  }

  if (champRecherche) {
    champRecherche.value = state.filters.query;
  }
}

function mettreAJourRechercheDansURL() {
  const url = new URL(window.location.href);
  const recherche = state.filters.query.trim();

  if (recherche) {
    url.searchParams.set("q", recherche);
  } else {
    url.searchParams.delete("q");
  }

  if (state.filters.status !== "ALL") {
    url.searchParams.set("status", state.filters.status);
  } else {
    url.searchParams.delete("status");
  }

  if (state.filters.priority !== "ALL") {
    url.searchParams.set("priority", state.filters.priority);
  } else {
    url.searchParams.delete("priority");
  }

  if (state.filters.category !== "ALL") {
    url.searchParams.set("category", state.filters.category);
  } else {
    url.searchParams.delete("category");
  }

  if (state.sortBy !== "default") {
    url.searchParams.set("sort", state.sortBy);
  } else {
    url.searchParams.delete("sort");
  }
  window.history.replaceState(
    null,
    "",
    `${url.pathname}${url.search}${url.hash}`,
  );
}

function init() {
  setTasks(loadTasks());
  chargerRechercheDepuisURL();
  render();
}

init();
