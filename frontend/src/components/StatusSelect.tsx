import type { Task, TaskStatus } from "../types/task";
import { STATUS, STATUSES } from "../utils/labels";

export function StatusSelect({ task, onChange }: { task: Task; onChange: (task: Task, status: TaskStatus) => void }) {
  return (
    <select
      aria-label={`Status of ${task.title}`}
      value={task.status}
      onChange={(e) => onChange(task, e.target.value as TaskStatus)}
      className={`cursor-pointer rounded-full border-0 py-1 pl-3 pr-2 text-xs font-medium ring-1 ring-inset outline-none focus:ring-2 ${STATUS[task.status].badge}`}
    >
      {STATUSES.map((s) => <option key={s} value={s}>{STATUS[s].label}</option>)}
    </select>
  );
}
