import type { Task } from "../types/task";

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });
const dateTimeFormat = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" });

/** "2026-12-15" est interprétée en heure locale pour éviter un décalage d'un jour. */
export const formatDate = (value: string | null) =>
  value ? dateFormat.format(new Date(`${value}T00:00:00`)) : "No due date";

export const formatDateTime = (value: string) => dateTimeFormat.format(new Date(value));

/** Nombre de jours entre aujourd'hui et la date donnée (négatif si passée). */
export function daysUntil(value: string): number {
  const [y, m, d] = value.split("-").map(Number);
  const now = new Date();
  return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / 86_400_000);
}

export const isOverdue = (task: Task) =>
  !!task.due_date && task.status !== "completed" && daysUntil(task.due_date) < 0;

export function dueLabel(value: string): string {
  const n = daysUntil(value);
  if (n === 0) return "Today";
  if (n === 1) return "Tomorrow";
  if (n === -1) return "Yesterday";
  return n < 0 ? `${-n} days late` : `In ${n} days`;
}
