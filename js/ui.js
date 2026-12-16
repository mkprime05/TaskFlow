import { STATUS, STATUS_LABEL } from "./state.js";
import { isOverdue } from "./tasks.js";
import { formaterDateFr } from "./utils.js";

function ajoutTexte(parent, texte, recherche) {
  const textePropre = texte || "";
  const recherchePropre = (recherche || "").trim();
  if (!recherchePropre) {
    parent.textContent = textePropre;
    return;
  }
  const texteMinuscule = textePropre.toLowerCase();
  const rechercheMinuscule = recherchePropre.toLowerCase();
  let indexDebut = 0;
  let indexCorrespondance = texteMinuscule.indexOf(
    rechercheMinuscule,
    indexDebut,
  );
  while (indexCorrespondance !== -1) {
    if (indexCorrespondance > indexDebut) {
      parent.append(textePropre.slice(indexDebut, indexCorrespondance));
    }
    const baliseMark = document.createElement("mark");
    baliseMark.textContent = textePropre.slice(
      indexCorrespondance,
      indexCorrespondance + recherchePropre.length,
    );
    parent.append(baliseMark);
    indexDebut = indexCorrespondance + recherchePropre.length;
    indexCorrespondance = texteMinuscule.indexOf(
      rechercheMinuscule,
      indexDebut,
    );
  }

  if (indexDebut < textePropre.length) {
    parent.append(textePropre.slice(indexDebut));
  }
}

function creerBadge(texte, classeSupplementaire) {
  const badge = document.createElement("span");
  badge.className = `badge ${classeSupplementaire}`;
  badge.textContent = texte;
  return badge;
}

function creerButtonAction({ action, id, label, info, extraClass = "" }) {
  const bouton = document.createElement("button");
  bouton.type = "button";
  bouton.className = `bouton-action ${extraClass}`.trim();
  bouton.dataset.action = action;
  bouton.dataset.id = id;
  bouton.setAttribute("aria-label", label);
  bouton.setAttribute("data-info", info);
  return bouton;
}

export function createTaskCard(tache, recherche = "") {
  const article = document.createElement("article");
  article.className = "carte-tache";

  const haut = document.createElement("div");
  haut.className = "carte-tache__entete";

  const classeStatut =
    tache.status === STATUS.DONE
      ? "badge--terminee"
      : tache.status === STATUS.DOING
        ? "badge--en-cours"
        : "badge--attente";
  haut.append(
    creerBadge(STATUS_LABEL[tache.status] || tache.status, classeStatut),
  );

  if (tache.priority) {
    const classePriorite = `badge--${tache.priority.toLowerCase()}`;
    haut.append(creerBadge(tache.priority, classePriorite));
  }

  if (tache.category) {
    haut.append(creerBadge(tache.category, "badge--basse"));
  }

  if (isOverdue(tache)) {
    haut.append(creerBadge("En retard", "badge--haute"));
  }

  const corps = document.createElement("div");
  corps.className = "carte-tache__contenu";

  const ligneTitre = document.createElement("div");
  ligneTitre.className = "carte-tache__ligne-titre";

  const boutonBasculer = document.createElement("button");
  boutonBasculer.type = "button";
  boutonBasculer.className =
    tache.status === STATUS.DONE ? "bouton-statut bouton-statut--coche" : "bouton-statut";
  boutonBasculer.dataset.action = "toggle";
  boutonBasculer.dataset.id = tache.id;
  boutonBasculer.setAttribute(
    "aria-label",
    tache.status === STATUS.DONE
      ? "Marquée comme non terminée"
      : "Marquer comme terminée",
  );
  boutonBasculer.setAttribute(
    "data-infobulle",
    tache.status === STATUS.DONE ? "Terminée" : "Marquer comme terminée",
  );
  boutonBasculer.textContent = tache.status === STATUS.DONE ? "✓" : "";

  const titre = document.createElement("h3");
  ajoutTexte(titre, tache.title, recherche);
  ligneTitre.append(boutonBasculer, titre);

  const description = document.createElement("p");
  ajoutTexte(description, tache.description || "", recherche);
  corps.append(ligneTitre, description);

  const pied = document.createElement("div");
  pied.className = "carte-tache__pied";

  const texteDate = document.createElement("p");
  texteDate.textContent = tache.dueDate
    ? `Échéance : ${formaterDateFr(tache.dueDate)}`
    : "Sans échéance";

  const actions = document.createElement("div");
  actions.className = "carte-tache__actions";

  const boutonModifier = creerButtonAction({
    action: "edit",
    id: tache.id,
    label: "Modifier la tâche",
    info: "Modifier",
  });
  boutonModifier.textContent = "✏️";

  const boutonSupprimer = creerButtonAction({
    action: "delete",
    id: tache.id,
    label: "Supprimer la tâche",
    info: "Supprimer",
    extraClass: "bouton-action--supprimer",
  });
  boutonSupprimer.textContent = "🗑️";
  actions.append(boutonModifier, boutonSupprimer);
  pied.append(texteDate, actions);

  article.append(haut, corps, pied);
  return article;
}

export function renderTaskList(conteneur, taches, recherche = "") {
  if (!conteneur) return;
  conteneur.textContent = "";

  if (!taches.length) {
    const boiteVide = document.createElement("div");
    boiteVide.className = "etat-vide";

    const icone = document.createElement("div");
    icone.className = "etat-vide__icone";
    icone.textContent = "🔍";

    const titre = document.createElement("h3");
    titre.className = "etat-vide__titre";
    titre.textContent = "Aucune tâche trouvée";

    const texte = document.createElement("p");
    texte.className = "etat-vide__texte";
    texte.textContent = "Aucune tâche ne correspond à ces filtres";

    const boutonReinit = document.createElement("button");
    boutonReinit.type = "button";
    boutonReinit.className = "etat-vide__bouton";
    boutonReinit.dataset.action = "reset-filters";
    boutonReinit.textContent = "Effacer la recherche et les filtres";

    boiteVide.append(icone, titre, texte, boutonReinit);
    conteneur.append(boiteVide);
    return;
  }

  const fragment = document.createDocumentFragment();
  taches.forEach((tache) => {
    fragment.append(createTaskCard(tache, recherche));
  });
  conteneur.append(fragment);
}

export function renderStats(statistiques) {
  const definirTexte = (id, valeur) => {
    const element = document.getElementById(id);
    if (element) element.textContent = String(valeur);
  };

  definirTexte("totalTaches", statistiques.total);
  definirTexte("tachesAttente", statistiques.todo);
  definirTexte("tachesCours", statistiques.doing);
  definirTexte("tachesTermine", statistiques.done);
  definirTexte("tachesRetard", statistiques.overdue);

  definirTexte("countTous", statistiques.total);
  definirTexte("countAttente", statistiques.todo);
  definirTexte("countCours", statistiques.doing);
  definirTexte("countTermine", statistiques.done);

  const conteneurCategories = document.getElementById("statistiquesCategories");

  if (conteneurCategories) {
    conteneurCategories.textContent = "";
    Object.entries(statistiques.byCategory).forEach(([categorie, nombre]) => {
      const carte = document.createElement("div");
      carte.className = "statistiques__carte";
      const libelle = document.createElement("p");
      libelle.className = "statistiques__libelle";
      libelle.textContent = categorie;
      const total = document.createElement("h3");
      total.className = "statistiques__valeur";
      total.textContent = String(nombre);
      carte.append(libelle, total);
      conteneurCategories.append(carte);
    });
  }

  const pourcentage =
    statistiques.total > 0
      ? Math.round((statistiques.done / statistiques.total) * 100)
      : 0;

  definirTexte(
    "texteProgression",
    `${statistiques.done} terminée sur ${statistiques.total} · ${pourcentage} %`,
  );

  const barre = document.getElementById("barreProgression");
  if (barre) {
    barre.style.width = `${pourcentage}%`;
  }
}

export function openModal(modale, elementOuvrant = null) {
  if (!modale) return;
  modale._opener = elementOuvrant || document.activeElement;
  modale.classList.add("fenetre-modal--ouverte");
  modale._gestionnaireTab = (event) => piegerLeFocus(event, modale);
  modale.addEventListener("keydown", modale._gestionnaireTab);

  const elementFocus = modale.querySelector("input, select, textarea, button");
  if (elementFocus) {
    elementFocus.focus();
  }
}

function piegerLeFocus(event, modale) {
  if (event.key !== "Tab") return;
  const elements = modale.querySelectorAll(
    "button:not([disabled]), input:not([disabled]), " +
      'select:not([disabled]), textarea:not([disabled]),[tabindex]:not([tabindex="-1"])',
  );
  if (elements.length === 0) return;
  const premier = elements[0];
  const dernier = elements[elements.length - 1];
  if (event.shiftKey && document.activeElement === premier) {
    event.preventDefault();
    dernier.focus();
  }
  if (!event.shiftKey && document.activeElement === dernier) {
    event.preventDefault();
    premier.focus();
  }
}

export function closeModal(modale) {
  if (!modale) return;
  if (modale._gestionnaireTab) {
    modale.removeEventListener("keydown", modale._gestionnaireTab);
    modale._gestionnaireTab = null;
  }
  modale.classList.remove("fenetre-modal--ouverte");
  if (modale._opener && typeof modale._opener.focus === "function") {
    modale._opener.focus();
    modale._opener = null;
  }
}
