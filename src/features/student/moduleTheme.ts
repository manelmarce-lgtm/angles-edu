import { ArrowLeftRight, BookOpen, Clock, MessageSquareText, Puzzle, type LucideIcon } from "lucide-react";

export interface ModuleTheme {
  icon: LucideIcon;
  /** Fondo + color de texto del icono. */
  tile: string;
  soft: string;
  bar: string;
  stroke: string;
}

/**
 * Los módulos se distinguen por su icono y su forma en los gráficos, no por color:
 * la interfaz es neutra y el acento queda para lo que importa.
 */
const NEUTRAL = { tile: "bg-ink text-on-brand", soft: "bg-brand-wash", bar: "bg-ink", stroke: "stroke-ink" };

export const MODULE_THEME: Record<string, ModuleTheme> = {
  tenses: { icon: Clock, ...NEUTRAL },
  passive: { icon: ArrowLeftRight, ...NEUTRAL },
  phrasal: { icon: Puzzle, ...NEUTRAL },
  vocab: { icon: MessageSquareText, ...NEUTRAL },
  reading: { icon: BookOpen, ...NEUTRAL },
};
