import { getLesson } from "@/content";
import { newId } from "@/lib/crypto";
import type { Attempt, LessonRun } from "./types";

interface SeedRun {
  /** Días hacia atrás desde hoy. */
  daysAgo: number;
  moduleId: string;
  lessonId: string;
  correct: number;
}

/** Posiciones (0-4) de los ejercicios que se fallan en cada lección sembrada. */
const MISS_ORDER = [3, 1, 4, 2, 0];

/** Hora local del mediodía de hace n días: así cada actividad cae siempre en un día distinto. */
function noon(now: number, daysAgo: number): Date {
  const d = new Date(now);
  d.setDate(d.getDate() - daysAgo);
  d.setHours(12, 0, 0, 0);
  return d;
}

/** Genera las lecciones completadas y las respuestas individuales de un estudiante de prueba. */
export function buildSeedProgress(
  studentId: string,
  plan: SeedRun[],
  now = Date.now(),
): { runs: LessonRun[]; attempts: Attempt[] } {
  const runs: LessonRun[] = [];
  const attempts: Attempt[] = [];

  for (const item of plan) {
    const ref = getLesson(item.moduleId, item.lessonId);
    if (!ref) continue;
    const total = ref.lesson.exercises.length;
    const misses = new Set(MISS_ORDER.slice(0, total - item.correct));
    // Hoy no puede quedar en el futuro si todavía no es mediodía.
    const at = new Date(Math.min(noon(now, item.daysAgo).getTime(), now - 10 * 60_000));

    ref.lesson.exercises.forEach((exercise, i) => {
      attempts.push({
        id: newId("a"),
        studentId,
        moduleId: item.moduleId,
        lessonId: item.lessonId,
        exerciseId: exercise.id,
        correct: !misses.has(i),
        at: new Date(at.getTime() - (total - i) * 60_000).toISOString(),
      });
    });
    runs.push({
      id: newId("r"),
      studentId,
      moduleId: item.moduleId,
      lessonId: item.lessonId,
      correct: item.correct,
      total,
      completedAt: at.toISOString(),
    });
  }
  return { runs, attempts };
}

/** Nuria (estudiante demo): 5 lecciones hechas y racha de 4 días que acaba ayer. */
export const DEMO_STUDENT_PLAN: SeedRun[] = [
  { daysAgo: 8, moduleId: "tenses", lessonId: "present", correct: 4 },
  { daysAgo: 4, moduleId: "tenses", lessonId: "past", correct: 3 },
  { daysAgo: 3, moduleId: "passive", lessonId: "present-passive", correct: 5 },
  { daysAgo: 2, moduleId: "tenses", lessonId: "present", correct: 5 },
  { daysAgo: 2, moduleId: "passive", lessonId: "past-passive", correct: 4 },
  { daysAgo: 1, moduleId: "phrasal", lessonId: "everyday", correct: 4 },
];

/** Estudiantes ficticios del grupo, con perfiles distintos para que el panel del profesor tenga qué mostrar. */
export const GROUP_PLANS: Record<string, SeedRun[]> = {
  // Constante y con buenas notas.
  "jordi.ferrer@angles.demo": [
    { daysAgo: 23, moduleId: "basics", lessonId: "to-be", correct: 5 },
    { daysAgo: 23, moduleId: "basics", lessonId: "articles-plurals", correct: 5 },
    { daysAgo: 5, moduleId: "modals", lessonId: "ability-permission", correct: 4 },
    { daysAgo: 3, moduleId: "listening", lessonId: "numbers-times", correct: 3 },
    { daysAgo: 22, moduleId: "tenses", lessonId: "present", correct: 5 },
    { daysAgo: 21, moduleId: "tenses", lessonId: "past", correct: 4 },
    { daysAgo: 20, moduleId: "tenses", lessonId: "future", correct: 5 },
    { daysAgo: 18, moduleId: "passive", lessonId: "present-passive", correct: 4 },
    { daysAgo: 17, moduleId: "passive", lessonId: "past-passive", correct: 4 },
    { daysAgo: 15, moduleId: "passive", lessonId: "active-to-passive", correct: 3 },
    { daysAgo: 14, moduleId: "passive", lessonId: "active-to-passive", correct: 4 },
    { daysAgo: 12, moduleId: "phrasal", lessonId: "everyday", correct: 5 },
    { daysAgo: 10, moduleId: "phrasal", lessonId: "work-study", correct: 5 },
    { daysAgo: 8, moduleId: "phrasal", lessonId: "separable", correct: 4 },
    { daysAgo: 6, moduleId: "vocab", lessonId: "work", correct: 5 },
    { daysAgo: 4, moduleId: "vocab", lessonId: "tech", correct: 5 },
    { daysAgo: 2, moduleId: "vocab", lessonId: "travel", correct: 4 },
    { daysAgo: 1, moduleId: "reading", lessonId: "cafe", correct: 5 },
    { daysAgo: 0, moduleId: "reading", lessonId: "remote-work", correct: 4 },
  ],
  // Notas medias; le cuestan la pasiva y los phrasal verbs separables.
  "lucia.romero@angles.demo": [
    { daysAgo: 26, moduleId: "basics", lessonId: "to-be", correct: 5 },
    { daysAgo: 4, moduleId: "modals", lessonId: "obligation-advice", correct: 3 },
    { daysAgo: 2, moduleId: "listening", lessonId: "dialogues", correct: 4 },
    { daysAgo: 25, moduleId: "tenses", lessonId: "present", correct: 4 },
    { daysAgo: 24, moduleId: "tenses", lessonId: "past", correct: 4 },
    { daysAgo: 21, moduleId: "tenses", lessonId: "future", correct: 3 },
    { daysAgo: 19, moduleId: "passive", lessonId: "present-passive", correct: 4 },
    { daysAgo: 16, moduleId: "passive", lessonId: "past-passive", correct: 3 },
    { daysAgo: 13, moduleId: "passive", lessonId: "active-to-passive", correct: 3 },
    { daysAgo: 11, moduleId: "phrasal", lessonId: "everyday", correct: 4 },
    { daysAgo: 9, moduleId: "phrasal", lessonId: "work-study", correct: 4 },
    { daysAgo: 7, moduleId: "phrasal", lessonId: "separable", correct: 3 },
    { daysAgo: 5, moduleId: "vocab", lessonId: "work", correct: 5 },
    { daysAgo: 3, moduleId: "vocab", lessonId: "tech", correct: 4 },
    { daysAgo: 1, moduleId: "vocab", lessonId: "travel", correct: 4 },
  ],
  // Notas bajas, sobre todo en pasiva; lleva unos días sin entrar.
  "pau.serra@angles.demo": [
    { daysAgo: 20, moduleId: "tenses", lessonId: "present", correct: 4 },
    { daysAgo: 18, moduleId: "tenses", lessonId: "past", correct: 3 },
    { daysAgo: 16, moduleId: "tenses", lessonId: "future", correct: 2 },
    { daysAgo: 14, moduleId: "passive", lessonId: "present-passive", correct: 3 },
    { daysAgo: 12, moduleId: "passive", lessonId: "past-passive", correct: 2 },
    { daysAgo: 11, moduleId: "passive", lessonId: "past-passive", correct: 3 },
    { daysAgo: 9, moduleId: "passive", lessonId: "active-to-passive", correct: 2 },
    { daysAgo: 8, moduleId: "passive", lessonId: "active-to-passive", correct: 2 },
    { daysAgo: 6, moduleId: "phrasal", lessonId: "everyday", correct: 4 },
    { daysAgo: 3, moduleId: "phrasal", lessonId: "separable", correct: 2 },
  ],
  // Ha completado el temario original y ha empezado los módulos nuevos; repite lecciones para subir nota.
  "aitana.molina@angles.demo": [
    { daysAgo: 19, moduleId: "basics", lessonId: "there-is-are", correct: 5 },
    { daysAgo: 12, moduleId: "conditionals", lessonId: "zero-first", correct: 5 },
    { daysAgo: 9, moduleId: "conditionals", lessonId: "second", correct: 4 },
    { daysAgo: 6, moduleId: "prepositions", lessonId: "connectors", correct: 5 },
    { daysAgo: 2, moduleId: "listening", lessonId: "announcements", correct: 4 },
    { daysAgo: 1, moduleId: "reported", lessonId: "statements", correct: 4 },
    { daysAgo: 18, moduleId: "tenses", lessonId: "present", correct: 5 },
    { daysAgo: 17, moduleId: "tenses", lessonId: "past", correct: 5 },
    { daysAgo: 16, moduleId: "tenses", lessonId: "future", correct: 4 },
    { daysAgo: 15, moduleId: "passive", lessonId: "present-passive", correct: 5 },
    { daysAgo: 14, moduleId: "passive", lessonId: "past-passive", correct: 5 },
    { daysAgo: 13, moduleId: "passive", lessonId: "active-to-passive", correct: 4 },
    { daysAgo: 12, moduleId: "phrasal", lessonId: "everyday", correct: 5 },
    { daysAgo: 11, moduleId: "phrasal", lessonId: "work-study", correct: 5 },
    { daysAgo: 10, moduleId: "phrasal", lessonId: "separable", correct: 4 },
    { daysAgo: 9, moduleId: "vocab", lessonId: "work", correct: 5 },
    { daysAgo: 8, moduleId: "vocab", lessonId: "tech", correct: 5 },
    { daysAgo: 7, moduleId: "vocab", lessonId: "travel", correct: 5 },
    { daysAgo: 6, moduleId: "reading", lessonId: "cafe", correct: 5 },
    { daysAgo: 5, moduleId: "reading", lessonId: "remote-work", correct: 4 },
    { daysAgo: 4, moduleId: "reading", lessonId: "bicycle", correct: 5 },
    { daysAgo: 3, moduleId: "tenses", lessonId: "future", correct: 5 },
    { daysAgo: 2, moduleId: "passive", lessonId: "active-to-passive", correct: 5 },
    { daysAgo: 1, moduleId: "phrasal", lessonId: "separable", correct: 5 },
    { daysAgo: 0, moduleId: "vocab", lessonId: "work", correct: 5 },
  ],
  // Apenas ha empezado y lleva mucho tiempo sin conectarse.
  "hugo.navarro@angles.demo": [
    { daysAgo: 13, moduleId: "tenses", lessonId: "present", correct: 2 },
    { daysAgo: 12, moduleId: "tenses", lessonId: "present", correct: 3 },
    { daysAgo: 10, moduleId: "tenses", lessonId: "past", correct: 2 },
  ],
};
