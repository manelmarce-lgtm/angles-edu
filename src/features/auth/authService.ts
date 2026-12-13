import { hashPassword, newId, randomSalt } from "@/lib/crypto";
import { readJSON, removeKey, writeJSON } from "@/data/storage";
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from "@/data/seed";
import {
  findRecordByEmail,
  findRecordById,
  insertRecord,
  normalizeEmail,
  readAllRecords,
  touchLastLogin,
  writeAllRecords,
} from "@/data/userRepo";
import { ROLE_LABEL, toPublicUser, type PublicUser, type Role, type Session } from "@/data/types";

const SESSION_KEY = "session";
const AVATAR_TONES = 8;
export const MIN_PASSWORD_LENGTH = 6;

export type AuthErrorCode = "invalid_credentials" | "wrong_role" | "email_taken" | "invalid_input" | "forbidden";

export class AuthError extends Error {
  readonly code: AuthErrorCode;
  readonly field?: "name" | "email" | "password" | "current";
  constructor(code: AuthErrorCode, message: string, field?: "name" | "email" | "password" | "current") {
    super(message);
    this.name = "AuthError";
    this.code = code;
    this.field = field;
  }
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function startSession(userId: string): PublicUser {
  const now = new Date().toISOString();
  touchLastLogin(userId, now);
  writeJSON<Session>(SESSION_KEY, { userId, startedAt: now });
  const record = findRecordById(userId);
  if (!record) throw new AuthError("invalid_credentials", "No se encontró la cuenta.");
  return toPublicUser(record);
}

export async function login(input: { email: string; password: string; role: Role }): Promise<PublicUser> {
  const email = normalizeEmail(input.email);
  if (!EMAIL_PATTERN.test(email)) {
    throw new AuthError("invalid_input", "Escribe un correo válido, por ejemplo nombre@centro.es.", "email");
  }
  if (!input.password) {
    throw new AuthError("invalid_input", "Escribe tu contraseña.", "password");
  }

  const record = findRecordByEmail(email);
  const hash = record ? await hashPassword(input.password, record.salt) : null;
  if (!record || hash !== record.passwordHash) {
    throw new AuthError("invalid_credentials", "El correo o la contraseña no coinciden. Revísalos e inténtalo de nuevo.");
  }
  if (record.role !== input.role) {
    throw new AuthError(
      "wrong_role",
      `Esta cuenta es de ${ROLE_LABEL[record.role].toLowerCase()}. Elige «${ROLE_LABEL[record.role]}» arriba para entrar.`,
    );
  }
  return startSession(record.id);
}

/** Solo se pueden crear cuentas de estudiante desde la pantalla pública. */
export async function register(input: { name: string; email: string; password: string }): Promise<PublicUser> {
  const name = input.name.trim().replace(/\s+/g, " ");
  const email = normalizeEmail(input.email);

  if (name.length < 2) throw new AuthError("invalid_input", "Escribe tu nombre (mínimo 2 letras).", "name");
  if (!EMAIL_PATTERN.test(email)) {
    throw new AuthError("invalid_input", "Escribe un correo válido, por ejemplo nombre@centro.es.", "email");
  }
  if (input.password.length < MIN_PASSWORD_LENGTH) {
    throw new AuthError(
      "invalid_input",
      `La contraseña necesita al menos ${MIN_PASSWORD_LENGTH} caracteres.`,
      "password",
    );
  }
  if (findRecordByEmail(email)) {
    throw new AuthError("email_taken", "Ya existe una cuenta con este correo. Prueba a iniciar sesión.", "email");
  }

  const salt = randomSalt();
  const id = newId("s");
  insertRecord({
    id,
    role: "student",
    name,
    email,
    salt,
    passwordHash: await hashPassword(input.password, salt),
    createdAt: new Date().toISOString(),
    lastLoginAt: null,
    avatarTone: Math.floor(Math.random() * AVATAR_TONES),
  });
  return startSession(id);
}

/** Acceso de 1 clic con las cuentas de demostración. */
export function quickLogin(role: Role): Promise<PublicUser> {
  return login({ email: DEMO_ACCOUNTS[role].email, password: DEMO_PASSWORD, role });
}

export function getSessionUser(): PublicUser | null {
  const session = readJSON<Session>(SESSION_KEY);
  if (!session) return null;
  const record = findRecordById(session.userId);
  if (!record) {
    removeKey(SESSION_KEY);
    return null;
  }
  return toPublicUser(record);
}

export function logout(): void {
  removeKey(SESSION_KEY);
}

/** Cambia el nombre de la persona con sesión (nunca el de otra). */
export function updateMyName(actor: PublicUser | null, name: string): PublicUser {
  if (!actor) throw new AuthError("forbidden", "Inicia sesión para cambiar tus datos.");
  const clean = name.trim().replace(/\s+/g, " ");
  if (clean.length < 2) throw new AuthError("invalid_input", "Escribe tu nombre (mínimo 2 letras).", "name");
  if (clean.length > 60) throw new AuthError("invalid_input", "El nombre es demasiado largo (máximo 60 letras).", "name");
  writeAllRecords(readAllRecords().map((u) => (u.id === actor.id ? { ...u, name: clean } : u)));
  const record = findRecordById(actor.id);
  if (!record) throw new AuthError("forbidden", "No se encontró la cuenta.");
  return toPublicUser(record);
}

/** Cambia la contraseña de la persona con sesión, pidiendo la actual. */
export async function changeMyPassword(actor: PublicUser | null, current: string, next: string): Promise<void> {
  if (!actor) throw new AuthError("forbidden", "Inicia sesión para cambiar tu contraseña.");
  const record = findRecordById(actor.id);
  if (!record) throw new AuthError("forbidden", "No se encontró la cuenta.");
  if ((await hashPassword(current, record.salt)) !== record.passwordHash) {
    throw new AuthError("invalid_credentials", "La contraseña actual no es correcta.", "current");
  }
  if (next.length < MIN_PASSWORD_LENGTH) {
    throw new AuthError("invalid_input", `La nueva contraseña necesita al menos ${MIN_PASSWORD_LENGTH} caracteres.`, "password");
  }
  if (next === current) {
    throw new AuthError("invalid_input", "La nueva contraseña tiene que ser distinta de la actual.", "password");
  }
  const salt = randomSalt();
  const passwordHash = await hashPassword(next, salt);
  writeAllRecords(readAllRecords().map((u) => (u.id === actor.id ? { ...u, salt, passwordHash } : u)));
}
