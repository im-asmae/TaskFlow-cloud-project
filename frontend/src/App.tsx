import { BrowserRouter, Route, Routes } from "react-router-dom";
import { ProtectedRoute, PublicOnlyRoute } from "./components/RouteGuards";
import { AuthProvider } from "./hooks/useAuth";
import { ToastProvider } from "./hooks/useToast";
import { AppLayout } from "./layouts/AppLayout";
import { Analytics } from "./pages/Analytics";
import { Calendar } from "./pages/Calendar";
import { CreateTask } from "./pages/CreateTask";
import { Dashboard } from "./pages/Dashboard";
import { EditTask } from "./pages/EditTask";
import { Login } from "./pages/Login";
import { Profile } from "./pages/Profile";
import { Register } from "./pages/Register";
import { NotFound } from "./pages/NotFound";
import { TaskDetails } from "./pages/TaskDetails";
import { Tasks } from "./pages/Tasks";

export default function App() {
  return (
    <ToastProvider>
      {/* Mises à jour synchrones : les filtres de l'URL pilotent directement les champs */}
      <BrowserRouter useTransitions={false}>
        <AuthProvider>
        <Routes>
          <Route element={<PublicOnlyRoute />}>
            <Route path="login" element={<Login />} />
            <Route path="register" element={<Register />} />
          </Route>
          <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="profile" element={<Profile />} />
            <Route path="calendar" element={<Calendar />} />
            <Route path="analytics" element={<Analytics />} />
            <Route index element={<Dashboard />} />
            <Route path="tasks" element={<Tasks />} />
            <Route path="tasks/new" element={<CreateTask />} />
            <Route path="tasks/:id" element={<TaskDetails />} />
            <Route path="tasks/:id/edit" element={<EditTask />} />
            <Route path="*" element={<NotFound />} />
          </Route>
          </Route>
        </Routes>
        </AuthProvider>
      </BrowserRouter>
    </ToastProvider>
  );
}
