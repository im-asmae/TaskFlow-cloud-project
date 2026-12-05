import { AlertTriangle, Inbox, RotateCw } from "lucide-react";
import type { ReactNode } from "react";

/** Squelette animé affiché pendant le chargement. */
export const Loading = () => (
  <div role="status" className="space-y-4">
    <span className="sr-only">Loading…</span>
    <div className="skeleton h-32" />
    <div className="grid gap-4 sm:grid-cols-3">{[0, 1, 2].map((i) => <div key={i} className="skeleton h-24" />)}</div>
    <div className="skeleton h-64" />
  </div>
);

export const ErrorState = ({ message, onRetry }: { message: string; onRetry: () => void }) => (
  <div role="alert" className="card flex flex-col items-center gap-3 p-12 text-center">
    <AlertTriangle className="h-8 w-8 text-rose-500" />
    <p className="text-sm text-slate-600">{message}</p>
    <button className="btn-secondary" onClick={onRetry}><RotateCw className="h-4 w-4" /> Try again</button>
  </div>
);

export const EmptyState = ({ title, text, action }: { title: string; text: string; action?: ReactNode }) => (
  <div className="card flex flex-col items-center gap-2 p-12 text-center">
    <div className="rounded-full bg-indigo-50 p-3"><Inbox className="h-6 w-6 text-indigo-600" /></div>
    <h3 className="font-semibold">{title}</h3>
    <p className="mb-2 max-w-sm text-sm text-slate-500">{text}</p>
    {action}
  </div>
);
