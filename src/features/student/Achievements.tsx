import { Award, CalendarCheck, Flame, Gauge, Footprints, Layers, RefreshCw, Target, Trophy, type LucideIcon } from "lucide-react";
import type { Achievement, AchievementIcon } from "@/data/achievements";
import { t } from "@/i18n";

const ICONS: Record<AchievementIcon, LucideIcon> = {
  footprints: Footprints,
  gauge: Gauge,
  target: Target,
  flame: Flame,
  calendar: CalendarCheck,
  layers: Layers,
  award: Award,
  refresh: RefreshCw,
  trophy: Trophy,
};

/** Cuadrícula de logros: los conseguidos van en amarillo; los demás muestran cuánto falta. */
export function Achievements({ items }: { items: Achievement[] }) {
  const done = items.filter((a) => a.unlocked).length;
  return (
    <section aria-labelledby="ach-title" className="rounded-panel border border-line bg-surface p-6 shadow-lift">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="ach-title" className="text-xl font-bold">
          {t("student.ach.title")}
        </h2>
        <p className="text-sm font-semibold text-muted">
          {t("student.ach.count", { done, total: items.length })}
        </p>
      </div>
      <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((a) => {
          const Icon = ICONS[a.icon];
          return (
            <li
              key={a.id}
              className={`flex gap-3 rounded-control border p-4 ${a.unlocked ? "border-ink/20 bg-accent-soft" : "border-line bg-paper"}`}
            >
              <span
                className={`grid size-11 shrink-0 place-items-center rounded-xl ${a.unlocked ? "bg-accent text-on-accent" : "bg-ink/10 text-muted"}`}
              >
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="font-semibold leading-snug">
                  {a.title}
                  <span className="sr-only">{a.unlocked ? t("student.ach.srDone") : t("student.ach.srPending")}</span>
                </p>
                <p className="mt-0.5 text-sm text-muted">{a.description}</p>
                {!a.unlocked && a.target > 1 && (
                  <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-muted">
                    <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink/10" aria-hidden="true">
                      <span className="block h-full rounded-full bg-ink" style={{ width: `${(a.progress / a.target) * 100}%` }} />
                    </span>
                    {a.progress}/{a.target}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
