import { CheckCheck } from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";
import { errorMessage } from "../services/api";

interface Props { title: string; subtitle: string; submitLabel: string; footer: ReactNode; children: ReactNode; onSubmit: () => Promise<void> }

export function AuthCard({ title, subtitle, submitLabel, footer, children, onSubmit }: Props) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await onSubmit();
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  }

  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <section className="hidden flex-col justify-between bg-gradient-to-br from-indigo-600 to-violet-600 p-12 text-white lg:flex">
        <p className="flex items-center gap-2.5 text-lg font-semibold"><span className="rounded-lg bg-white/15 p-1.5"><CheckCheck className="h-5 w-5" /></span>TaskFlow</p>
        <div>
          <h2 className="max-w-md text-4xl font-semibold leading-tight">Organize your work, one task at a time.</h2>
          <p className="mt-4 max-w-sm text-indigo-100">A private workspace with your own tasks, deadlines and progress.</p>
        </div>
        <p className="text-sm text-indigo-200">Cloud Computing project</p>
      </section>
      <section className="flex items-center justify-center p-4 sm:p-8">
        <form onSubmit={submit} className="card w-full max-w-md animate-enter space-y-4 p-6 sm:p-8">
          <div>
            <p className="mb-4 flex items-center gap-2 font-semibold text-indigo-600 lg:hidden"><CheckCheck className="h-5 w-5" />TaskFlow</p>
            <h1 className="text-2xl font-semibold">{title}</h1>
            <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
          </div>
          {error && <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
          {children}
          <button type="submit" className="btn-primary w-full" disabled={busy}>{busy ? "Please wait…" : submitLabel}</button>
          <p className="text-center text-sm text-slate-500">{footer}</p>
        </form>
      </section>
    </main>
  );
}
