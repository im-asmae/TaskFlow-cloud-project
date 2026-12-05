/** Signale aux composants globaux (barre latérale) que les tâches ont changé. */
export const TASKS_CHANGED = "taskflow:tasks-changed";
export const emitTasksChanged = () => window.dispatchEvent(new Event(TASKS_CHANGED));
