import { useState } from "react";
import { Link } from "react-router-dom";
import { AuthCard } from "../components/AuthCard";
import { Field } from "../components/Field";
import { useAuth } from "../hooks/useAuth";
import { authApi } from "../services/api";

export function Register() {
  const { setUser } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const set = (key: keyof typeof form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [key]: e.target.value }));

  async function submit() {
    if (form.password !== form.confirm) throw new Error("mismatch");
    setUser(await authApi.register(form.name, form.email.trim(), form.password));
  }
  const mismatch = !!form.confirm && form.password !== form.confirm;

  return (
    <AuthCard title="Create your account" subtitle="Your tasks are visible only to you." submitLabel="Create account"
      onSubmit={submit}
      footer={<>Already registered? <Link to="/login" className="font-medium text-indigo-600 hover:underline">Sign in</Link></>}>
      <Field label="Full name" id="name" autoComplete="name" required minLength={2} maxLength={100} value={form.name} onChange={set("name")} />
      <Field label="Email" id="email" type="email" autoComplete="email" required value={form.email} onChange={set("email")} />
      <Field label="Password (8 characters minimum)" id="password" type="password" autoComplete="new-password" required minLength={8} maxLength={128} value={form.password} onChange={set("password")} />
      <Field label="Confirm password" id="confirm" type="password" autoComplete="new-password" required value={form.confirm} onChange={set("confirm")} />
      {mismatch && <p className="text-sm text-rose-600">Passwords do not match.</p>}
    </AuthCard>
  );
}
