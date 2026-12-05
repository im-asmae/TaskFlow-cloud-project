import { CalendarDays, GripVertical, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import type { Task, TaskStatus } from "../types/task";
import { formatDate, isOverdue } from "../utils/format";
import { STATUS, STATUSES } from "../utils/labels";
import { PriorityBadge } from "./Badges";
import { StatusSelect } from "./StatusSelect";

interface Props { tasks: Task[]; onStatus: (t: Task, s: TaskStatus) => void; onDelete: (t: Task) => void }

/** Vue Kanban : glisser une carte vers une colonne change son statut (le menu reste disponible sur mobile). */
export function TaskBoard({ tasks, onStatus, onDelete }: Props) {
  const [dragged, setDragged] = useState<number | null>(null);
  const [over, setOver] = useState<TaskStatus | null>(null);

  function drop(status: TaskStatus) {
    const task = tasks.find((t) => t.id === dragged);
    setDragged(null);
    setOver(null);
    if (task && task.status !== status) onStatus(task, status);
  }

  return (
    <div className="grid items-start gap-4 lg:grid-cols-3">
      {STATUSES.map((status) => {
        const column = tasks.filter((t) => t.status === status);
        return (
          <section key={status} aria-label={`${STATUS[status].label} column`}
            onDragOver={(e) => { e.preventDefault(); setOver(status); }}
            onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOver(null); }}
            onDrop={(e) => { e.preventDefault(); drop(status); }}
            className={`min-h-48 rounded-xl border-2 p-3 transition ${over === status ? "border-dashed border-indigo-400 bg-indigo-50" : "border-transparent bg-slate-100/80"}`}>
            <h2 className="mb-3 flex items-center gap-2 px-1 text-sm font-semibold">
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: STATUS[status].color }} />
              {STATUS[status].label}
              <span className="ml-auto rounded-full bg-white px-2 text-xs text-slate-500">{column.length}</span>
            </h2>
            <ul className="space-y-3">
              {column.map((task) => (
                <li key={task.id} draggable
                  onDragStart={(e) => { e.dataTransfer.setData("text/plain", String(task.id)); setDragged(task.id); }}
                  onDragEnd={() => { setDragged(null); setOver(null); }}
                  className={`card animate-enter cursor-grab p-3.5 transition hover:shadow-md active:cursor-grabbing ${dragged === task.id ? "opacity-50" : ""}`}>
                  <div className="flex items-start gap-2">
                    <Link to={`/tasks/${task.id}`} draggable={false} className="min-w-0 flex-1 break-words text-sm font-medium hover:text-indigo-600">{task.title}</Link>
                    <GripVertical className="h-4 w-4 shrink-0 text-slate-300" aria-hidden />
                  </div>
                  {task.description && <p className="mt-1 line-clamp-2 break-words text-xs text-slate-500">{task.description}</p>}
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <PriorityBadge priority={task.priority} />
                    <span className={`flex items-center gap-1 text-xs ${isOverdue(task) ? "font-medium text-rose-600" : "text-slate-500"}`}>
                      <CalendarDays className="h-3.5 w-3.5" />{formatDate(task.due_date)}
                    </span>
                  </div>
                  <div className="mt-3 flex items-center border-t border-slate-100 pt-2">
                    <StatusSelect task={task} onChange={onStatus} />
                    <Link className="icon-btn ml-auto" to={`/tasks/${task.id}/edit`} aria-label={`Edit ${task.title}`}><Pencil className="h-4 w-4" /></Link>
                    <button className="icon-btn hover:!text-rose-600" onClick={() => onDelete(task)} aria-label={`Delete ${task.title}`}><Trash2 className="h-4 w-4" /></button>
                  </div>
                </li>
              ))}
            </ul>
            {column.length === 0 && <p className="rounded-lg border border-dashed border-slate-300 p-6 text-center text-xs text-slate-400">Drop a task here</p>}
          </section>
        );
      })}
    </div>
  );
}
