import { LogOut } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export const initials = (name: string) => name.split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();

export function UserMenu() {
  const { user, logout } = useAuth();
  if (!user) return null;
  return (
    <div className="mt-3 flex items-center gap-2 border-t border-slate-100 pt-3">
      <Link to="/profile" className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg p-1.5 hover:bg-slate-50" aria-label="My profile">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-xs font-semibold text-white">{initials(user.full_name)}</span>
        <span className="min-w-0">
          <span className="block truncate text-sm font-medium">{user.full_name}</span>
          <span className="block truncate text-xs text-slate-500">{user.email}</span>
        </span>
      </Link>
      <button className="icon-btn" onClick={logout} aria-label="Sign out" title="Sign out"><LogOut className="h-4 w-4" /></button>
    </div>
  );
}
