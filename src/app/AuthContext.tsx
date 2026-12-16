import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { ensureDatabase } from "@/data/db";
import type { PublicUser, Role } from "@/data/types";
import * as auth from "@/features/auth/authService";

interface AuthValue {
  status: "loading" | "ready";
  user: PublicUser | null;
  login: (input: { email: string; password: string; role: Role }) => Promise<PublicUser>;
  register: (input: { name: string; email: string; password: string; kind?: "student" | "learner" }) => Promise<PublicUser>;
  quickLogin: (role: Role) => Promise<PublicUser>;
  logout: () => void;
  /** Vuelve a leer el usuario de la capa de datos (tras cambiar el nombre, por ejemplo). */
  setUser: (user: PublicUser) => void;
}

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthValue["status"]>("loading");
  const [user, setUser] = useState<PublicUser | null>(null);

  useEffect(() => {
    let cancelled = false;
    ensureDatabase().then(() => {
      if (cancelled) return;
      setUser(auth.getSessionUser());
      setStatus("ready");
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const wrap = useCallback(<A extends unknown[]>(fn: (...args: A) => Promise<PublicUser>) => {
    return async (...args: A) => {
      const next = await fn(...args);
      setUser(next);
      return next;
    };
  }, []);

  const value = useMemo<AuthValue>(
    () => ({
      status,
      user,
      login: wrap(auth.login),
      register: wrap(auth.register),
      quickLogin: wrap(auth.quickLogin),
      logout: () => {
        auth.logout();
        setUser(null);
      },
      setUser,
    }),
    [status, user, wrap],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de <AuthProvider>");
  return ctx;
}

/** Usuario con sesión; solo para pantallas que ya están protegidas por un guardián de rol. */
export function useCurrentUser(): PublicUser {
  const { user } = useAuth();
  if (!user) throw new Error("useCurrentUser se usó sin sesión iniciada");
  return user;
}
