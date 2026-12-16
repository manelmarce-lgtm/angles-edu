import { describe, expect, it } from "vitest";
import { ALL_LESSONS, MODULES, TOTAL_LESSONS } from "./index";
import { correctAnswerText, evaluateWriting, isCorrect, normalize } from "./check";
import type { Exercise } from "./types";

const exercises = ALL_LESSONS.flatMap((r) => r.lesson.exercises);

describe("temario", () => {
  it("tiene 12 módulos, 36 lecciones y 180 ejercicios", () => {
    expect(MODULES).toHaveLength(12);
    expect(TOTAL_LESSONS).toBe(36);
    expect(exercises).toHaveLength(180);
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

describe("writing", () => {
  const writes = exercises.filter((e) => e.type === "write");

  it("el módulo tiene ejercicios de escritura libre y cada uno tiene criterios", () => {
    expect(writes.length).toBeGreaterThanOrEqual(5);
    for (const e of writes) {
      if (e.type !== "write") continue;
      expect(e.criteria.length, e.id).toBeGreaterThanOrEqual(2);
      expect(e.minWords, e.id).toBeGreaterThan(3);
    }
  });

  it("el texto modelo cumple todos sus criterios y un texto vacío o sin relación no", () => {
    for (const e of writes) {
      if (e.type !== "write") continue;
      const result = evaluateWriting(e, e.model);
      expect(result, e.id).toMatchObject({ ok: true, enoughWords: true });
      expect(result.criteria.every((c) => c.met), e.id).toBe(true);
      expect(isCorrect(e, ""), e.id).toBe(false);
      expect(isCorrect(e, "banana table"), e.id).toBe(false);
    }
  });

  it("distingue entre pocas palabras y criterios que faltan", () => {
    const e = writes.find((x) => x.id === "writing-sentences-5")!;
    if (e.type !== "write") throw new Error("tipo");
    const short = evaluateWriting(e, "I learn because I travel.");
    expect(short.enoughWords).toBe(false);
    const noBecause = evaluateWriting(e, "I am learning English to travel and meet new people.");
    expect(noBecause.enoughWords).toBe(true);
    expect(noBecause.criteria.find((c) => c.label.includes("because"))?.met).toBe(false);
  });
});

describe("listening", () => {
  it("las lecciones de listening tienen audio en todos los ejercicios", () => {
    const listening = MODULES.find((m) => m.id === "listening")!;
    expect(listening.lessons.length).toBeGreaterThanOrEqual(3);
    for (const lesson of listening.lessons) for (const e of lesson.exercises) expect(e.audio?.length, e.id).toBeGreaterThan(10);
  });

  it("los ejercicios de gap con audio aceptan la cifra y su escritura en letras", () => {
    const e = exercises.find((x) => x.id === "listening-dialogues-3")!;
    expect(isCorrect(e, "600")).toBe(true);
    expect(isCorrect(e, "Six hundred")).toBe(true);
    expect(isCorrect(e, "60")).toBe(false);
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

describe("aprender (teoría en bloques)", () => {
  it("hay teoría para todos los módulos y cada bloque enlaza con una lección real", async () => {
    const { LEARN } = await import("./learn");
    expect(LEARN.map((l) => l.moduleId)).toEqual(MODULES.map((m) => m.id));
    for (const l of LEARN) {
      const mod = MODULES.find((m) => m.id === l.moduleId)!;
      expect(l.blocks.length, l.moduleId).toBeGreaterThanOrEqual(3);
      expect(new Set(l.blocks.map((b) => b.id)).size, l.moduleId).toBe(l.blocks.length);
      for (const b of l.blocks) {
        expect(b.examples.length, b.id).toBeGreaterThanOrEqual(2);
        if (b.practice) expect(mod.lessons.some((x) => x.id === b.practice), `${l.moduleId}/${b.id}`).toBe(true);
      }
    }
  });
});

import { CONTENT_DICTIONARIES } from "./i18n";
import { LEARN } from "./learn";

describe("traducción de la parte explicativa", () => {
  const texts = new Set<string>();
  for (const m of MODULES)
    for (const l of m.lessons) {
      texts.add(l.title);
      texts.add(l.summary);
      l.theory.paragraphs.forEach((p) => texts.add(p));
      if (l.theory.tip) texts.add(l.theory.tip);
      for (const e of l.exercises) texts.add(e.explain);
    }
  for (const lm of LEARN) {
    texts.add(lm.intro);
    for (const b of lm.blocks) {
      texts.add(b.title);
      texts.add(b.rule);
      if (b.mistake) texts.add(b.mistake.why);
    }
  }
  const missing = (lang: "es" | "ca" | "en") => [...texts].filter((s) => !(s in CONTENT_DICTIONARIES[lang]));

  it("todo texto explicativo tiene versión catalana salvo los neutros (títulos de tema en inglés)", () => {
    const m = missing("ca").filter((s) => !s.startsWith("«") && (/[áíóúñ¿¡«]/.test(s) || s.length > 60));
    expect(m).toEqual([]);
  });
  it("todo texto original en castellano tiene versión inglesa", () => {
    const m = missing("en").filter((s) => /[áíóúñ¿¡«]/.test(s) || /\b(el|la|los|las|que|con|para|una)\b/.test(s));
    expect(m).toEqual([]);
  });
  it("todo texto original en inglés largo tiene versión castellana", () => {
    const m = missing("es").filter((s) => !(s in CONTENT_DICTIONARIES.en) && !/[áíóúñ¿¡«]/.test(s) && s.length > 60);
    expect(m).toEqual([]);
  });
});
