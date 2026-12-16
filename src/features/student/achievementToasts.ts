import { computeAchievements, type Achievement } from "@/data/achievements";
import { computeStats } from "@/data/stats";
import { getAttempts, getRuns } from "@/data/progressRepo";
import type { PublicUser } from "@/data/types";
import { t } from "@/i18n";

export function achievementsFor(user: PublicUser): Achievement[] {
  const runs = getRuns(user, user.id);
  return computeAchievements(runs, getAttempts(user, user.id), computeStats(runs));
}

/** Avisa de los logros que se acaban de conseguir (comparando con una foto anterior). */
export function announceNewAchievements(user: PublicUser, before: Achievement[], toast: (m: string, tone?: "achievement") => void) {
  const had = new Set(before.filter((a) => a.unlocked).map((a) => a.id));
  for (const a of achievementsFor(user)) {
    if (a.unlocked && !had.has(a.id)) toast(t("student.ach.toast", { title: a.title }), "achievement");
  }
}
