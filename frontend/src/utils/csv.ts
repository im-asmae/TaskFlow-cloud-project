import type { Task } from "../types/task";
import { isoDay } from "./dates";
import { PRIORITY, STATUS } from "./labels";

/** Les cellules commençant par = + - @ sont neutralisées (injection de formules dans Excel). */
const cell = (value: string) => `"${(/^[=+\-@\t\r]/.test(value) ? `'${value}` : value).replace(/"/g, '""')}"`;

export function downloadCsv(tasks: Task[]) {
  const rows = [["Title", "Description", "Status", "Priority", "Due date", "Created"],
    ...tasks.map((t) => [t.title, t.description ?? "", STATUS[t.status].label, PRIORITY[t.priority].label, t.due_date ?? "", isoDay(new Date(t.created_at))])];
  const blob = new Blob(["﻿" + rows.map((r) => r.map(cell).join(";")).join("\r\n")], { type: "text/csv;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `taskflow-${isoDay(new Date())}.csv`;
  link.click();
  URL.revokeObjectURL(link.href);
}
