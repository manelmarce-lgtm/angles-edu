import type { Role } from "@/data/types";

export const PATHS = {
  login: "/login",
  register: "/registro",
  student: "/estudiante",
  teacher: "/profesor",
  /** Teoría pública (sin cuenta). Dentro de la app vive en `${student}/aprende`. */
  learn: "/aprende",
} as const;

export const LEARN_IN_APP = "/estudiante/aprende";

export function homeFor(role: Role): string {
  return role === "teacher" ? PATHS.teacher : PATHS.student;
}

export function accountFor(role: Role): string {
  return `${homeFor(role)}/cuenta`;
}

export const REVIEW_PATH = `${PATHS.student}/repaso`;
