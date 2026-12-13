import { useMemo } from "react";
import { useAuth } from "@/app/AuthContext";
import { getAttempts, getRuns } from "@/data/progressRepo";
import { computeStats } from "@/data/stats";

/** Progreso del estudiante con sesión. La capa de datos solo le deja leer el suyo. */
export function useMyProgress(version = 0) {
  const { user } = useAuth();
  return useMemo(() => {
    if (!user) return null;
    const runs = getRuns(user, user.id);
    return { user, runs, attempts: getAttempts(user, user.id), stats: computeStats(runs) };
    // `version` permite forzar una lectura nueva tras guardar respuestas.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, version]);
}
