import axios from "axios";
import { emitTasksChanged } from "./events";
import type { User } from "../types/user";
import type { Task, TaskInput, TaskQuery, TaskStats } from "../types/task";

// Le jeton est dans un cookie HttpOnly : le navigateur l'envoie seul, JavaScript ne peut pas le lire
const api = axios.create({ baseURL: "/api", timeout: 10000 });

export const SESSION_EXPIRED = "taskflow:session-expired";

// Après toute écriture réussie, la barre latérale actualise ses chiffres
api.interceptors.response.use(
  (response) => {
    if (response.config.method !== "get" && response.config.url?.startsWith("/tasks")) emitTasksChanged();
    return response;
  },
  (error) => {
    if (error.response?.status === 401 && error.config?.url !== "/auth/login") {
      window.dispatchEvent(new Event(SESSION_EXPIRED));
    }
    return Promise.reject(error);
  },
);

export const authApi = {
  me: () => api.get<User>("/auth/me").then((r) => r.data),
  login: (email: string, password: string) => api.post<User>("/auth/login", { email, password }).then((r) => r.data),
  register: (full_name: string, email: string, password: string) =>
    api.post<User>("/auth/register", { full_name, email, password }).then((r) => r.data),
  logout: () => api.post("/auth/logout"),
  updateProfile: (data: { full_name: string; email: string; current_password: string | null }) =>
    api.patch<User>("/auth/me", data).then((r) => r.data),
  changePassword: (current_password: string, new_password: string) =>
    api.put("/auth/password", { current_password, new_password }),
};

export const taskApi = {
  list: (params: TaskQuery = {}, signal?: AbortSignal) =>
    api.get<Task[]>("/tasks", { params, signal }).then((r) => r.data),
  get: (id: string, signal?: AbortSignal) => api.get<Task>(`/tasks/${id}`, { signal }).then((r) => r.data),
  stats: (signal?: AbortSignal) => api.get<TaskStats>("/tasks/stats", { signal }).then((r) => r.data),
  create: (data: TaskInput) => api.post<Task>("/tasks", data).then((r) => r.data),
  update: (id: number, data: Partial<TaskInput>) => api.patch<Task>(`/tasks/${id}`, data).then((r) => r.data),
  remove: (id: number) => api.delete(`/tasks/${id}`),
};

export function errorMessage(error: unknown): string {
  if (!axios.isAxiosError(error)) return error instanceof Error && error.message === "mismatch" ? "Passwords do not match." : "Something went wrong.";
  if (!error.response) return "Cannot reach the server. Check that the API is running.";
  const detail = error.response.data?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) return detail.map((d) => `${d.loc?.[d.loc.length - 1] ?? "field"}: ${d.msg}`).join(", ");
  return `Request failed (${error.response.status}). Check that the API is running.`;
}
