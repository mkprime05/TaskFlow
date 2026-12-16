import { STATUS } from "./state.js";
import { generateId } from "./utils.js";

export function validateTask({ title, status }) {
  const errors = {};
  const validStatues = Object.values(STATUS);
  if (!title || !title.trim()) {
    errors.title = "Le titre est obligatoire";
  } else if (title.trim().length > 80) {
    errors.title = "80 caractères maximum";
  }
  if (!status) {
    errors.status = "Le statut est obligatoire";
  }else if (!validStatues.includes(status)){
    errors.status = "Statut invalide";
  }
  return errors;
}

export function createTask({
  title,
  description = "",
  priority = "Moyenne",
  category = "Travail",
  dueDate = "",
}) {
  const now = new Date().toISOString();
  return {
    id: generateId(),
    title: title.trim(),
    description: description.trim(),
    status: STATUS.TODO,
    priority,
    category,
    dueDate,
    createdAt: now,
    updatedAt: now,
  };
}

export function updateTask(task, updates) {
  return {
    ...task,
    ...updates,
    title: updates.title !== undefined ? updates.title.trim() : task.title,
    description:
      updates.description !== undefined
        ? updates.description.trim()
        : task.description,
    updatedAt: new Date().toISOString(),
  };
}

export function isOverdue(task, today = new Date()) {
  if (!task.dueDate || task.status === STATUS.DONE) {
    return false;
  }
  const due = new Date(task.dueDate + "T23:59:59");
  return due < today;
}

export function filterTasks(tasks, filters) {
  const query = (filters.query || "").trim().toLowerCase();
  return tasks.filter((task) => {
    const matchesStatus =
      filters.status === "ALL" || task.status === filters.status;
    const matchesPriority =
      filters.priority === "ALL" || task.priority === filters.priority;
    const matchesCategory =
      filters.category === "ALL" || task.category === filters.category;
    const inTitle = task.title.toLowerCase().includes(query);
    const inDescription = (task.description || "").toLowerCase().includes(query);
    const matchesQuery = query === "" || inTitle || inDescription;
    return matchesStatus && matchesPriority && matchesCategory && matchesQuery;
  });
}

export function sortTasks(tasks, sortBy = "default") {
  const copy = [...tasks];
  if (sortBy === "title") {
    return copy.sort((a, b) => a.title.localeCompare(b.title, "fr"));
  }

  if (sortBy === "dueDate") {
    return copy.sort((a, b) => {
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return a.dueDate.localeCompare(b.dueDate);
    });
  }
  return copy;
}

export function getStats(tasks) {
  const byCategory = tasks.reduce((acc, task) => {
    const cat = task.category || "Autre";
    acc[cat] = (acc[cat] || 0) + 1;
    return acc;
  }, {});
  return {
    total: tasks.length,
    todo: tasks.filter((t) => t.status === STATUS.TODO).length,
    doing: tasks.filter((t) => t.status === STATUS.DOING).length,
    done: tasks.filter((t) => t.status === STATUS.DONE).length,
    overdue: tasks.filter((t) => isOverdue(t)).length,
    byCategory,
  };
}