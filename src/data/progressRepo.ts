import { newId } from "@/lib/crypto";
import { readJSON, writeJSON } from "./storage";
import { assertCanAccessStudent, assertRole } from "./policy";
import { LEARNING_ROLES, type Attempt, type LessonRun, type PublicUser } from "./types";

const RUNS_KEY = "runs";
const ATTEMPTS_KEY = "attempts";

/* ---- Acceso interno (siembra y migraciones) ---- */

export function readAllRuns(): LessonRun[] {
  return readJSON<LessonRun[]>(RUNS_KEY) ?? [];
}
export function writeAllRuns(runs: LessonRun[]): void {
  writeJSON(RUNS_KEY, runs);
}
export function readAllAttempts(): Attempt[] {
  return readJSON<Attempt[]>(ATTEMPTS_KEY) ?? [];
}
export function writeAllAttempts(attempts: Attempt[]): void {
  writeJSON(ATTEMPTS_KEY, attempts);
}

/* ---- Lectura: un estudiante solo ve lo suyo; el profesor ve todo ---- */

export function getRuns(actor: PublicUser | null, studentId: string): LessonRun[] {
  assertCanAccessStudent(actor, studentId);
  return readAllRuns().filter((r) => r.studentId === studentId);
}

export function getAttempts(actor: PublicUser | null, studentId: string): Attempt[] {
  assertCanAccessStudent(actor, studentId);
  return readAllAttempts().filter((a) => a.studentId === studentId);
}

/** Solo el profesor puede leer el progreso de todo el grupo a la vez. */
export function getAllRuns(actor: PublicUser | null): LessonRun[] {
  assertRole(actor, "teacher");
  return readAllRuns();
}

export function getAllAttempts(actor: PublicUser | null): Attempt[] {
  assertRole(actor, "teacher");
  return readAllAttempts();
}

/* ---- Escritura: solo un estudiante, y solo sobre su propio progreso ---- */

export function saveAttempt(
  actor: PublicUser | null,
  input: { moduleId: string; lessonId: string; exerciseId: string; correct: boolean; review?: boolean },
): void {
  assertRole(actor, LEARNING_ROLES);
  const attempt: Attempt = { id: newId("a"), studentId: actor.id, at: new Date().toISOString(), ...input };
  writeAllAttempts([...readAllAttempts(), attempt]);
}

export function saveRun(
  actor: PublicUser | null,
  input: { moduleId: string; lessonId: string; correct: number; total: number },
): LessonRun {
  assertRole(actor, LEARNING_ROLES);
  const run: LessonRun = { id: newId("r"), studentId: actor.id, completedAt: new Date().toISOString(), ...input };
  writeAllRuns([...readAllRuns(), run]);
  return run;
}

/** Borra todo el progreso del propio estudiante (lecciones y respuestas). */
export function resetMyProgress(actor: PublicUser | null): void {
  assertRole(actor, LEARNING_ROLES);
  writeAllRuns(readAllRuns().filter((r) => r.studentId !== actor.id));
  writeAllAttempts(readAllAttempts().filter((a) => a.studentId !== actor.id));
}
