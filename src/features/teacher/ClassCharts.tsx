import { Bar, BarChart, CartesianGrid, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { getLesson } from "@/content";
import type { ClassOverview, StudentSummary } from "@/data/teacherStats";
import { ChartTip } from "./ChartTip";

const TICK = { fill: "var(--color-muted)", fontSize: 13 };
const SHORT: Record<string, string> = {
  tenses: "Tiempos",
  passive: "Passive",
  phrasal: "Phrasal",
  vocab: "Vocab.",
  reading: "Reading",
};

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
    name: SHORT[m.moduleId],
    title: m.title,
    avg: m.avg ?? 0,
    students: m.students,
  }));

  const maxRate = Math.max(1, ...overview.hardTopics.map((t) => t.errorRate));

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      <Card id="chart-progress" title="Avance por estudiante" note="Porcentaje de las 15 lecciones completadas.">
        <div
          role="img"
          aria-label={`Avance por estudiante: ${byProgress.map((b) => `${b.name} ${b.percent}%`).join(", ")}`}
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
                      {payload[0].payload.done} de 15 lecciones ({payload[0].payload.percent}%)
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

      <Card id="chart-modules" title="Nota media por módulo" note="Media del grupo, con el último intento de cada lección.">
        <div
          role="img"
          aria-label={`Nota media por módulo: ${byModule.map((b) => `${b.title} ${b.avg}`).join(", ")}`}
          className="h-72"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={byModule} margin={{ top: 24, right: 8, bottom: 4, left: -16 }} barCategoryGap="22%">
              <CartesianGrid vertical={false} stroke="var(--color-line)" />
              <XAxis dataKey="name" interval={0} tick={{ ...TICK, fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} ticks={[0, 50, 100]} tick={TICK} axisLine={false} tickLine={false} />
              <Tooltip
                cursor={{ fill: "rgb(128 128 120 / 0.12)" }}
                content={({ active, payload }) =>
                  active && payload?.length ? (
                    <ChartTip title={payload[0].payload.title}>
                      Nota media {payload[0].payload.avg} ({payload[0].payload.students} estudiantes)
                    </ChartTip>
                  ) : null
                }
              />
              <Bar dataKey="avg" radius={[6, 6, 0, 0]} maxBarSize={44}>
                {byModule.map((m) => (
                  <Cell key={m.id} fill="var(--color-ink)" />
                ))}
                <LabelList dataKey="avg" position="top" style={{ fill: "var(--color-ink)", fontSize: 13, fontWeight: 700 }} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <section aria-labelledby="chart-hard" className="rounded-panel border border-line bg-surface p-6 shadow-lift lg:col-span-2">
        <h2 id="chart-hard" className="text-xl font-bold">
          Temas donde más falla el grupo
        </h2>
        <p className="mt-1 text-sm text-muted">Porcentaje de respuestas incorrectas en cada lección, sumando a todos los estudiantes.</p>
        <ul className="mt-5 grid grid-cols-1 gap-x-10 gap-y-4 md:grid-cols-2">
          {overview.hardTopics.map((t) => {
            const ref = getLesson(t.moduleId, t.lessonId);
            if (!ref) return null;
            return (
              <li key={`${t.moduleId}/${t.lessonId}`}>
                <div className="flex items-baseline justify-between gap-3">
                  <span className="min-w-0">
                    <span className="block truncate font-semibold">{ref.lesson.title}</span>
                    <span className="text-sm text-muted">{ref.module.title}</span>
                  </span>
                  <span className="shrink-0 text-sm">
                    <strong className="font-display text-lg font-extrabold">{t.errorRate}%</strong>{" "}
                    <span className="text-muted">
                      ({t.errors}/{t.total})
                    </span>
                  </span>
                </div>
                <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-ink/10" aria-hidden="true">
                  <div
                    className="h-full rounded-full bg-ink"
                    style={{ width: `${(t.errorRate / maxRate) * 100}%` }}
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
