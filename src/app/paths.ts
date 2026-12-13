import type { Role } from "@/data/types";

export const PATHS = {
  login: "/login",
  register: "/registro",
  student: "/estudiante",
  teacher: "/profesor",
} as const;

export function homeFor(role: Role): string {
  return role === "teacher" ? PATHS.teacher : PATHS.student;
}

export function accountFor(role: Role): string {
  return `${homeFor(role)}/cuenta`;
}

export const REVIEW_PATH = `${PATHS.student}/repaso`;
