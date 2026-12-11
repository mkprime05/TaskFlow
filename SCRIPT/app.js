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
  if (boutonEnregistrer) boutonEnregistrer.textContent = "Enregistrer les modifications";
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
  const boutonsFiltres = document.querySelectorAll(".filtre");
  boutonsFiltres.forEach((bouton) => {
    bouton.classList.remove("actif");
    if (bouton.getAttribute("data-statut") === "ALL") {
      bouton.classList.add("actif");
    }
  });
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
      const boutonModifier = [...document.querySelectorAll('[data-action="edit"]')]
        .find((bouton) => bouton.dataset.id === idTacheModifiee);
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
  const boutonFiltre = event.target.closest(".filtre");
  if (!boutonFiltre) return;
  const valeurStatut = boutonFiltre.getAttribute("data-statut");
  if (!valeurStatut) return;
  document
    .querySelectorAll(".filtre")
    .forEach((btn) => btn.classList.remove("actif"));
  boutonFiltre.classList.add("actif");
  state.filters.status = valeurStatut;
  render();
});

if (champRecherche) {
  champRecherche.addEventListener(
    "input",
    debounce((event) => {
      state.filters.query = event.target.value;
      render();
    }, 300),
  );
}

if (filtrePriorite) {
  filtrePriorite.addEventListener("change", (event) => {
    state.filters.priority = event.target.value;
    render();
  });
}

if (filtreCategorie) {
  filtreCategorie.addEventListener("change", (event) => {
    state.filters.category = event.target.value;
    render();
  });
}

if (triTaches) {
  triTaches.addEventListener("change", (event) => {
    state.sortBy = event.target.value;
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

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    if (modaleTache && modaleTache.classList.contains("ouverte")) {
      closeModal(modaleTache);
    }
    if (modaleSuppression && modaleSuppression.classList.contains("ouverte")) {
      closeModal(modaleSuppression);
    }
  }
});

function init() {
  setTasks(loadTasks());
  render();
}

init();
