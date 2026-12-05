import type { TaskPriority, TaskStatus } from "../types/task";
import { PRIORITY, STATUS } from "../utils/labels";

const base = "inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset";

export const StatusBadge = ({ status }: { status: TaskStatus }) =>
  <span className={`${base} ${STATUS[status].badge}`}>{STATUS[status].label}</span>;

export const PriorityBadge = ({ priority }: { priority: TaskPriority }) =>
  <span className={`${base} ${PRIORITY[priority].badge}`}>{PRIORITY[priority].label}</span>;
