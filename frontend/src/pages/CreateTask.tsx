import { TaskForm } from "../components/TaskForm";
import { taskApi } from "../services/api";

export const CreateTask = () => (
  <div className="mx-auto max-w-3xl animate-enter"><TaskForm submitLabel="Create task" onSubmit={taskApi.create} /></div>
);
