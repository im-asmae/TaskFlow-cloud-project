import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "../hooks/useToast";
import { errorMessage } from "../services/api";
import type { Task, TaskInput } from "../types/task";
import { PRIORITIES, PRIORITY, STATUS, STATUSES } from "../utils/labels";

interface Props { initial?: Task; submitLabel: string; onSubmit: (data: TaskInput) => Promise<Task> }

export function TaskForm({ initial, submitLabel, onSubmit }: Props) {
  const navigate = useNavigate();
  const notify = useToast();
  const [form, setForm] = useState({
    title: initial?.title ?? "",
    description: initial?.description ?? "",
    status: initial?.status ?? "pending",
    priority: initial?.priority ?? "medium",
    due_date: initial?.due_date ?? "",
  } as { title: string; description: string; status: TaskInput["status"]; priority: TaskInput["priority"]; due_date: string });
  const [touched, setTouched] = useState(false);
  const [saving, setSaving] = useState(false);
  const titleError = !form.title.trim() ? "Title is required." : form.title.trim().length > 150 ? "Maximum 150 characters." : "";

  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => setForm((f) => ({ ...f, [key]: value }));

  async function submit(e: FormEvent) {
    e.preventDefault();
    setTouched(true);
    if (titleError) return;
    setSaving(true);
    try {
      const task = await onSubmit({
        ...form,
        title: form.title.trim(),
        description: form.description.trim() || null,
        due_date: form.due_date || null,
      });
      notify("success", initial ? "Task updated" : "Task created");
      navigate(`/tasks/${task.id}`);
    } catch (err) {
      notify("error", errorMessage(err));
      setSaving(false);
    }
  }

  const label = "mb-1.5 block text-sm font-medium text-slate-700";
  return (
    <form onSubmit={submit} noValidate className="card space-y-5 p-5 sm:p-6">
      <div>
        <label htmlFor="title" className={label}>Title *</label>
        <input id="title" className="field" value={form.title} maxLength={150} placeholder="What needs to be done?"
          aria-invalid={touched && !!titleError} onChange={(e) => set("title", e.target.value)} />
        {touched && titleError && <p className="mt-1 text-sm text-rose-600">{titleError}</p>}
      </div>
      <div>
        <label htmlFor="description" className={label}>Description</label>
        <textarea id="description" className="field min-h-32" maxLength={5000} value={form.description}
          placeholder="Add more details…" onChange={(e) => set("description", e.target.value)} />
        <p className="mt-1 text-right text-xs text-slate-400">{form.description.length} / 5000</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="status" className={label}>Status</label>
          <select id="status" className="field" value={form.status} onChange={(e) => set("status", e.target.value as TaskInput["status"])}>
            {STATUSES.map((s) => <option key={s} value={s}>{STATUS[s].label}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="priority" className={label}>Priority</label>
          <select id="priority" className="field" value={form.priority} onChange={(e) => set("priority", e.target.value as TaskInput["priority"])}>
            {PRIORITIES.map((p) => <option key={p} value={p}>{PRIORITY[p].label}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="due_date" className={label}>Due date</label>
          <input id="due_date" type="date" className="field" value={form.due_date} onChange={(e) => set("due_date", e.target.value)} />
        </div>
      </div>
      <div className="flex justify-end gap-2 border-t border-slate-100 pt-5">
        <button type="button" className="btn-secondary" onClick={() => navigate(-1)}>Cancel</button>
        <button type="submit" className="btn-primary" disabled={saving}>{saving ? "Saving…" : submitLabel}</button>
      </div>
    </form>
  );
}
