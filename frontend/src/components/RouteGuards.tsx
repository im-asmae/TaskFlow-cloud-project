import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { ErrorState, Loading } from "./States";

function Pending() {
  const { error, refresh } = useAuth();
  return <div className="mx-auto max-w-3xl p-6">{error ? <ErrorState message={error} onRetry={refresh} /> : <Loading />}</div>;
}

export function ProtectedRoute() {
  const { user } = useAuth();
  if (user === undefined) return <Pending />;
  if (!user) return <Navigate to="/login" replace />;
  // La clé force la remise à zéro de l'écran si le compte change
  return <Outlet key={user.id} />;
}

export function PublicOnlyRoute() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  if (user === undefined) return <Pending />;
  if (user) return <Navigate to="/" replace />;
  return <Outlet key={pathname} />;
}
