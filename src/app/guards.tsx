import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import type { Role } from "@/data/types";
import { useAuth } from "./AuthContext";
import { PATHS, homeFor } from "./paths";
import { Splash } from "./pages/Splash";
import { Forbidden } from "./pages/Forbidden";

/** Solo deja pasar a quien tenga sesión y el rol exigido. */
export function RequireRole({ role, children }: { role: Role | readonly Role[]; children: ReactNode }) {
  const allowed: readonly Role[] = Array.isArray(role) ? role : [role as Role];
  const { status, user } = useAuth();
  const location = useLocation();

  if (status === "loading") return <Splash />;
  if (!user) return <Navigate to={PATHS.login} replace state={{ from: location.pathname }} />;
  if (!allowed.includes(user.role)) return <Forbidden requiredRole={allowed[0]} user={user} />;
  return <>{children}</>;
}

/** Login y registro: si ya hay sesión, se va directo al inicio del rol. */
export function PublicOnly({ children }: { children: ReactNode }) {
  const { status, user } = useAuth();
  const location = useLocation();
  if (status === "loading") return <Splash />;
  if (user) {
    // Si la persona venía de una ruta protegida de su rol, se vuelve a ella.
    const from = (location.state as { from?: string } | null)?.from;
    const home = homeFor(user.role);
    return <Navigate to={from && from.startsWith(home) ? from : home} replace />;
  }
  return <>{children}</>;
}
