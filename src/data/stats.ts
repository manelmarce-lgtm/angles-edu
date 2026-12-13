import { ALL_LESSONS, MODULES, TOTAL_LESSONS, lessonKey, type LessonRef } from "@/content";
import type { Attempt, LessonRun } from "./types";

export function scoreOf(run: Pick<LessonRun, "correct" | "total">): number {
  return run.total === 0 ? 0 : Math.round((run.correct / run.total) * 100);
}

/** Clave de día en hora local, p. ej. "2026-12-12". */
export function dayKey(date: Date): string {
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}

function daysAgo(now: number, n: number): Date {
  const d = new Date(now);
  d.setDate(d.getDate() - n);
  return d;
}

/**
 * Días seguidos con actividad. La racha sigue viva si la última actividad fue hoy o ayer.
 */
export function computeStreak(activeDays: Set<string>, now = Date.now()): number {
  let offset = activeDays.has(dayKey(daysAgo(now, 0))) ? 0 : 1;
  let streak = 0;
  while (activeDays.has(dayKey(daysAgo(now, offset)))) {
    streak++;
    offset++;
  }
  return streak;
}

export interface ModuleStats {
  done: number;
  total: number;
  /** Nota media de las lecciones completadas del módulo (null si no hay ninguna). */
  avg: number | null;
}

export interface NextLesson extends LessonRef {
  reason: "start" | "continue" | "next" | "review";
}

export interface ProgressStats {
  totalLessons: number;
  completedLessons: number;
  percent: number;
  avgScore: number | null;
  streak: number;
  /** Actividad de los últimos 7 días, del más antiguo al de hoy. */
  week: { date: Date; active: boolean }[];
  /** Última vez que completó una lección con cada clave "modulo/leccion". */
  latest: Map<string, LessonRun>;
  byModule: Record<string, ModuleStats>;
  next: NextLesson | null;
  lastActivityAt: string | null;
}

const mean = (values: number[]): number | null =>
  values.length ? Math.round(values.reduce((a, b) => a + b, 0) / values.length) : null;

export function computeStats(runs: LessonRun[], now = Date.now()): ProgressStats {
  const sorted = [...runs].sort((a, b) => a.completedAt.localeCompare(b.completedAt));
  const latest = new Map<string, LessonRun>();
  for (const run of sorted) latest.set(lessonKey(run.moduleId, run.lessonId), run);

  const byModule: Record<string, ModuleStats> = {};
  for (const m of MODULES) {
    const scores = m.lessons.flatMap((l) => {
      const run = latest.get(lessonKey(m.id, l.id));
      return run ? [scoreOf(run)] : [];
    });
    byModule[m.id] = { done: scores.length, total: m.lessons.length, avg: mean(scores) };
  }

  const allScores = [...latest.values()].map(scoreOf);
  const activeDays = new Set(sorted.map((r) => dayKey(new Date(r.completedAt))));
  const week = Array.from({ length: 7 }, (_, i) => {
    const date = daysAgo(now, 6 - i);
    return { date, active: activeDays.has(dayKey(date)) };
  });

  const lastRun = sorted[sorted.length - 1];
  return {
    totalLessons: TOTAL_LESSONS,
    completedLessons: latest.size,
    percent: Math.round((latest.size / TOTAL_LESSONS) * 100),
    avgScore: mean(allScores),
    streak: computeStreak(activeDays, now),
    week,
    latest,
    byModule,
    next: recommendNext(latest, lastRun),
    lastActivityAt: lastRun?.completedAt ?? null,
  };
}

/**
 * Siguiente lección recomendada:
 * 1) la primera pendiente del módulo en el que se practicó por última vez;
 * 2) si ese módulo está completo, la primera pendiente del temario;
 * 3) si todo está completo, repasar la lección con peor nota.
 */
export function recommendNext(latest: Map<string, LessonRun>, lastRun?: LessonRun): NextLesson | null {
  const pending = (r: LessonRef) => !latest.has(lessonKey(r.module.id, r.lesson.id));
  if (!lastRun) return { ...ALL_LESSONS[0], reason: "start" };

  const inLastModule = ALL_LESSONS.find((r) => r.module.id === lastRun.moduleId && pending(r));
  if (inLastModule) return { ...inLastModule, reason: "continue" };

  const anyPending = ALL_LESSONS.find(pending);
  if (anyPending) return { ...anyPending, reason: "next" };

  const worst = [...ALL_LESSONS].sort((a, b) => {
    const sa = scoreOf(latest.get(lessonKey(a.module.id, a.lesson.id))!);
    const sb = scoreOf(latest.get(lessonKey(b.module.id, b.lesson.id))!);
    return sa - sb;
  })[0];
  return worst ? { ...worst, reason: "review" } : null;
}

export interface WeakTopic {
  moduleId: string;
  lessonId: string;
  errors: number;
  total: number;
  /** Porcentaje de fallos (0-100). */
  errorRate: number;
}

/** Lecciones donde más se falla, ordenadas de peor a mejor. Solo cuenta lecciones con fallos. */
export function weakTopics(attempts: Attempt[], limit = 3): WeakTopic[] {
  const groups = new Map<string, { moduleId: string; lessonId: string; errors: number; total: number }>();
  for (const a of attempts) {
    const key = lessonKey(a.moduleId, a.lessonId);
    const g = groups.get(key) ?? { moduleId: a.moduleId, lessonId: a.lessonId, errors: 0, total: 0 };
    g.total++;
    if (!a.correct) g.errors++;
    groups.set(key, g);
  }
  return [...groups.values()]
    .filter((g) => g.errors > 0)
    .map((g) => ({ ...g, errorRate: Math.round((g.errors / g.total) * 100) }))
    .sort((a, b) => b.errorRate - a.errorRate || b.errors - a.errors)
    .slice(0, limit);
}
