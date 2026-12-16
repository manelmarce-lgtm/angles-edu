import type { ReactElement } from "react";

/** Forma geométrica propia de cada módulo (así se distinguen en gráficos sin depender del color). */
type Shape = "circle" | "square" | "triangle" | "diamond" | "cross" | "hexagon" | "down" | "pentagon" | "bar" | "x" | "star" | "ring";

export const MODULE_SHAPE: Record<string, Shape> = {
  basics: "hexagon",
  tenses: "circle",
  modals: "bar",
  conditionals: "down",
  passive: "square",
  reported: "pentagon",
  phrasal: "triangle",
  prepositions: "x",
  vocab: "diamond",
  listening: "star",
  reading: "cross",
  writing: "ring",
};

function polygon(cx: number, cy: number, r: number, sides: number, rotation = -Math.PI / 2): string {
  return Array.from({ length: sides }, (_, i) => {
    const a = rotation + (i * 2 * Math.PI) / sides;
    return `${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`;
  }).join(" ");
}

function crossPath(cx: number, cy: number, r: number): string {
  return `M${cx - r * 0.35} ${cy - r}h${r * 0.7}v${r * 0.65}h${r * 0.65}v${r * 0.7}h-${r * 0.65}v${r * 0.65}h-${r * 0.7}v-${r * 0.65}h-${r * 0.65}v-${r * 0.7}h${r * 0.65}z`;
}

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
      return <path d={crossPath(cx, cy, r)} {...props} />;
    case "x":
      return <path d={crossPath(cx, cy, r)} transform={`rotate(45 ${cx} ${cy})`} {...props} />;
    case "hexagon":
      return <polygon points={polygon(cx, cy, r * 1.1, 6, 0)} {...props} />;
    case "pentagon":
      return <polygon points={polygon(cx, cy, r * 1.1, 5)} {...props} />;
    case "down":
      return <polygon points={`${cx - r},${cy - r * 0.8} ${cx + r},${cy - r * 0.8} ${cx},${cy + r}`} {...props} />;
    case "bar":
      return <rect x={cx - r * 1.2} y={cy - r * 0.45} width={r * 2.4} height={r * 0.9} rx={1.5} {...props} />;
    case "ring":
      return (
        <path
          fillRule="evenodd"
          d={`M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0zM${cx - r * 0.45} ${cy}a${r * 0.45} ${r * 0.45} 0 1 1 ${r * 0.9} 0a${r * 0.45} ${r * 0.45} 0 1 1 ${-r * 0.9} 0z`}
          {...props}
        />
      );
    case "star":
      return <polygon points={`${cx},${cy - r * 1.25} ${cx + r * 0.4},${cy - r * 0.4} ${cx + r * 1.25},${cy} ${cx + r * 0.4},${cy + r * 0.4} ${cx},${cy + r * 1.25} ${cx - r * 0.4},${cy + r * 0.4} ${cx - r * 1.25},${cy} ${cx - r * 0.4},${cy - r * 0.4}`} {...props} />;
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
