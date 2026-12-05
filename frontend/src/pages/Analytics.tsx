import { AlertTriangle, Download, Flag, Percent } from "lucide-react";
import { EmptyState, ErrorState, Loading } from "../components/States";
import { StatusChart } from "../components/StatusChart";
import { useAsync } from "../hooks/useAsync";
import { taskApi } from "../services/api";
import { downloadCsv } from "../utils/csv";
import { addDays, isoDay } from "../utils/dates";
import { isOverdue } from "../utils/format";
import { PRIORITIES, PRIORITY } from "../utils/labels";

const weekday = new Intl.DateTimeFormat("en-GB", { weekday: "short" });

export function Analytics() {
  const { data, error, reload } = useAsync((signal) => Promise.all([taskApi.stats(signal), taskApi.list({}, signal)]), "analytics");
  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (!data) return <Loading />;
  const [stats, tasks] = data;
  if (!stats.total) return <EmptyState title="Nothing to analyse yet" text="Add a few tasks and your statistics will appear here." />;

  const days = Array.from({ length: 7 }, (_, i) => addDays(new Date(), i - 6));
  const created = days.map((d) => tasks.filter((t) => isoDay(new Date(t.created_at)) === isoDay(d)).length);
  const max = Math.max(1, ...created);
  const high = tasks.filter((t) => t.priority === "high" && t.status !== "completed").length;
  const kpis = [
    { label: "Completion rate", value: `${stats.progress}%`, icon: Percent, tone: "bg-emerald-50 text-emerald-600" },
    { label: "Overdue tasks", value: tasks.filter(isOverdue).length, icon: AlertTriangle, tone: "bg-rose-50 text-rose-600" },
    { label: "Open high priority", value: high, icon: Flag, tone: "bg-amber-50 text-amber-600" },
  ];

  return (
    <div className="animate-enter space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-500">Based on your {stats.total} {stats.total === 1 ? "task" : "tasks"}.</p>
        <button className="btn-secondary" onClick={() => downloadCsv(tasks)}><Download className="h-4 w-4" /> Export CSV</button>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {kpis.map(({ label, value, icon: Icon, tone }) => (
          <div key={label} className="card flex items-center gap-4 p-5"><span className={`rounded-xl p-3 ${tone}`}><Icon className="h-6 w-6" /></span><div><p className="text-2xl font-semibold">{value}</p><p className="text-sm text-slate-500">{label}</p></div></div>
        ))}
      </div>
      <div className="grid gap-6 xl:grid-cols-3">
        <section className="card p-5 xl:col-span-2">
          <h2 className="font-semibold">Tasks created in the last 7 days</h2>
          <div className="mt-6 flex h-52 items-end gap-2 sm:gap-4">
            {days.map((d, i) => (
              <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                <span className="text-xs font-semibold">{created[i]}</span>
                <div className="w-full max-w-12 rounded-t-lg bg-gradient-to-t from-indigo-600 to-violet-400 transition-all duration-700" style={{ height: `${(created[i] / max) * 75}%`, minHeight: 3 }} />
                <span className="text-xs text-slate-500">{weekday.format(d)}</span>
              </div>
            ))}
          </div>
        </section>
        <section className="card p-5"><h2 className="mb-5 font-semibold">Status distribution</h2><StatusChart stats={stats} /></section>
      </div>
      <section className="card p-5">
        <h2 className="mb-4 font-semibold">Completion by priority</h2>
        <div className="space-y-4">
          {[...PRIORITIES].reverse().map((p) => {
            const all = tasks.filter((t) => t.priority === p);
            const done = all.filter((t) => t.status === "completed").length;
            const rate = all.length ? Math.round((done * 100) / all.length) : 0;
            return (
              <div key={p}>
                <div className="mb-1.5 flex justify-between text-sm"><span className="font-medium">{PRIORITY[p].label}</span><span className="text-slate-500">{done} / {all.length} done · {rate}%</span></div>
                <div className="h-2.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-emerald-500" style={{ width: `${rate}%` }} /></div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
