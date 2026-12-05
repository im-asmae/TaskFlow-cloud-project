import { BarChart3, CalendarDays, CheckCheck, UserRound, LayoutDashboard, ListTodo, Menu, Plus, PlusCircle, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { SidebarSummary } from "../components/SidebarSummary";
import { UserMenu } from "../components/UserMenu";

const NAV = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/tasks", label: "All Tasks", icon: ListTodo },
  { to: "/tasks/new", label: "Create Task", icon: PlusCircle },
  { to: "/calendar", label: "Calendar", icon: CalendarDays },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/profile", label: "My Profile", icon: UserRound },
];

function title(path: string) {
  if (path === "/") return "Dashboard";
  if (path === "/calendar") return "Calendar";
  if (path === "/analytics") return "Analytics";
  if (path === "/profile") return "My Profile";
  if (path === "/tasks") return "All Tasks";
  if (path === "/tasks/new") return "Create Task";
  if (path.endsWith("/edit")) return "Edit Task";
  if (path.startsWith("/tasks/")) return "Task Details";
  return "Page not found";
}

export function AppLayout() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  useEffect(() => { setOpen(false); document.title = `${title(pathname)} · TaskFlow`; }, [pathname]);

  return (
    <div className="min-h-screen lg:pl-64">
      {open && <div className="fixed inset-0 z-30 bg-slate-900/30 lg:hidden" onClick={() => setOpen(false)} />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col overflow-y-auto border-r border-slate-200 bg-white p-4 transition-all lg:visible lg:translate-x-0 ${open ? "translate-x-0" : "invisible -translate-x-full"}`}>
        <div className="mb-8 flex items-center justify-between px-2">
          <Link to="/" className="flex items-center gap-2.5 text-lg font-semibold">
            <span className="rounded-lg bg-indigo-600 p-1.5 text-white"><CheckCheck className="h-5 w-5" /></span>TaskFlow
          </Link>
          <button className="icon-btn lg:hidden" onClick={() => setOpen(false)} aria-label="Close menu"><X className="h-5 w-5" /></button>
        </div>
        <nav className="space-y-1">
          {NAV.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end
              className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${isActive ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"}`}>
              <Icon className="h-4 w-4" /> {label}
            </NavLink>
          ))}
        </nav>
        <SidebarSummary />
        <UserMenu />
      </aside>

      <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-8">
        <button className="icon-btn lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu"><Menu className="h-5 w-5" /></button>
        <h1 className="text-lg font-semibold">{title(pathname)}</h1>
        {pathname !== "/tasks/new" && (
          <Link to="/tasks/new" className="btn-primary ml-auto"><Plus className="h-4 w-4" /><span className="hidden sm:inline">New task</span><span className="sr-only sm:hidden">New task</span></Link>
        )}
      </header>
      <main className="mx-auto max-w-6xl p-4 sm:p-8"><Outlet /></main>
    </div>
  );
}
