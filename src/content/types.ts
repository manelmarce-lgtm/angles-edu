export type ModuleId = "tenses" | "passive" | "phrasal" | "vocab" | "reading";

interface ExerciseBase {
  id: string;
  /** Enunciado. En ejercicios de hueco, "____" marca dónde va la respuesta. */
  prompt: string;
  /** Explicación que se muestra tras responder. */
  explain: string;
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

export type Exercise = ChoiceExercise | GapExercise | OrderExercise;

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
