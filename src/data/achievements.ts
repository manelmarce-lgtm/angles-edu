import { MODULES, TOTAL_LESSONS } from "@/content";
import { dayKey, scoreOf, type ProgressStats } from "./stats";
import type { Attempt, LessonRun } from "./types";

export type AchievementIcon = "footprints" | "gauge" | "target" | "flame" | "calendar" | "layers" | "award" | "refresh" | "trophy";

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: AchievementIcon;
  progress: number;
  target: number;
  unlocked: boolean;
}

/** Mayor número de días seguidos con actividad en todo el historial. */
export function bestStreak(runs: LessonRun[]): number {
  const days = [...new Set(runs.map((r) => dayKey(new Date(r.completedAt))))]
    .map((k) => {
      const [y, m, d] = k.split("-").map(Number);
      return Math.round(new Date(y, m - 1, d, 12).getTime() / 86_400_000);
    })
    .sort((a, b) => a - b);
  let best = 0;
  let run = 0;
  for (let i = 0; i < days.length; i++) {
    run = i > 0 && days[i] - days[i - 1] === 1 ? run + 1 : 1;
    best = Math.max(best, run);
  }
  return best;
}

export function computeAchievements(runs: LessonRun[], attempts: Attempt[], stats: ProgressStats): Achievement[] {
  const latestScores = [...stats.latest.values()].map(scoreOf);
  const streak = bestStreak(runs);
  const modulesDone = MODULES.filter((m) => stats.byModule[m.id].done === m.lessons.length).length;
  const reviewed = attempts.filter((a) => a.review && a.correct).length;
  const avgOk = stats.completedLessons >= 5 && (stats.avgScore ?? 0) >= 90 ? 1 : 0;

  const make = (
    id: string,
    title: string,
    description: string,
    icon: AchievementIcon,
    progress: number,
    target: number,
  ): Achievement => ({ id, title, description, icon, progress: Math.min(progress, target), target, unlocked: progress >= target });

  return [
    make("first", "Primer paso", "Completa tu primera lección.", "footprints", stats.completedLessons, 1),
    make("rhythm", "Buen ritmo", "Completa 5 lecciones distintas.", "gauge", stats.completedLessons, 5),
    make("perfect", "Sin fallos", "Saca 100 en una lección.", "target", latestScores.filter((s) => s === 100).length, 1),
    make("streak3", "Tres días seguidos", "Practica 3 días consecutivos.", "flame", streak, 3),
    make("streak7", "Semana completa", "Practica 7 días consecutivos.", "calendar", streak, 7),
    make("module", "Módulo completo", "Termina las 3 lecciones de un módulo.", "layers", modulesDone, 1),
    make("honors", "Sobresaliente", "Media de 90 o más con al menos 5 lecciones.", "award", avgOk, 1),
    make("review", "Corregir para aprender", "Acierta 10 ejercicios en el repaso de errores.", "refresh", reviewed, 10),
    make("all", "Temario completo", `Completa las ${TOTAL_LESSONS} lecciones.`, "trophy", stats.completedLessons, TOTAL_LESSONS),
  ];
}
