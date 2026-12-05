import { Plus, Zap } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useToast } from "../hooks/useToast";
import { errorMessage, taskApi } from "../services/api";
import type { TaskPriority } from "../types/task";
import { isoDay } from "../utils/dates";
import { PRIORITIES, PRIORITY } from "../utils/labels";

export function QuickAdd({ onAdded }: { onAdded: () => void }) {
  const notify = useToast();
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<TaskPriority>("medium");
  const [due, setDue] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setBusy(true);
    try {
      await taskApi.create({ title: title.trim(), description: null, status: "pending", priority, due_date: due || null });
      notify("success", "Task added");
      setTitle("");
      setDue("");
      onAdded();
    } catch (err) {
      notify("error", errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="card flex flex-col gap-3 p-4 md:flex-row md:items-center">
      <span className="hidden rounded-lg bg-indigo-50 p-2 text-indigo-600 md:block"><Zap className="h-5 w-5" /></span>
      <input className="field flex-1" aria-label="Quick task title" placeholder="Quick add: what needs to be done?" maxLength={150} value={title} onChange={(e) => setTitle(e.target.value)} />
      <div className="grid grid-cols-2 gap-3">
        <select className="field" aria-label="Quick task priority" value={priority} onChange={(e) => setPriority(e.target.value as TaskPriority)}>
          {PRIORITIES.map((p) => <option key={p} value={p}>{PRIORITY[p].label}</option>)}
        </select>
        <input type="date" className="field" aria-label="Quick task due date" min={isoDay(new Date())} value={due} onChange={(e) => setDue(e.target.value)} />
      </div>
      <button className="btn-primary" disabled={busy || !title.trim()}><Plus className="h-4 w-4" /> Add</button>
    </form>
  );
}
