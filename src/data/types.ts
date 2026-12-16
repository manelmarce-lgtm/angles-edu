/** "learner" = autodidacta: usa la plataforma como un estudiante, pero sin profesor ni panel de grupo. */
export type Role = "student" | "teacher" | "learner";

/** Roles que hacen ejercicios y guardan su propio progreso. */
export const LEARNING_ROLES: readonly Role[] = ["student", "learner"];

export const ROLE_LABEL: Record<Role, string> = {
  student: "Estudiante",
  teacher: "Profesor",
  learner: "Autodidacta",
};

/** Registro completo tal y como se guarda. Nunca sale de la capa de datos. */
export interface UserRecord {
  id: string;
  role: Role;
  name: string;
  email: string;
  /** PBKDF2-SHA256 en base64. */
  passwordHash: string;
  /** Sal aleatoria en base64. */
  salt: string;
  createdAt: string;
  lastLoginAt: string | null;
  /** Índice de color del avatar (0..AVATAR_COLORS.length-1). */
  avatarTone: number;
}

/** Lo que la interfaz puede ver de un usuario. */
export type PublicUser = Omit<UserRecord, "passwordHash" | "salt">;

export interface Session {
  userId: string;
  startedAt: string;
}

export interface DatabaseMeta {
  version: number;
  seededAt: string;
}

export function toPublicUser(user: UserRecord): PublicUser {
  const { passwordHash: _hash, salt: _salt, ...pub } = user;
  return pub;
}

/** Una lección terminada (se guarda una por cada vez que se completa). */
export interface LessonRun {
  id: string;
  studentId: string;
  moduleId: string;
  lessonId: string;
  correct: number;
  total: number;
  completedAt: string;
}

/** Una respuesta a un ejercicio concreto (sirve para saber en qué temas se falla más). */
export interface Attempt {
  id: string;
  studentId: string;
  moduleId: string;
  lessonId: string;
  exerciseId: string;
  correct: boolean;
  at: string;
  /** true si se respondió en una sesión de repaso de errores. */
  review?: boolean;
}
