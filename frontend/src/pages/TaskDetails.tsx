import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { PriorityBadge, StatusBadge } from "../components/Badges";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { ErrorState, Loading } from "../components/States";
import { StatusSelect } from "../components/StatusSelect";
import { useAsync } from "../hooks/useAsync";
import { useTaskActions } from "../hooks/useTaskActions";
import { taskApi } from "../services/api";
import { formatDate, formatDateTime, isOverdue } from "../utils/format";

export function TaskDetails() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const { data: task, error, reload } = useAsync((signal) => taskApi.get(id, signal), id);
  const actions = useTaskActions(reload, () => navigate("/tasks"));

  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (!task) return <Loading />;
  const rows = [
    ["Task ID", `#${task.id}`],
    ["Due date", `${formatDate(task.due_date)}${isOverdue(task) ? " (overdue)" : ""}`],
    ["Created", formatDateTime(task.created_at)],
    ["Last updated", formatDateTime(task.updated_at)],
  ];

  return (
    <div className="mx-auto max-w-3xl animate-enter space-y-4">
      <Link to="/tasks" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-indigo-600"><ArrowLeft className="h-4 w-4" /> Back to tasks</Link>
      <article className="card p-5 sm:p-6">
        <div className="mb-3 flex flex-wrap gap-2"><StatusBadge status={task.status} /><PriorityBadge priority={task.priority} /></div>
        <h2 className="break-words text-2xl font-semibold">{task.title}</h2>
        <p className="mt-3 whitespace-pre-wrap break-words text-slate-600">{task.description || "No description."}</p>
        <dl className="mt-6 grid gap-4 border-t border-slate-100 pt-6 sm:grid-cols-2">
          {rows.map(([k, v]) => (
            <div key={k}><dt className="text-xs uppercase tracking-wide text-slate-400">{k}</dt><dd className="mt-1 text-sm font-medium">{v}</dd></div>
          ))}
        </dl>
        <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-5">
          <span className="text-sm text-slate-500">Change status</span>
          <StatusSelect task={task} onChange={actions.changeStatus} />
          <div className="ml-auto flex gap-2">
            <Link to={`/tasks/${task.id}/edit`} className="btn-secondary"><Pencil className="h-4 w-4" /> Edit</Link>
            <button className="btn-danger" onClick={() => actions.askDelete(task)}><Trash2 className="h-4 w-4" /> Delete</button>
          </div>
        </div>
      </article>
      <ConfirmDialog task={actions.toDelete} busy={actions.busy} onCancel={actions.cancelDelete} onConfirm={actions.confirmDelete} />
    </div>
  );
}
