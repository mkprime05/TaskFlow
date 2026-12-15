const STORAGE_KEY = "taskflow:v2";
const STORAGE_VERSION = 2;

export function loadTasks(){
    try {
        const rawData = localStorage.getItem(STORAGE_KEY);
        if (!rawData){
            return [];
        }
        const parsedData = JSON.parse(rawData);
        if (Array.isArray(parsedData.tasks)){
            return parsedData.tasks;
        }
        return [];
    }catch(error){
        return [];
    }
}

export function saveTasks(tasks) {
  try {
    const payload = {
      version: STORAGE_VERSION,
      tasks: tasks,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch (error) {
    console.error("Impossible d'enregistrer les tâches :", error);
  }
}