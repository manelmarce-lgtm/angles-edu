import type { ReactNode } from "react";

/** Contenedor común de los tooltips de los gráficos. */
export function ChartTip({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm shadow-lift">
      <p className="font-semibold">{title}</p>
      <div className="mt-0.5 text-muted">{children}</div>
    </div>
  );
}
