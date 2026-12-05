import { LayoutGrid, List, Plus, RotateCcw, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { EmptyState, ErrorState, Loading } from "../components/States";
import { TaskBoard } from "../components/TaskBoard";
import { TaskList } from "../components/TaskList";
import { useAsync } from "../hooks/useAsync";
import { useTaskActions } from "../hooks/useTaskActions";
import { taskApi } from "../services/api";
import type { TaskPriority, TaskQuery, TaskStatus } from "../types/task";
import { PRIORITIES, PRIORITY, STATUS, STATUSES } from "../utils/labels";

const SORTS = {
  newest: { label: "Newest first", sort_by: "created_at", order: "desc" },
  oldest: { label: "Oldest first", sort_by: "created_at", order: "asc" },
  due_asc: { label: "Due date: soonest", sort_by: "due_date", order: "asc" },
  due_desc: { label: "Due date: latest", sort_by: "due_date", order: "desc" },
} as const;

export function Tasks() {
  // Les filtres sont conservés dans l'URL : ils survivent au rechargement de la page
  const [params, setParams] = useSearchParams();
  const search = params.get("q") ?? "";
  const status = STATUSES.find((s) => s === params.get("status"));
  const priority = PRIORITIES.find((p) => p === params.get("priority"));
  const sortKey = (Object.keys(SORTS) as (keyof typeof SORTS)[]).find((k) => k === params.get("sort")) ?? "newest";

  const board = params.get("view") === "board";

  const [debounced, setDebounced] = useState(search);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const query: TaskQuery = {
    search: debounced || undefined,
    priority: priority as TaskPriority | undefined,
    sort_by: SORTS[sortKey].sort_by, order: SORTS[sortKey].order,
  };
  const { data, error, loading, reload } = useAsync((signal) => taskApi.list(query, signal), JSON.stringify(query));
  const actions = useTaskActions(reload);

  function update(key: string, value: string) {
    setParams((previous) => {
      const next = new URLSearchParams(previous);
      if (value) next.set(key, value); else next.delete(key);
      return next;
    }, { replace: true });
  }
  // Le statut est filtré ici pour pouvoir afficher le compteur de chaque onglet
  const visible = !board && status ? data?.filter((t) => t.status === status) : data;
  const count = (s?: TaskStatus) => data?.filter((t) => !s || t.status === s).length ?? 0;
  const filtered = !!(search || priority || (!board && status));
  const canReset = filtered || sortKey !== "newest";
  const reset = () => { setParams(board ? { view: "board" } : {}, { replace: true }); setDebounced(""); };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        {!board && (
          <div role="group" aria-label="Status tabs" className="flex max-w-full gap-1 overflow-x-auto rounded-lg bg-slate-200/60 p-1">
            {[undefined, ...STATUSES].map((s) => (
              <button key={s ?? "all"} onClick={() => update("status", s ?? "")} aria-pressed={status === s}
                className={`flex items-center gap-2 whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium transition ${status === s ? "bg-white text-indigo-700 shadow-sm" : "text-slate-600 hover:text-slate-900"}`}>
                {s ? STATUS[s].label : "All"}<span className="text-xs text-slate-400">{count(s)}</span>
              </button>
            ))}
          </div>
        )}
        <div role="group" aria-label="View" className="ml-auto flex gap-1 rounded-lg bg-slate-200/60 p-1">
          {([["", "List", List], ["board", "Board", LayoutGrid]] as const).map(([value, label, Icon]) => (
            <button key={label} onClick={() => update("view", value)} aria-pressed={board === !!value}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium ${board === !!value ? "bg-white text-indigo-700 shadow-sm" : "text-slate-600"}`}>
              <Icon className="h-4 w-4" />{label}
            </button>
          ))}
        </div>
      </div>

      <div className="card flex flex-col gap-3 p-4 lg:flex-row">
        <label className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input className="field pl-9" type="search" maxLength={150} placeholder="Search title or description…" aria-label="Search tasks"
            value={search} onChange={(e) => update("q", e.target.value)} />
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <select className="field" aria-label="Filter by priority" value={priority ?? ""} onChange={(e) => update("priority", e.target.value)}>
            <option value="">All priorities</option>
            {PRIORITIES.map((p) => <option key={p} value={p}>{PRIORITY[p].label}</option>)}
          </select>
          <select className="field" aria-label="Sort tasks" value={sortKey} onChange={(e) => update("sort", e.target.value)}>
            {Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
        </div>
        <button className="btn-secondary" onClick={reset} disabled={!canReset}><RotateCcw className="h-4 w-4" /> Reset</button>
      </div>

      {error ? <ErrorState message={error} onRetry={reload} />
        : !data ? <Loading />
        : !visible || visible.length === 0 ? (
          filtered
            ? <EmptyState title="No matching tasks" text="Try another search or reset the filters." action={<button className="btn-secondary" onClick={reset}>Reset filters</button>} />
            : <EmptyState title="No tasks yet" text="Your tasks will appear here." action={<Link to="/tasks/new" className="btn-primary"><Plus className="h-4 w-4" /> Create task</Link>} />
        ) : (
          <>
            <p className="text-sm text-slate-500">{visible.length} {visible.length === 1 ? "task" : "tasks"}{board && " · drag a card to change its status"}{loading && " · refreshing…"}</p>
            {board
              ? <TaskBoard tasks={visible} onStatus={actions.changeStatus} onDelete={actions.askDelete} />
              : <TaskList tasks={visible} onStatus={actions.changeStatus} onDelete={actions.askDelete} />}
          </>
        )}
      <ConfirmDialog task={actions.toDelete} busy={actions.busy} onCancel={actions.cancelDelete} onConfirm={actions.confirmDelete} />
    </div>
  );
}
