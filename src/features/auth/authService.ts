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
import { clearFailures, lockedMinutes, recordFailure } from "@/lib/throttle";
import { t, roleLabel } from "@/i18n";
import { toPublicUser, type PublicUser, type Role, type Session } from "@/data/types";

const SESSION_KEY = "session";
const AVATAR_TONES = 8;
export const MIN_PASSWORD_LENGTH = 8;
/** La sesión caduca a los 7 días. */
const SESSION_MAX_AGE_MS = 7 * 24 * 3600 * 1000;

export type AuthErrorCode = "invalid_credentials" | "wrong_role" | "email_taken" | "invalid_input" | "forbidden" | "locked";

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
  if (!record) throw new AuthError("invalid_credentials", t("auth.err.noAccount"));
  return toPublicUser(record);
}

export async function login(input: { email: string; password: string; role: Role }): Promise<PublicUser> {
  const email = normalizeEmail(input.email);
  if (!EMAIL_PATTERN.test(email)) {
    throw new AuthError("invalid_input", t("auth.err.email"), "email");
  }
  if (!input.password) {
    throw new AuthError("invalid_input", t("auth.err.passwordRequired"), "password");
  }

  const wait = lockedMinutes(email);
  if (wait > 0) throw new AuthError("locked", t("auth.err.locked", { min: wait }));

  const record = findRecordByEmail(email);
  const hash = record ? await hashPassword(input.password, record.salt) : null;
  if (!record || hash !== record.passwordHash) {
    recordFailure(email);
    throw new AuthError("invalid_credentials", t("auth.err.credentials"));
  }
  clearFailures(email);
  // Quien aprende por su cuenta entra por la misma puerta que un estudiante.
  const sameDoor = record.role === input.role || (input.role === "student" && record.role === "learner");
  if (!sameDoor) {
    throw new AuthError(
      "wrong_role",
      t("auth.err.wrongRole", {
        role: roleLabel(record.role).toLowerCase(),
        roleCap: roleLabel(record.role === "learner" ? "student" : record.role),
      }),
    );
  }
  return startSession(record.id);
}

/** Desde la pantalla pública solo se crean cuentas de estudiante o de autodidacta, nunca de profesor. */
export async function register(input: {
  name: string;
  email: string;
  password: string;
  /** "learner" = autodidacta (sin profesor). Por defecto, estudiante. */
  kind?: "student" | "learner";
}): Promise<PublicUser> {
  const name = input.name.trim().replace(/\s+/g, " ");
  const email = normalizeEmail(input.email);

  if (name.length < 2) throw new AuthError("invalid_input", t("auth.err.nameMin"), "name");
  if (!EMAIL_PATTERN.test(email)) {
    throw new AuthError("invalid_input", t("auth.err.email"), "email");
  }
  if (input.password.length < MIN_PASSWORD_LENGTH) {
    throw new AuthError("invalid_input", t("auth.err.passwordMin", { n: MIN_PASSWORD_LENGTH }), "password");
  }
  if (findRecordByEmail(email)) {
    throw new AuthError("email_taken", t("auth.err.emailTaken"), "email");
  }

  const salt = randomSalt();
  const kind = input.kind === "learner" ? "learner" : "student";
  const id = newId(kind === "learner" ? "l" : "s");
  insertRecord({
    id,
    role: kind,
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
  const age = Date.now() - Date.parse(session.startedAt);
  if (!Number.isFinite(age) || age > SESSION_MAX_AGE_MS) {
    removeKey(SESSION_KEY);
    return null;
  }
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
  if (!actor) throw new AuthError("forbidden", t("auth.err.loginToEdit"));
  const clean = name.trim().replace(/\s+/g, " ");
  if (clean.length < 2) throw new AuthError("invalid_input", t("auth.err.nameMin"), "name");
  if (clean.length > 60) throw new AuthError("invalid_input", t("auth.err.nameMax"), "name");
  writeAllRecords(readAllRecords().map((u) => (u.id === actor.id ? { ...u, name: clean } : u)));
  const record = findRecordById(actor.id);
  if (!record) throw new AuthError("forbidden", t("auth.err.noAccount"));
  return toPublicUser(record);
}

/** Cambia la contraseña de la persona con sesión, pidiendo la actual. */
export async function changeMyPassword(actor: PublicUser | null, current: string, next: string): Promise<void> {
  if (!actor) throw new AuthError("forbidden", t("auth.err.loginToPassword"));
  const record = findRecordById(actor.id);
  if (!record) throw new AuthError("forbidden", t("auth.err.noAccount"));
  if ((await hashPassword(current, record.salt)) !== record.passwordHash) {
    throw new AuthError("invalid_credentials", t("auth.err.currentWrong"), "current");
  }
  if (next.length < MIN_PASSWORD_LENGTH) {
    throw new AuthError("invalid_input", t("auth.err.newPasswordMin", { n: MIN_PASSWORD_LENGTH }), "password");
  }
  if (next === current) {
    throw new AuthError("invalid_input", t("auth.err.samePassword"), "password");
  }
  const salt = randomSalt();
  const passwordHash = await hashPassword(next, salt);
  writeAllRecords(readAllRecords().map((u) => (u.id === actor.id ? { ...u, salt, passwordHash } : u)));
}
