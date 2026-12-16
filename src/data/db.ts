import { readJSON, writeJSON } from "./storage";
import { buildSeedUsers, DEMO_ACCOUNTS } from "./seed";
import { DEMO_STUDENT_PLAN, GROUP_PLANS, buildSeedProgress } from "./seedProgress";
import { readAllAttempts, readAllRuns, writeAllAttempts, writeAllRuns } from "./progressRepo";
import { readAllRecords, writeAllRecords } from "./userRepo";
import type { DatabaseMeta } from "./types";

/** Versión actual del esquema. Cada subida necesita su migración en MIGRATIONS. */
export const SCHEMA_VERSION = 4;
const META_KEY = "meta";

/** Migraciones: la clave es la versión a la que se llega. Conservan los datos que ya existan. */
const MIGRATIONS: Record<number, () => void | Promise<void>> = {
  // v2: progreso del estudiante de prueba (lecciones completadas y respuestas).
  2: () => {
    const demo = readAllRecords().find((u) => u.email === DEMO_ACCOUNTS.student.email);
    if (!demo || readAllRuns().some((r) => r.studentId === demo.id)) return;
    const { runs, attempts } = buildSeedProgress(demo.id, DEMO_STUDENT_PLAN);
    writeAllRuns([...readAllRuns(), ...runs]);
    writeAllAttempts([...readAllAttempts(), ...attempts]);
  },
  // v3: progreso de los estudiantes ficticios del grupo (los que ya tengan actividad no se tocan).
  3: () => {
    const users = readAllRecords();
    const runs = readAllRuns();
    const attempts = readAllAttempts();
    for (const [email, plan] of Object.entries(GROUP_PLANS)) {
      const student = users.find((u) => u.email === email);
      if (!student || runs.some((r) => r.studentId === student.id)) continue;
      const seeded = buildSeedProgress(student.id, plan);
      runs.push(...seeded.runs);
      attempts.push(...seeded.attempts);
    }
    writeAllRuns(runs);
    writeAllAttempts(attempts);
  },
  // v4: cuenta de demostración de autodidacta (sin profesor), si todavía no existe.
  4: async () => {
    const users = readAllRecords();
    if (users.some((u) => u.email === DEMO_ACCOUNTS.learner.email)) return;
    const learner = (await buildSeedUsers()).find((u) => u.email === DEMO_ACCOUNTS.learner.email);
    if (learner) writeAllRecords([...users, learner]);
  },
};

let booting: Promise<void> | null = null;

/**
 * Prepara el almacenamiento: crea los datos de prueba la primera vez y aplica las
 * migraciones pendientes si ya existía una versión anterior. Es idempotente y seguro
 * si se llama dos veces a la vez (React StrictMode).
 */
export function ensureDatabase(): Promise<void> {
  booting ??= (async () => {
    let meta = readJSON<DatabaseMeta>(META_KEY);
    if (!meta) {
      writeAllRecords(await buildSeedUsers());
      meta = { version: 1, seededAt: new Date().toISOString() };
      writeJSON(META_KEY, meta);
    }
    for (let v = meta.version + 1; v <= SCHEMA_VERSION; v++) {
      await MIGRATIONS[v]?.();
      writeJSON<DatabaseMeta>(META_KEY, { ...meta, version: v });
    }
  })();
  return booting;
}

/** Solo para tests: permite volver a arrancar con almacenamiento vacío. */
export function resetBootForTests(): void {
  booting = null;
}
