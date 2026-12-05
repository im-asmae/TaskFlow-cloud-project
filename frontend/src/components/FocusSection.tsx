import { Check, Target } from "lucide-react";
import { Link } from "react-router-dom";
import type { Task } from "../types/task";
import { dueLabel, isOverdue } from "../utils/format";
import { PriorityBadge } from "./Badges";

const WEIGHT = { high: 3, medium: 2, low: 1 };

/** Les trois tâches ouvertes les plus urgentes : retard, puis priorité, puis échéance. */
export function FocusSection({ tasks, onComplete }: { tasks: Task[]; onComplete: (t: Task) => void }) {
  const focus = tasks.filter((t) => t.status !== "completed").sort((a, b) =>
    Number(isOverdue(b)) - Number(isOverdue(a)) || WEIGHT[b.priority] - WEIGHT[a.priority] ||
    (a.due_date ?? "9999").localeCompare(b.due_date ?? "9999")).slice(0, 3);
  if (!focus.length) return null;
  return (
    <section aria-label="Focus now">
      <h2 className="mb-3 flex items-center gap-2 font-semibold"><Target className="h-5 w-5 text-indigo-600" /> Focus now</h2>
      <ul className="grid gap-4 md:grid-cols-3">
        {focus.map((t, i) => (
          <li key={t.id} className={`card flex flex-col border-t-4 p-4 ${isOverdue(t) ? "border-t-rose-500" : "border-t-indigo-500"}`}>
            <div className="mb-2 flex items-center justify-between"><span className="text-xs font-semibold text-slate-400">#{i + 1}</span><PriorityBadge priority={t.priority} /></div>
            <Link to={`/tasks/${t.id}`} className="break-words font-medium hover:text-indigo-600">{t.title}</Link>
            <p className={`mb-4 mt-1 text-xs ${isOverdue(t) ? "text-rose-600" : "text-slate-500"}`}>{t.due_date ? dueLabel(t.due_date) : "No due date"}</p>
            <button className="btn-secondary mt-auto" onClick={() => onComplete(t)} aria-label={`Mark ${t.title} as done`}><Check className="h-4 w-4" /> Mark as done</button>
          </li>
        ))}
      </ul>
    </section>
  );
}
