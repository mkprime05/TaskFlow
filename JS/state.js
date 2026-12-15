export const STATUS = Object.freeze({
  TODO: "todo",
  DOING: "doing",
  DONE: "done",
});

export const STATUS_LABEL = Object.freeze({
  [STATUS.TODO]: "En attente",
  [STATUS.DOING]: "En cours",
  [STATUS.DONE]: "Terminée",                                              
});

export const PRIORITY = Object.freeze({
  LOW: "Basse",
  MEDIUM: "Moyenne",
  HIGH: "Haute",
});

export const CATEGORIES = Object.freeze([
  "Travail",
  "Personnel",
  "Etudes",
  "Autres",
]);

export const state = {
  tasks: [],
  filters: {
    status: "ALL",
    priority: "ALL",
    category: "ALL",
    query: "",
  },
  sortBy: "default",
  editingTaskId: null,
  deletingTaskId: null,
};

export function setTasks(nextTasks) {
  state.tasks = Array.isArray(nextTasks) ? nextTasks : [];
}

export function resetFilters() {
  state.filters.status = "ALL";
  state.filters.priority = "ALL";
  state.filters.category = "ALL";
  state.filters.query = "";
}


