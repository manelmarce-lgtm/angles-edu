import {
  ArrowLeftRight,
  BookOpen,
  Clock,
  GitBranch,
  Headphones,
  Link2,
  MessageSquareText,
  Puzzle,
  Quote,
  Scale,
  PenLine,
  Sprout,
  type LucideIcon,
} from "lucide-react";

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
  basics: { icon: Sprout, ...NEUTRAL },
  tenses: { icon: Clock, ...NEUTRAL },
  modals: { icon: Scale, ...NEUTRAL },
  conditionals: { icon: GitBranch, ...NEUTRAL },
  passive: { icon: ArrowLeftRight, ...NEUTRAL },
  reported: { icon: Quote, ...NEUTRAL },
  phrasal: { icon: Puzzle, ...NEUTRAL },
  prepositions: { icon: Link2, ...NEUTRAL },
  vocab: { icon: MessageSquareText, ...NEUTRAL },
  listening: { icon: Headphones, ...NEUTRAL },
  reading: { icon: BookOpen, ...NEUTRAL },
  writing: { icon: PenLine, ...NEUTRAL },
};
