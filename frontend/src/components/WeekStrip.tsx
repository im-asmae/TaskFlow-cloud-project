import { Link } from "react-router-dom";
import type { Task } from "../types/task";
import { addDays, isoDay } from "../utils/dates";

const weekday = new Intl.DateTimeFormat("en-GB", { weekday: "short" });

export function WeekStrip({ tasks }: { tasks: Task[] }) {
  const days = Array.from({ length: 7 }, (_, i) => addDays(new Date(), i));
  return (
    <section className="card p-5">
      <div className="mb-4 flex items-center justify-between"><h2 className="font-semibold">Next 7 days</h2><Link to="/calendar" className="text-sm font-medium text-indigo-600 hover:underline">Open calendar</Link></div>
      <div className="grid grid-cols-7 gap-1 sm:gap-3">
        {days.map((d, i) => {
          const n = tasks.filter((t) => t.status !== "completed" && t.due_date === isoDay(d)).length;
          return (
            <div key={i} className={`flex flex-col items-center rounded-xl py-3 ${i === 0 ? "bg-indigo-600 text-white" : "bg-slate-50"}`}>
              <span className="text-xs opacity-70">{weekday.format(d)}</span>
              <span className="text-lg font-semibold">{d.getDate()}</span>
              <span className={`mt-1 flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[11px] font-semibold ${n ? (i === 0 ? "bg-white text-indigo-700" : "bg-indigo-100 text-indigo-700") : "opacity-40"}`} aria-label={`${n} tasks due`}>{n}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
