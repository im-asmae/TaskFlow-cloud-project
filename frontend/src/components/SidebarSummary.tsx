import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useAsync } from "../hooks/useAsync";
import { taskApi } from "../services/api";
import { TASKS_CHANGED } from "../services/events";

/** Progression réelle et état de la connexion à l'API, visibles sur toutes les pages. */
export function SidebarSummary() {
  const { pathname } = useLocation();
  const { data, error, reload } = useAsync((signal) => taskApi.stats(signal), "sidebar");

  useEffect(() => { reload(); }, [pathname, reload]);
  useEffect(() => {
    window.addEventListener(TASKS_CHANGED, reload);
    const timer = setInterval(reload, 30_000);
    return () => { window.removeEventListener(TASKS_CHANGED, reload); clearInterval(timer); };
  }, [reload]);

  const state = error ? ["bg-rose-500", "API unreachable"] : data ? ["bg-emerald-500", "API connected"] : ["bg-slate-300", "Connecting…"];
  return (
    <div className="mt-auto space-y-3">
      {data && !error && (
        <div className="rounded-xl bg-indigo-50 p-3.5">
          <div className="flex justify-between text-sm font-medium text-indigo-900"><span>Progress</span><span>{data.progress}%</span></div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-indigo-100"><div className="h-full rounded-full bg-indigo-600 transition-all duration-700" style={{ width: `${data.progress}%` }} /></div>
          <p className="mt-2 text-xs text-indigo-700">{data.completed} of {data.total} done</p>
        </div>
      )}
      <p role="status" className="flex items-center gap-2 px-2 text-xs text-slate-500"><span className={`h-2 w-2 rounded-full ${state[0]}`} />{state[1]}</p>
    </div>
  );
}
