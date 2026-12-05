import { AlertTriangle, ArrowRight, CalendarClock, CheckCircle2, Clock, ListTodo, LoaderCircle, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { PriorityBadge, StatusBadge } from "../components/Badges";
import { ProgressRing } from "../components/ProgressRing";
import { EmptyState, ErrorState, Loading } from "../components/States";
import { StatusChart } from "../components/StatusChart";
import { FocusSection } from "../components/FocusSection";
import { QuickAdd } from "../components/QuickAdd";
import { WeekStrip } from "../components/WeekStrip";
import { useAsync } from "../hooks/useAsync";
import { useAuth } from "../hooks/useAuth";
import { useTaskActions } from "../hooks/useTaskActions";
import { taskApi } from "../services/api";
import { daysUntil, dueLabel, formatDate, isOverdue } from "../utils/format";
import { PRIORITIES, PRIORITY } from "../utils/labels";

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
};
const BAR = { low: "bg-slate-400", medium: "bg-sky-500", high: "bg-rose-500" };
const today = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long" });

export function Dashboard() {
  const { data, error, reload } = useAsync(
    (signal) => Promise.all([taskApi.stats(signal), taskApi.list({}, signal)]), "dashboard");

  const actions = useTaskActions(reload);
  const { user } = useAuth();

  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (!data) return <Loading />;
  const [stats, tasks] = data;

  const open = tasks.filter((t) => t.status !== "completed");
  const overdue = open.filter(isOverdue).length;
  const dueSoon = open.filter((t) => t.due_date && daysUntil(t.due_date) >= 0 && daysUntil(t.due_date) <= 7).length;
  const deadlines = open.filter((t) => t.due_date).sort((a, b) => a.due_date!.localeCompare(b.due_date!)).slice(0, 5);
  const share = (n: number) => (stats.total ? Math.round((n * 100) / stats.total) : 0);

  const cards = [
    { label: "Total tasks", value: stats.total, hint: `${open.length} still open`, icon: ListTodo, tone: "bg-slate-100 text-slate-600", to: "/tasks" },
    { label: "Pending", value: stats.pending, hint: `${share(stats.pending)}% of all tasks`, icon: Clock, tone: "bg-amber-50 text-amber-600", to: "/tasks?status=pending" },
    { label: "In Progress", value: stats.in_progress, hint: `${share(stats.in_progress)}% of all tasks`, icon: LoaderCircle, tone: "bg-indigo-50 text-indigo-600", to: "/tasks?status=in_progress" },
    { label: "Completed", value: stats.completed, hint: `${share(stats.completed)}% of all tasks`, icon: CheckCircle2, tone: "bg-emerald-50 text-emerald-600", to: "/tasks?status=completed" },
  ];

  return (
    <div className="animate-enter space-y-6">
      <section className="flex flex-col gap-6 overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 p-6 text-white shadow-lg shadow-indigo-200 sm:flex-row sm:items-center sm:p-8">
        <div className="flex-1">
          <p className="text-sm text-indigo-100">{greeting()}, {user?.full_name.split(" ")[0]} · {today.format(new Date())}</p>
          <h2 className="mt-1 text-2xl font-semibold sm:text-3xl">
            {stats.total === 0 ? "Welcome to TaskFlow" : open.length === 0 ? "All tasks completed" : `You have ${open.length} open ${open.length === 1 ? "task" : "tasks"}`}
          </h2>
          <p className="mt-2 text-sm text-indigo-100">{stats.completed} of {stats.total} tasks completed</p>
          <div className="mt-4 flex flex-wrap gap-2 text-xs font-medium">
            <span className="flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5"><AlertTriangle className="h-3.5 w-3.5" />{overdue} overdue</span>
            <span className="flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5"><CalendarClock className="h-3.5 w-3.5" />{dueSoon} due within 7 days</span>
          </div>
        </div>
        <ProgressRing value={stats.progress} />
      </section>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map(({ label, value, hint, icon: Icon, tone, to }) => (
          <Link key={label} to={to} className="card group p-5 transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md">
            <div className="mb-4 flex items-center justify-between">
              <span className={`inline-flex rounded-lg p-2 ${tone}`}><Icon className="h-5 w-5" /></span>
              <ArrowRight className="h-4 w-4 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-indigo-500" />
            </div>
            <p className="text-3xl font-semibold tabular-nums">{value}</p>
            <p className="text-sm font-medium text-slate-700">{label}</p>
            <p className="mt-0.5 text-xs text-slate-400">{hint}</p>
          </Link>
        ))}
      </div>

      <QuickAdd onAdded={reload} />
      <FocusSection tasks={tasks} onComplete={(t) => actions.changeStatus(t, "completed")} />
      {stats.total > 0 && <WeekStrip tasks={tasks} />}

      {stats.total === 0 ? (
        <>
          <section className="grid gap-4 md:grid-cols-3" aria-label="Getting started">
            {[["1", "Add a task", "Use quick add above, or the full form with a description."],
              ["2", "Follow your progress", "Move tasks on the board from Pending to Completed."],
              ["3", "Plan and analyse", "Check deadlines in the calendar and your results in analytics."]].map(([n, t, d]) => (
              <div key={n} className="card p-5"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-600 text-sm font-semibold text-white">{n}</span><h3 className="mt-3 font-semibold">{t}</h3><p className="mt-1 text-sm text-slate-500">{d}</p></div>
            ))}
          </section>
          <EmptyState title="No tasks yet" text="Create your first task to start tracking your progress."
            action={<Link to="/tasks/new" className="btn-primary"><Plus className="h-4 w-4" /> Create task</Link>} />
        </>
      ) : (
        <div className="grid gap-6 xl:grid-cols-3">
          <section className="card p-5">
            <h2 className="mb-5 font-semibold">Tasks by status</h2>
            <StatusChart stats={stats} />
          </section>
          <section className="card p-5 xl:col-span-2">
            <h2 className="mb-2 font-semibold">Upcoming deadlines</h2>
            {deadlines.length === 0 ? <p className="py-8 text-center text-sm text-slate-500">No open task has a due date.</p> : (
              <ul className="divide-y divide-slate-100">
                {deadlines.map((t) => (
                  <li key={t.id}>
                    <Link to={`/tasks/${t.id}`} className="flex flex-wrap items-center gap-2 py-3 hover:text-indigo-600">
                      <div className="min-w-0 flex-1 basis-40">
                        <p className="truncate text-sm font-medium">{t.title}</p>
                        <p className="text-xs text-slate-500">{formatDate(t.due_date)}</p>
                      </div>
                      <PriorityBadge priority={t.priority} />
                      <span className={`w-24 text-right text-xs font-medium ${isOverdue(t) ? "text-rose-600" : "text-slate-500"}`}>{dueLabel(t.due_date!)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section className="card p-5">
            <h2 className="mb-4 font-semibold">Open tasks by priority</h2>
            <div className="space-y-4">
              {[...PRIORITIES].reverse().map((p) => {
                const n = open.filter((t) => t.priority === p).length;
                return (
                  <Link key={p} to={`/tasks?priority=${p}`} className="block">
                    <div className="mb-1.5 flex justify-between text-sm"><span className="text-slate-600">{PRIORITY[p].label}</span><span className="font-medium">{n}</span></div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                      <div className={`h-full rounded-full transition-all duration-700 ${BAR[p]}`} style={{ width: `${open.length ? (n * 100) / open.length : 0}%` }} />
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
          <section className="card p-5 xl:col-span-2">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="font-semibold">Recent tasks</h2>
              <Link to="/tasks" className="flex items-center gap-1 text-sm font-medium text-indigo-600 hover:underline">View all <ArrowRight className="h-4 w-4" /></Link>
            </div>
            <ul className="divide-y divide-slate-100">
              {tasks.slice(0, 5).map((t) => (
                <li key={t.id}>
                  <Link to={`/tasks/${t.id}`} className="flex items-center gap-3 py-3 hover:text-indigo-600">
                    <p className="min-w-0 flex-1 truncate text-sm font-medium">{t.title}</p>
                    <StatusBadge status={t.status} />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}
    </div>
  );
}
