import type { TaskPriority, TaskStatus } from "../types/task";

export const STATUS: Record<TaskStatus, { label: string; badge: string; color: string }> = {
  pending: { label: "Pending", badge: "bg-amber-50 text-amber-700 ring-amber-600/20", color: "#f59e0b" },
  in_progress: { label: "In Progress", badge: "bg-indigo-50 text-indigo-700 ring-indigo-600/20", color: "#6366f1" },
  completed: { label: "Completed", badge: "bg-emerald-50 text-emerald-700 ring-emerald-600/20", color: "#10b981" },
};

export const PRIORITY: Record<TaskPriority, { label: string; badge: string }> = {
  low: { label: "Low", badge: "bg-slate-100 text-slate-600 ring-slate-500/20" },
  medium: { label: "Medium", badge: "bg-sky-50 text-sky-700 ring-sky-600/20" },
  high: { label: "High", badge: "bg-rose-50 text-rose-700 ring-rose-600/20" },
};

export const STATUSES = Object.keys(STATUS) as TaskStatus[];
export const PRIORITIES = Object.keys(PRIORITY) as TaskPriority[];
