import { Trash2 } from "lucide-react";
import { useEffect, useRef } from "react";
import type { Task } from "../types/task";

interface Props { task: Task | null; busy: boolean; onCancel: () => void; onConfirm: () => void }

/** Fenêtre de confirmation basée sur <dialog> (focus et touche Échap gérés par le navigateur). */
export function ConfirmDialog({ task, busy, onCancel, onConfirm }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (task && !ref.current?.open) ref.current?.showModal();
    if (!task) ref.current?.close();
  }, [task]);

  return (
    <dialog ref={ref} onCancel={(e) => { e.preventDefault(); if (!busy) onCancel(); }}
      className="w-[calc(100%-2rem)] max-w-md rounded-xl p-6 shadow-xl backdrop:bg-slate-900/40">
      <div className="mb-3 inline-flex rounded-full bg-rose-50 p-3"><Trash2 className="h-5 w-5 text-rose-600" /></div>
      <h2 className="text-lg font-semibold">Delete this task?</h2>
      <p className="mt-1 break-words text-sm text-slate-500">“{task?.title}” will be permanently deleted.</p>
      <div className="mt-6 flex justify-end gap-2">
        <button className="btn-secondary" onClick={onCancel} disabled={busy}>Cancel</button>
        <button className="btn-danger" onClick={onConfirm} disabled={busy}>{busy ? "Deleting…" : "Delete"}</button>
      </div>
    </dialog>
  );
}
