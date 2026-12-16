import type { Exercise, WriteExercise } from "./types";

/** Minúsculas, apóstrofos normalizados, espacios colapsados y sin puntuación final. */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[’‘`´]/g, "'")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/[.!?,;:]+$/g, "")
    .trim();
}

/**
 * Respuesta de la persona:
 * - choice: índice de la opción elegida dentro de `options`
 * - gap: texto escrito
 * - order: palabras en el orden elegido
 */
export type Response = number | string | string[];

export function countWords(text: string): number {
  return text.trim().split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
}

export interface WritingResult {
  ok: boolean;
  words: number;
  enoughWords: boolean;
  /** Un resultado por criterio, en el mismo orden que `exercise.criteria`. */
  criteria: { label: string; met: boolean }[];
}

/** Evalúa un texto libre contra los requisitos del ejercicio. */
export function evaluateWriting(exercise: WriteExercise, text: string): WritingResult {
  const words = countWords(text);
  const enoughWords = words >= exercise.minWords;
  const criteria = exercise.criteria.map((c) => ({ label: c.label, met: new RegExp(c.pattern, "is").test(text) }));
  return { ok: enoughWords && criteria.every((c) => c.met), words, enoughWords, criteria };
}

export function isCorrect(exercise: Exercise, response: Response): boolean {
  switch (exercise.type) {
    case "write":
      return typeof response === "string" && evaluateWriting(exercise, response).ok;
    case "choice":
      return response === exercise.answer;
    case "gap":
      return typeof response === "string" && exercise.answers.some((a) => normalize(a) === normalize(response));
    case "order": {
      if (!Array.isArray(response)) return false;
      const given = normalize(response.join(" "));
      return exercise.answers.some((a) => normalize(a) === given);
    }
  }
}

/** La respuesta correcta tal y como se enseña en el feedback. */
export function correctAnswerText(exercise: Exercise): string {
  switch (exercise.type) {
    case "choice":
      return exercise.options[exercise.answer];
    case "gap":
    case "order":
      return exercise.answers[0];
    case "write":
      return exercise.model;
  }
}
