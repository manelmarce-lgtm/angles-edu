import { getLesson } from "@/content";
import type { Exercise } from "@/content/types";
import type { Attempt } from "./types";

export interface ReviewItem {
  moduleId: string;
  lessonId: string;
  exercise: Exercise;
  /** Cuándo se falló por última vez (ISO). */
  failedAt: string;
}

/**
 * Ejercicios pendientes de repaso: aquellos cuyo último intento fue un fallo.
 * Salen primero los fallados más recientemente. Si se vuelve a acertar, dejan de estar pendientes.
 */
export function pendingReview(attempts: Attempt[], limit = Infinity): ReviewItem[] {
  const latest = new Map<string, Attempt>();
  for (const a of [...attempts].sort((x, y) => x.at.localeCompare(y.at))) {
    latest.set(`${a.moduleId}/${a.lessonId}/${a.exerciseId}`, a);
  }
  const items: ReviewItem[] = [];
  for (const a of latest.values()) {
    if (a.correct) continue;
    const ref = getLesson(a.moduleId, a.lessonId);
    const exercise = ref?.lesson.exercises.find((e) => e.id === a.exerciseId);
    if (exercise) items.push({ moduleId: a.moduleId, lessonId: a.lessonId, exercise, failedAt: a.at });
  }
  return items.sort((x, y) => y.failedAt.localeCompare(x.failedAt)).slice(0, limit);
}
