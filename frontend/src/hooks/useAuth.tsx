import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import axios from "axios";
import { authApi, errorMessage, SESSION_EXPIRED } from "../services/api";
import type { User } from "../types/user";
import { useToast } from "./useToast";

interface Auth {
  /** undefined : vérification en cours ; null : non connecté */
  user: User | null | undefined;
  error?: string;
  setUser: (user: User | null) => void;
  refresh: () => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<Auth | null>(null);

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside AuthProvider");
  return value;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>();
  const [error, setError] = useState<string>();
  const notify = useToast();

  const refresh = useCallback(() => {
    setError(undefined);
    authApi.me().then(setUser).catch((e) => {
      if (axios.isAxiosError(e) && e.response?.status === 401) setUser(null);
      else setError(errorMessage(e));
    });
  }, []);

  useEffect(() => {
    refresh();
    // Si un autre onglet a changé de compte, on resynchronise au retour sur la page
    window.addEventListener("focus", refresh);
    return () => window.removeEventListener("focus", refresh);
  }, [refresh]);

  useEffect(() => {
    const expired = () => {
      if (user) notify("error", "Your session has ended. Please sign in again.");
      setUser(null);
    };
    window.addEventListener(SESSION_EXPIRED, expired);
    return () => window.removeEventListener(SESSION_EXPIRED, expired);
  }, [user, notify]);

  async function logout() {
    try {
      await authApi.logout();
      setUser(null);
      notify("success", "Signed out");
    } catch (e) {
      notify("error", errorMessage(e));
    }
  }

  return <AuthContext.Provider value={{ user, error, setUser, refresh, logout }}>{children}</AuthContext.Provider>;
}
