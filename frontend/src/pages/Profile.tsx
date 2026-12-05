import { LogOut } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Field } from "../components/Field";
import { initials } from "../components/UserMenu";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import { authApi, errorMessage } from "../services/api";
import { formatDateTime } from "../utils/format";

export function Profile() {
  const { user, setUser, logout } = useAuth();
  const notify = useToast();
  const [name, setName] = useState(user?.full_name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [emailPassword, setEmailPassword] = useState("");
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  if (!user) return null;
  const emailChanged = email.trim().toLowerCase() !== user.email;

  async function run(e: FormEvent, action: () => Promise<void>, message: string) {
    e.preventDefault();
    try {
      await action();
      notify("success", message);
    } catch (err) {
      notify("error", errorMessage(err));
    }
  }

  const saveProfile = async () => {
    const updated = await authApi.updateProfile({ full_name: name, email: email.trim(), current_password: emailPassword || null });
    setUser(updated);
    setName(updated.full_name);
    setEmail(updated.email);
    setEmailPassword("");
  };
  const savePassword = async () => {
    await authApi.changePassword(current, next);
    setCurrent("");
    setNext("");
  };

  return (
    <div className="mx-auto max-w-3xl animate-enter space-y-6">
      <section className="card flex flex-wrap items-center gap-4 p-5 sm:p-6">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-indigo-600 text-xl font-semibold text-white">{initials(user.full_name)}</span>
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-xl font-semibold">{user.full_name}</h2>
          <p className="truncate text-sm text-slate-500">{user.email}</p>
          <p className="text-xs text-slate-400">User #{user.id} · Member since {formatDateTime(user.created_at)}</p>
        </div>
        <button className="btn-secondary" onClick={logout}><LogOut className="h-4 w-4" /> Sign out</button>
      </section>
      <form className="card space-y-4 p-5 sm:p-6" onSubmit={(e) => run(e, saveProfile, "Profile updated")}>
        <h2 className="font-semibold">Personal information</h2>
        <Field label="Full name" id="full_name" required minLength={2} maxLength={100} value={name} onChange={(e) => setName(e.target.value)} />
        <Field label="Email" id="profile_email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        {emailChanged && <Field label="Current password (required to change the email)" id="email_password" type="password" autoComplete="current-password" required value={emailPassword} onChange={(e) => setEmailPassword(e.target.value)} />}
        <div className="flex justify-end"><button className="btn-primary">Save changes</button></div>
      </form>
      <form className="card space-y-4 p-5 sm:p-6" onSubmit={(e) => run(e, savePassword, "Password changed")}>
        <h2 className="font-semibold">Change password</h2>
        <Field label="Current password" id="current_password" type="password" autoComplete="current-password" required value={current} onChange={(e) => setCurrent(e.target.value)} />
        <Field label="New password (8 characters minimum)" id="new_password" type="password" autoComplete="new-password" required minLength={8} maxLength={128} value={next} onChange={(e) => setNext(e.target.value)} />
        <div className="flex justify-end"><button className="btn-primary">Update password</button></div>
      </form>
    </div>
  );
}
