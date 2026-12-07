import { useState } from "react";
import { Link } from "react-router-dom";
import { AuthCard } from "../components/AuthCard";
import { Field } from "../components/Field";
import { useAuth } from "../hooks/useAuth";
import { authApi } from "../services/api";

export function Login() {
  const { setUser } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Une fois l'utilisateur défini, PublicOnlyRoute redirige vers son tableau de bord
  return (
    <AuthCard
      title="Welcome back to TaskFlow!"
      subtitle="Sign in to your workspace. Securely manage your tasks in one place."
      submitLabel="Sign in"
      onSubmit={async () =>
        setUser(await authApi.login(email.trim(), password))
      }
      footer={
        <>
          No account?{" "}
          <Link
            to="/register"
            className="font-medium text-indigo-600 hover:underline"
          >
            Create one
          </Link>
        </>
      }
    >
      <Field
        label="Email"
        id="email"
        type="email"
        autoComplete="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <Field
        label="Password"
        id="password"
        type="password"
        autoComplete="current-password"
        required
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
    </AuthCard>
  );
}
