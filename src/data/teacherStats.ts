import { computeStats, weakTopics, type ProgressStats, type WeakTopic } from "./stats";
import { MODULES } from "@/content";
import type { Attempt, LessonRun, PublicUser } from "./types";

export type StudentFlag = "inactive" | "low" | "new";

export interface StudentSummary {
  student: PublicUser;
  stats: ProgressStats;
  /** Módulos con todas sus lecciones completadas. */
  modulesCompleted: number;
  weak: WeakTopic[];
  flags: StudentFlag[];
}

export const INACTIVE_DAYS = 5;
export const LOW_SCORE = 60;
const DAY = 86_400_000;

export function daysSinceLogin(student: PublicUser, now = Date.now()): number | null {
  return student.lastLoginAt ? Math.floor((now - new Date(student.lastLoginAt).getTime()) / DAY) : null;
}

export function summarizeStudents(
  students: PublicUser[],
  runs: LessonRun[],
  attempts: Attempt[],
  now = Date.now(),
): StudentSummary[] {
  return students.map((student) => {
    const own = runs.filter((r) => r.studentId === student.id);
    const stats = computeStats(own, now);
    const days = daysSinceLogin(student, now);
    const flags: StudentFlag[] = [];
    if (stats.completedLessons === 0) flags.push("new");
    if (days === null || days >= INACTIVE_DAYS) flags.push("inactive");
    if (stats.avgScore !== null && stats.avgScore < LOW_SCORE) flags.push("low");
    return {
      student,
      stats,
      modulesCompleted: MODULES.filter((m) => stats.byModule[m.id].done === m.lessons.length).length,
      weak: weakTopics(
        attempts.filter((a) => a.studentId === student.id),
        2,
      ),
      flags,
    };
  });
}

export interface ClassOverview {
  students: number;
  /** Avance medio de todos los estudiantes (0-100). */
  avgPercent: number;
  /** Media de las notas medias de quienes ya han hecho alguna lección. */
  avgScore: number | null;
  activeThisWeek: number;
  needAttention: number;
  moduleAvg: { moduleId: string; title: string; avg: number | null; students: number }[];
  hardTopics: WeakTopic[];
}

const mean = (values: number[]): number | null =>
  values.length ? Math.round(values.reduce((a, b) => a + b, 0) / values.length) : null;

export function classOverview(summaries: StudentSummary[], attempts: Attempt[], now = Date.now()): ClassOverview {
  const ids = new Set(summaries.map((s) => s.student.id));
  const scores = summaries.flatMap((s) => (s.stats.avgScore === null ? [] : [s.stats.avgScore]));
  return {
    students: summaries.length,
    avgPercent: mean(summaries.map((s) => s.stats.percent)) ?? 0,
    avgScore: mean(scores),
    activeThisWeek: summaries.filter((s) => {
      const d = daysSinceLogin(s.student, now);
      return d !== null && d < 7;
    }).length,
    needAttention: summaries.filter((s) => s.flags.includes("inactive") || s.flags.includes("low")).length,
    moduleAvg: MODULES.map((m) => {
      const avgs = summaries.flatMap((s) => {
        const a = s.stats.byModule[m.id].avg;
        return a === null ? [] : [a];
      });
      return { moduleId: m.id, title: m.title, avg: mean(avgs), students: avgs.length };
    }),
    hardTopics: weakTopics(
      attempts.filter((a) => ids.has(a.studentId)),
      5,
    ),
  };
}
