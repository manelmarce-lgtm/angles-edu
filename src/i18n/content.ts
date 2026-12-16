import type { ModuleId } from "@/content/types";
import { t } from "./core";

/** Nombre y descripción de cada módulo en el idioma de la interfaz. */
export function moduleTitle(id: ModuleId): string {
  return t(`module.${id}.title`);
}

export function moduleTagline(id: ModuleId): string {
  return t(`module.${id}.tagline`);
}

export function roleLabel(role: "student" | "teacher" | "learner"): string {
  return t(`role.${role}`);
}
