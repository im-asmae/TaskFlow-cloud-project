import { useState } from "react";
import { errorMessage, taskApi } from "../services/api";
import type { Task, TaskStatus } from "../types/task";
import { STATUS } from "../utils/labels";
import { useToast } from "./useToast";

/** Changement rapide de statut et suppression, partagés entre les pages. */
export function useTaskActions(onChange: () => void, onDeleted: () => void = onChange) {
  const notify = useToast();
  const [toDelete, setToDelete] = useState<Task | null>(null);
  const [busy, setBusy] = useState(false);

  async function changeStatus(task: Task, status: TaskStatus) {
    try {
      await taskApi.update(task.id, { status });
      notify("success", `Task marked as ${STATUS[status].label}`);
      onChange();
    } catch (e) {
      notify("error", errorMessage(e));
    }
  }

  async function confirmDelete() {
    if (!toDelete) return;
    setBusy(true);
    try {
      await taskApi.remove(toDelete.id);
      notify("success", "Task deleted");
      setToDelete(null);
      onDeleted();
    } catch (e) {
      notify("error", errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return { changeStatus, toDelete, askDelete: setToDelete, cancelDelete: () => setToDelete(null), confirmDelete, busy };
}
