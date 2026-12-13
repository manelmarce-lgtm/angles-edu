import { describe, expect, it } from "vitest";
import { ALL_LESSONS, MODULES, TOTAL_LESSONS } from "./index";
import { correctAnswerText, isCorrect, normalize } from "./check";
import type { Exercise } from "./types";

const exercises = ALL_LESSONS.flatMap((r) => r.lesson.exercises);

describe("temario", () => {
  it("tiene 5 módulos, 15 lecciones y 75 ejercicios", () => {
    expect(MODULES).toHaveLength(5);
    expect(TOTAL_LESSONS).toBe(15);
    expect(exercises).toHaveLength(75);
  });

  it("todas las lecciones tienen 5 ejercicios y teoría", () => {
    for (const { lesson } of ALL_LESSONS) {
      expect(lesson.exercises, lesson.id).toHaveLength(5);
      expect(lesson.theory.paragraphs.length, lesson.id).toBeGreaterThan(0);
    }
  });

  it("los ids de ejercicio y de lección son únicos", () => {
    const ids = exercises.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    const lessonIds = ALL_LESSONS.map((r) => `${r.module.id}/${r.lesson.id}`);
    expect(new Set(lessonIds).size).toBe(lessonIds.length);
  });

  it("los ejercicios de elección tienen respuesta válida y sin opciones repetidas", () => {
    for (const e of exercises) {
      if (e.type !== "choice") continue;
      expect(e.options.length, e.id).toBeGreaterThanOrEqual(2);
      expect(e.answer, e.id).toBeGreaterThanOrEqual(0);
      expect(e.answer, e.id).toBeLessThan(e.options.length);
      expect(new Set(e.options).size, e.id).toBe(e.options.length);
    }
  });

  it("las palabras de cada ejercicio de ordenar forman exactamente la respuesta principal", () => {
    for (const e of exercises) {
      if (e.type !== "order") continue;
      expect([...e.words].sort(), e.id).toEqual(e.answers[0].split(" ").sort());
      expect(isCorrect(e, e.answers[0].split(" ")), e.id).toBe(true);
    }
  });

  it("los ejercicios de hueco tienen respuestas y marcan el hueco", () => {
    for (const e of exercises) {
      if (e.type !== "gap") continue;
      expect(e.answers.length, e.id).toBeGreaterThan(0);
      expect(e.prompt, e.id).toContain("____");
    }
  });

  it("la respuesta correcta siempre se corrige como correcta y la incorrecta no", () => {
    for (const e of exercises as Exercise[]) {
      if (e.type === "choice") {
        expect(isCorrect(e, e.answer)).toBe(true);
        expect(isCorrect(e, (e.answer + 1) % e.options.length)).toBe(false);
      }
      expect(correctAnswerText(e).length).toBeGreaterThan(0);
    }
  });
});

describe("corrección", () => {
  const gap: Exercise = { id: "g", type: "gap", prompt: "x ____", answers: ["aren't watching", "are not watching"], explain: "" };

  it("ignora mayúsculas, espacios, puntuación final y apóstrofos tipográficos", () => {
    expect(isCorrect(gap, "  Aren’t   Watching. ")).toBe(true);
    expect(isCorrect(gap, "ARE NOT WATCHING")).toBe(true);
  });

  it("rechaza respuestas distintas", () => {
    expect(isCorrect(gap, "isn't watching")).toBe(false);
    expect(isCorrect(gap, "")).toBe(false);
  });

  it("normaliza con puntuación final", () => {
    expect(normalize("Hello?!")).toBe("hello");
  });

  it("acepta frases alternativas en ordenar", () => {
    const order = ALL_LESSONS.flatMap((r) => r.lesson.exercises).find((e) => e.id === "passive-transform-2")!;
    expect(isCorrect(order, "On Monday, the final specifications were approved by Sanchez.".split(" "))).toBe(true);
    expect(isCorrect(order, ["Monday", "on"])).toBe(false);
  });
});
