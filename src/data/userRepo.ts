import { readJSON, writeJSON } from "./storage";
import { assertCanAccessStudent, assertRole } from "./policy";
import { toPublicUser, type PublicUser, type UserRecord } from "./types";

const KEY = "users";

/* ---- Acceso interno (lo usa el servicio de autenticación) ---- */

export function readAllRecords(): UserRecord[] {
  return readJSON<UserRecord[]>(KEY) ?? [];
}

export function writeAllRecords(users: UserRecord[]): void {
  writeJSON(KEY, users);
}

export function findRecordByEmail(email: string): UserRecord | undefined {
  const wanted = normalizeEmail(email);
  return readAllRecords().find((u) => u.email === wanted);
}

export function findRecordById(id: string): UserRecord | undefined {
  return readAllRecords().find((u) => u.id === id);
}

export function insertRecord(user: UserRecord): void {
  writeAllRecords([...readAllRecords(), user]);
}

export function touchLastLogin(id: string, iso: string): void {
  writeAllRecords(readAllRecords().map((u) => (u.id === id ? { ...u, lastLoginAt: iso } : u)));
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/* ---- Acceso para la interfaz: siempre con "actor" y sin datos secretos ---- */

/** Solo el profesor puede listar a todos los estudiantes. */
export function listStudents(actor: PublicUser | null): PublicUser[] {
  assertRole(actor, "teacher");
  return readAllRecords()
    .filter((u) => u.role === "student")
    .map(toPublicUser);
}

/** Un estudiante solo puede pedir su propio perfil; un profesor, el de cualquiera. */
export function getStudent(actor: PublicUser | null, studentId: string): PublicUser | undefined {
  assertCanAccessStudent(actor, studentId);
  const record = findRecordById(studentId);
  // El profesor solo ve estudiantes de su grupo; una persona autodidacta solo se ve a sí misma.
  if (!record) return undefined;
  return record.role === "student" || record.id === actor?.id ? toPublicUser(record) : undefined;
}
