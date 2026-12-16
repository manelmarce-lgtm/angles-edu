export type ModuleId =
  | "basics"
  | "tenses"
  | "modals"
  | "conditionals"
  | "passive"
  | "reported"
  | "phrasal"
  | "prepositions"
  | "vocab"
  | "listening"
  | "reading"
  | "writing";

interface ExerciseBase {
  id: string;
  /** Enunciado. En ejercicios de hueco, "____" marca dónde va la respuesta. */
  prompt: string;
  /** Explicación que se muestra tras responder. */
  explain: string;
  /**
   * Listening: texto en inglés que se reproduce con la voz del navegador.
   * Se oculta tras un botón de transcripción para no regalar la respuesta.
   */
  audio?: string;
}

export interface ChoiceExercise extends ExerciseBase {
  type: "choice";
  options: string[];
  /** Índice de la opción correcta dentro de `options` (las opciones se barajan al mostrarlas). */
  answer: number;
}

export interface GapExercise extends ExerciseBase {
  type: "gap";
  /** Respuestas aceptadas (la primera es la que se muestra como correcta). */
  answers: string[];
}

export interface OrderExercise extends ExerciseBase {
  type: "order";
  /** Frase de apoyo (por ejemplo, la oración activa que hay que pasar a pasiva). */
  context?: string;
  /** Palabras que se barajan para que la persona las ordene. */
  words: string[];
  /** Frases aceptadas (la primera es la que se muestra como correcta). */
  answers: string[];
}

/**
 * Escritura libre. No hay una única respuesta correcta: se comprueban requisitos objetivos
 * (mínimo de palabras y estructuras que deben aparecer) y después se enseña un modelo.
 */
export interface WriteExercise extends ExerciseBase {
  type: "write";
  /** Mínimo de palabras para darlo por válido. */
  minWords: number;
  /** Cada criterio es una expresión regular (sin distinguir mayúsculas). Deben cumplirse todos. */
  criteria: { label: string; pattern: string }[];
  /** Texto modelo que se muestra al comprobar. Debe cumplir todos los criterios. */
  model: string;
}

export type Exercise = ChoiceExercise | GapExercise | OrderExercise | WriteExercise;

export interface Theory {
  /** Admite **negrita**. */
  paragraphs: string[];
  examples: { en: string; es?: string }[];
  tip?: string;
  /** Texto de lectura (módulo Reading). */
  passage?: { title: string; paragraphs: string[] };
}

export interface Lesson {
  id: string;
  title: string;
  summary: string;
  minutes: number;
  theory: Theory;
  exercises: Exercise[];
}

export interface Module {
  id: ModuleId;
  title: string;
  tagline: string;
  level: string;
  lessons: Lesson[];
}

/** Un bloque de teoría comprimida de la sección «Aprender». */
export interface LearnBlock {
  id: string;
  title: string;
  /** Regla en una o dos frases. Admite **negrita**. */
  rule: string;
  /** Fórmula o esquema corto, por ejemplo «sujeto + can + verbo». */
  pattern?: string;
  examples: { en: string; es: string }[];
  /** Error típico y su corrección. */
  mistake?: { wrong: string; right: string; why: string };
  /** Lección del mismo módulo donde se practica esto. */
  practice?: string;
}

export interface LearnModule {
  moduleId: ModuleId;
  /** Para qué sirve el módulo, en una frase. */
  intro: string;
  blocks: LearnBlock[];
}
