import type { ReactElement } from "react";

/** Forma geométrica propia de cada módulo (así se distinguen en gráficos sin depender del color). */
export const MODULE_SHAPE: Record<string, "circle" | "square" | "triangle" | "diamond" | "cross"> = {
  tenses: "circle",
  passive: "square",
  phrasal: "triangle",
  vocab: "diamond",
  reading: "cross",
};

/** Dibuja la forma centrada en (cx, cy), para usarla dentro de un gráfico SVG. */
export function markShape(moduleId: string, cx: number, cy: number, r: number, props: Record<string, unknown> = {}): ReactElement {
  switch (MODULE_SHAPE[moduleId] ?? "circle") {
    case "square":
      return <rect x={cx - r * 0.85} y={cy - r * 0.85} width={r * 1.7} height={r * 1.7} rx={1.5} {...props} />;
    case "triangle":
      return <polygon points={`${cx},${cy - r} ${cx + r},${cy + r * 0.8} ${cx - r},${cy + r * 0.8}`} {...props} />;
    case "diamond":
      return <polygon points={`${cx},${cy - r * 1.15} ${cx + r * 1.15},${cy} ${cx},${cy + r * 1.15} ${cx - r * 1.15},${cy}`} {...props} />;
    case "cross":
      return (
        <path
          d={`M${cx - r * 0.35} ${cy - r}h${r * 0.7}v${r * 0.65}h${r * 0.65}v${r * 0.7}h-${r * 0.65}v${r * 0.65}h-${r * 0.7}v-${r * 0.65}h-${r * 0.65}v-${r * 0.7}h${r * 0.65}z`}
          {...props}
        />
      );
    default:
      return <circle cx={cx} cy={cy} r={r} {...props} />;
  }
}

/** Marca pequeña en HTML (leyendas, tablas). */
export function ModuleMark({ moduleId, className = "size-3" }: { moduleId: string; className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={`shrink-0 text-ink ${className}`} aria-hidden="true">
      {markShape(moduleId, 10, 10, 7, { fill: "currentColor" })}
    </svg>
  );
}
