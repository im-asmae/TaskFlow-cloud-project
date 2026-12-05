import type { TaskStats } from "../types/task";
import { STATUS, STATUSES } from "../utils/labels";

/** Graphique en anneau en SVG, sans bibliothèque supplémentaire. */
export function StatusChart({ stats }: { stats: TaskStats }) {
  let offset = 0;
  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row sm:justify-center xl:flex-col">
      <div className="relative h-44 w-44">
        <svg viewBox="0 0 42 42" className="h-full w-full -rotate-90" role="img" aria-label="Tasks by status">
          <circle cx="21" cy="21" r="15.915" fill="none" stroke="#f1f5f9" strokeWidth="5" />
          {STATUSES.map((s) => {
            const share = stats.total ? (stats[s] * 100) / stats.total : 0;
            const segment = share > 0 && (
              <circle key={s} cx="21" cy="21" r="15.915" fill="none" stroke={STATUS[s].color} strokeWidth="5"
                strokeDasharray={`${share} ${100 - share}`} strokeDashoffset={-offset} />
            );
            offset += share;
            return segment;
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-semibold">{stats.total}</span>
          <span className="text-xs text-slate-500">{stats.total === 1 ? "task" : "tasks"}</span>
        </div>
      </div>
      <ul className="w-full max-w-52 space-y-2">
        {STATUSES.map((s) => (
          <li key={s} className="flex items-center gap-2 text-sm">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: STATUS[s].color }} />
            <span className="text-slate-600">{STATUS[s].label}</span>
            <span className="ml-auto font-medium">{stats[s]}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
