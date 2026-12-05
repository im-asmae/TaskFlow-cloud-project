import { useParams } from "react-router-dom";
import { ErrorState, Loading } from "../components/States";
import { TaskForm } from "../components/TaskForm";
import { useAsync } from "../hooks/useAsync";
import { taskApi } from "../services/api";

export function EditTask() {
  const { id = "" } = useParams();
  const { data: task, error, reload } = useAsync((signal) => taskApi.get(id, signal), id);
  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (!task) return <Loading />;
  return (
    <div className="mx-auto max-w-3xl animate-enter">
      <TaskForm key={task.id} initial={task} submitLabel="Save changes" onSubmit={(data) => taskApi.update(task.id, data)} />
    </div>
  );
}
