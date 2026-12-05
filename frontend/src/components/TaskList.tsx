import { CalendarDays, Check, Pencil, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import type { Task, TaskStatus } from "../types/task";
import { formatDate, isOverdue } from "../utils/format";
import { PriorityBadge } from "./Badges";
import { StatusSelect } from "./StatusSelect";

interface Props { tasks: Task[]; onStatus: (t: Task, s: TaskStatus) => void; onDelete: (t: Task) => void }

export function TaskList({ tasks, onStatus, onDelete }: Props) {
  return (
    <ul className="card divide-y divide-slate-100">
      {tasks.map((task) => (
        <li key={task.id} className="flex animate-enter flex-col gap-3 p-4 transition first:rounded-t-xl last:rounded-b-xl hover:bg-slate-50 md:flex-row md:items-center">
          <div className="flex min-w-0 flex-1 items-center gap-3">
          <button onClick={() => onStatus(task, task.status === "completed" ? "pending" : "completed")}
            aria-label={task.status === "completed" ? `Reopen ${task.title}` : `Complete ${task.title}`}
            title={task.status === "completed" ? "Reopen" : "Mark as completed"}
            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition ${task.status === "completed" ? "border-emerald-500 bg-emerald-500 text-white" : "border-slate-300 text-transparent hover:border-emerald-500 hover:text-emerald-500"}`}>
            <Check className="h-3.5 w-3.5" />
          </button>
          <div className="min-w-0 flex-1">
            <Link to={`/tasks/${task.id}`}
              className={`block truncate font-medium hover:text-indigo-600 ${task.status === "completed" ? "text-slate-400 line-through" : ""}`}>
              {task.title}
            </Link>
            <p className="truncate text-sm text-slate-500">{task.description || "No description"}</p>
          </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className={`flex w-32 items-center gap-1.5 text-xs ${isOverdue(task) ? "font-medium text-rose-600" : "text-slate-500"}`}
              title={isOverdue(task) ? "Overdue" : "Due date"}>
              <CalendarDays className="h-3.5 w-3.5" /> {formatDate(task.due_date)}
            </span>
            <span className="w-16"><PriorityBadge priority={task.priority} /></span>
            <span className="w-28"><StatusSelect task={task} onChange={onStatus} /></span>
            <div className="ml-auto flex">
              <Link className="icon-btn" to={`/tasks/${task.id}/edit`} aria-label={`Edit ${task.title}`}><Pencil className="h-4 w-4" /></Link>
              <button className="icon-btn hover:!text-rose-600" onClick={() => onDelete(task)} aria-label={`Delete ${task.title}`}><Trash2 className="h-4 w-4" /></button>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
