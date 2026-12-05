import { CheckCircle2, X, XCircle } from "lucide-react";
import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";

type Kind = "success" | "error";
interface Toast { id: number; kind: Kind; message: string }

const ToastContext = createContext<(kind: Kind, message: string) => void>(() => {});
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(0);
  const dismiss = (id: number) => setToasts((all) => all.filter((t) => t.id !== id));
  const notify = useCallback((kind: Kind, message: string) => {
    const id = ++nextId.current;
    setToasts((all) => [...all, { id, kind, message }]);
    setTimeout(() => dismiss(id), 4000);
  }, []);

  return (
    <ToastContext.Provider value={notify}>
      {children}
      <div aria-live="polite" className="fixed inset-x-4 bottom-4 z-50 flex flex-col items-end gap-2">
        {toasts.map((t) => (
          <div key={t.id} className="card flex w-full max-w-sm animate-enter items-center gap-3 p-3 text-sm shadow-lg">
            {t.kind === "success"
              ? <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" />
              : <XCircle className="h-5 w-5 shrink-0 text-rose-500" />}
            <span className="flex-1">{t.message}</span>
            <button className="icon-btn !p-1" aria-label="Dismiss" onClick={() => dismiss(t.id)}><X className="h-4 w-4" /></button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
