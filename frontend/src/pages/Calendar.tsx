import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { PriorityBadge, StatusBadge } from "../components/Badges";
import { ErrorState, Loading } from "../components/States";
import { useAsync } from "../hooks/useAsync";
import { taskApi } from "../services/api";
import { formatDate } from "../utils/format";
import { addDays, isoDay } from "../utils/dates";
import { STATUS } from "../utils/labels";

const monthName = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric" });

export function Calendar() {
  const now = new Date();
  const [month, setMonth] = useState(new Date(now.getFullYear(), now.getMonth(), 1));
  const [selected, setSelected] = useState(isoDay(now));
  const { data, error, reload } = useAsync((signal) => taskApi.list({}, signal), "calendar");
  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (!data) return <Loading />;

  const start = addDays(month, -((month.getDay() + 6) % 7)); // semaine commençant le lundi
  const days = Array.from({ length: 42 }, (_, i) => addDays(start, i));
  const on = (day: string) => data.filter((t) => t.due_date === day);
  const move = (n: number) => setMonth(new Date(month.getFullYear(), month.getMonth() + n, 1));

  return (
    <div className="animate-enter space-y-4">
      <section className="card overflow-hidden">
        <div className="flex items-center gap-2 p-4">
          <h2 className="mr-auto text-lg font-semibold">{monthName.format(month)}</h2>
          <button className="btn-secondary" onClick={() => { setMonth(new Date(now.getFullYear(), now.getMonth(), 1)); setSelected(isoDay(now)); }}>Today</button>
          <button className="icon-btn" onClick={() => move(-1)} aria-label="Previous month"><ChevronLeft className="h-5 w-5" /></button>
          <button className="icon-btn" onClick={() => move(1)} aria-label="Next month"><ChevronRight className="h-5 w-5" /></button>
        </div>
        <div className="grid grid-cols-7 border-t border-slate-100 bg-slate-50 text-center text-xs font-medium text-slate-500">
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => <div key={d} className="py-2">{d}</div>)}
        </div>
        <div className="grid grid-cols-7">
          {days.map((d) => {
            const key = isoDay(d);
            const list = on(key);
            const inside = d.getMonth() === month.getMonth();
            return (
              <button key={key} onClick={() => setSelected(key)} aria-pressed={selected === key} aria-label={`${formatDate(key)}, ${list.length} tasks`}
                className={`flex min-h-16 min-w-0 flex-col items-stretch gap-1 border-r border-t border-slate-100 p-1.5 text-left transition hover:bg-indigo-50/50 md:min-h-28 ${inside ? "" : "bg-slate-50/60 text-slate-300"} ${selected === key ? "bg-indigo-50 ring-2 ring-inset ring-indigo-500" : ""}`}>
                <span className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium ${key === isoDay(now) ? "bg-indigo-600 text-white" : ""}`}>{d.getDate()}</span>
                {list.slice(0, 2).map((t) => <span key={t.id} className={`hidden truncate rounded px-1.5 py-0.5 text-[11px] ring-1 ring-inset md:block ${STATUS[t.status].badge}`}>{t.title}</span>)}
                {list.length > 2 && <span className="hidden text-[11px] text-slate-500 md:block">+{list.length - 2} more</span>}
                {list.length > 0 && <span className="mx-auto rounded-full bg-indigo-600 px-1.5 text-[10px] text-white md:hidden">{list.length}</span>}
              </button>
            );
          })}
        </div>
      </section>
      <section className="card p-5" aria-label="Selected day">
        <h2 className="mb-2 font-semibold">Due on {formatDate(selected)}</h2>
        {on(selected).length === 0 ? <p className="py-4 text-sm text-slate-500">Nothing due on this day.</p> : (
          <ul className="divide-y divide-slate-100">
            {on(selected).map((t) => (
              <li key={t.id}><Link to={`/tasks/${t.id}`} className="flex flex-wrap items-center gap-2 py-3 hover:text-indigo-600"><span className="min-w-0 flex-1 truncate text-sm font-medium">{t.title}</span><PriorityBadge priority={t.priority} /><StatusBadge status={t.status} /></Link></li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
