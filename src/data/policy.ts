import type { PublicUser, Role } from "./types";

export class ForbiddenError extends Error {
  constructor(message = "No tienes permiso para ver esto.") {
    super(message);
    this.name = "ForbiddenError";
  }
}

/** Corta la operación si quien la pide no tiene el rol exigido. */
export function assertRole(actor: PublicUser | null, role: Role | readonly Role[]): asserts actor is PublicUser {
  const allowed: readonly Role[] = Array.isArray(role) ? role : [role as Role];
  if (!actor || !allowed.includes(actor.role)) throw new ForbiddenError();
}

/** Un estudiante solo accede a lo suyo; un profesor accede a todo. */
export function assertCanAccessStudent(actor: PublicUser | null, studentId: string): void {
  if (!actor) throw new ForbiddenError();
  if (actor.role === "teacher") return;
  if (actor.id !== studentId) throw new ForbiddenError("Solo puedes ver tu propio progreso.");
}
