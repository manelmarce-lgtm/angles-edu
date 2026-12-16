import { Bar, BarChart, CartesianGrid, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { tx } from "@/content/i18n";
import { TOTAL_LESSONS, getLesson } from "@/content";
import type { ClassOverview, StudentSummary } from "@/data/teacherStats";
import { moduleTitle, t, type MessageKey } from "@/i18n";
import type { ModuleId } from "@/content/types";
import { ChartTip } from "./ChartTip";

const TICK = { fill: "var(--color-muted)", fontSize: 13 };

function Card({ id, title, note, children }: { id: string; title: string; note: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="rounded-panel border border-line bg-surface p-6 shadow-lift">
      <h2 id={id} className="text-xl font-bold">
        {title}
      </h2>
      <p className="mt-1 text-sm text-muted">{note}</p>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function ClassCharts({ summaries, overview }: { summaries: StudentSummary[]; overview: ClassOverview }) {
  const byProgress = [...summaries]
    .sort((a, b) => b.stats.percent - a.stats.percent || a.student.name.localeCompare(b.student.name))
    .map((s) => ({ name: s.student.name, percent: s.stats.percent, done: s.stats.completedLessons }));

  const byModule = overview.moduleAvg.map((m) => ({
    id: m.moduleId,
    name: t(`teacher.short.${m.moduleId as ModuleId}` as MessageKey),
    title: moduleTitle(m.moduleId as ModuleId),
    avg: m.avg ?? 0,
    hasData: m.avg !== null,
    students: m.students,
  }));

  const maxRate = Math.max(1, ...overview.hardTopics.map((h) => h.errorRate));

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      <Card id="chart-progress" title={t("teacher.charts.progressTitle")} note={t("teacher.charts.progressNote", { total: TOTAL_LESSONS })}>
        <div
          role="img"
          aria-label={t("teacher.charts.progressAria", { list: byProgress.map((b) => `${b.name} ${b.percent}%`).join(", ") })}
          className="h-72"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={byProgress} layout="vertical" margin={{ top: 4, right: 44, bottom: 4, left: 0 }} barCategoryGap={10}>
              <CartesianGrid horizontal={false} stroke="var(--color-line)" />
              <XAxis type="number" domain={[0, 100]} ticks={[0, 50, 100]} tickFormatter={(v) => `${v}%`} tick={TICK} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name" width={112} tick={TICK} axisLine={false} tickLine={false} />
              <Tooltip
                cursor={{ fill: "rgb(128 128 120 / 0.12)" }}
                content={({ active, payload }) =>
                  active && payload?.length ? (
                    <ChartTip title={payload[0].payload.name}>
                      {t("teacher.charts.progressTip", { done: payload[0].payload.done, total: TOTAL_LESSONS, percent: payload[0].payload.percent })}
                    </ChartTip>
                  ) : null
                }
              />
              <Bar dataKey="percent" fill="var(--color-ink)" radius={[0, 6, 6, 0]} barSize={18} isAnimationActive>
                <LabelList dataKey="percent" position="right" formatter={(v) => `${v}%`} style={{ fill: "var(--color-ink)", fontSize: 13, fontWeight: 700 }} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card id="chart-modules" title={t("teacher.charts.modulesTitle")} note={t("teacher.charts.modulesNote")}>
        <div
          role="img"
          aria-label={t("teacher.charts.modulesAria", { list: byModule.map((b) => `${b.title} ${b.hasData ? b.avg : t("teacher.charts.noData")}`).join(", ") })}
          style={{ height: byModule.length * 30 + 40 }}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={byModule} layout="vertical" margin={{ top: 4, right: 64, bottom: 4, left: 0 }} barCategoryGap={6}>
              <CartesianGrid horizontal={false} stroke="var(--color-line)" />
              <XAxis type="number" domain={[0, 100]} ticks={[0, 50, 100]} tick={TICK} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name" width={104} interval={0} tick={{ ...TICK, fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip
                cursor={{ fill: "rgb(128 128 120 / 0.12)" }}
                content={({ active, payload }) =>
                  active && payload?.length ? (
                    <ChartTip title={payload[0].payload.title}>
                      {payload[0].payload.hasData
                        ? t("teacher.charts.modulesTip", { avg: payload[0].payload.avg, students: payload[0].payload.students })
                        : t("teacher.charts.noDataYet")}
                    </ChartTip>
                  ) : null
                }
              />
              <Bar dataKey="avg" radius={[0, 6, 6, 0]} barSize={16}>
                {byModule.map((m) => (
                  <Cell key={m.id} fill="var(--color-ink)" />
                ))}
                <LabelList
                  dataKey="avg"
                  position="right"
                  content={(props) => {
                    const { x, y, width, height, index } = props as { x: number; y: number; width: number; height: number; index: number };
                    const m = byModule[index];
                    return (
                      <text x={Number(x) + Number(width) + 8} y={Number(y) + Number(height) / 2} dominantBaseline="central" fontSize={m.hasData ? 13 : 12} fontWeight={m.hasData ? 700 : 400} fill={m.hasData ? "var(--color-ink)" : "var(--color-muted)"}>
                        {m.hasData ? m.avg : t("teacher.charts.noDataLabel")}
                      </text>
                    );
                  }}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <section aria-labelledby="chart-hard" className="rounded-panel border border-line bg-surface p-6 shadow-lift lg:col-span-2">
        <h2 id="chart-hard" className="text-xl font-bold">
          {t("teacher.charts.hardTitle")}
        </h2>
        <p className="mt-1 text-sm text-muted">{t("teacher.charts.hardNote")}</p>
        <ul className="mt-5 grid grid-cols-1 gap-x-10 gap-y-4 md:grid-cols-2">
          {overview.hardTopics.map((h) => {
            const ref = getLesson(h.moduleId, h.lessonId);
            if (!ref) return null;
            return (
              <li key={`${h.moduleId}/${h.lessonId}`}>
                <div className="flex items-baseline justify-between gap-3">
                  <span className="min-w-0">
                    <span className="block truncate font-semibold">{tx(ref.lesson.title)}</span>
                    <span className="text-sm text-muted">{moduleTitle(ref.module.id)}</span>
                  </span>
                  <span className="shrink-0 text-sm">
                    <strong className="font-display text-lg font-extrabold">{h.errorRate}%</strong>{" "}
                    <span className="text-muted">
                      ({h.errors}/{h.total})
                    </span>
                  </span>
                </div>
                <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-ink/10" aria-hidden="true">
                  <div
                    className="h-full rounded-full bg-ink"
                    style={{ width: `${(h.errorRate / maxRate) * 100}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
