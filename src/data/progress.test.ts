import { beforeEach, describe, expect, it } from "vitest";
import { ensureDatabase, resetBootForTests } from "./db";
import { DEMO_ACCOUNTS } from "./seed";
import { ForbiddenError } from "./policy";
import { getAttempts, getRuns, saveAttempt, saveRun } from "./progressRepo";
import { computeStats, computeStreak, dayKey, recommendNext, weakTopics } from "./stats";
import { readAllRecords } from "./userRepo";
import { quickLogin } from "@/features/auth/authService";
import { writeJSON } from "./storage";
import type { LessonRun } from "./types";

beforeEach(async () => {
  resetBootForTests();
  await ensureDatabase();
});

describe("progreso del estudiante demo", () => {
  it("viene con 5 lecciones completadas, racha de 4 y siguiente lección recomendada", async () => {
    const nuria = await quickLogin("student");
    const stats = computeStats(getRuns(nuria, nuria.id));
    expect(stats.completedLessons).toBe(5);
    expect(stats.percent).toBe(14);
    expect(stats.streak).toBe(4);
    expect(stats.avgScore).not.toBeNull();
    expect(stats.next).toMatchObject({ reason: "continue" });
    expect(stats.next?.module.id).toBe("phrasal");
    expect(stats.next?.lesson.id).toBe("work-study");
  });

  it("la migración v2 siembra el progreso en una base de datos antigua y no duplica", async () => {
    // Simula una base creada con la versión 1: sin progreso y con meta v1.
    writeJSON("runs", []);
    writeJSON("attempts", []);
    const meta = { version: 1, seededAt: new Date().toISOString() };
    writeJSON("meta", meta);
    resetBootForTests();
    await ensureDatabase();
    const nuria = await quickLogin("student");
    expect(getRuns(nuria, nuria.id)).toHaveLength(6);
    resetBootForTests();
    writeJSON("meta", meta);
    await ensureDatabase();
    expect(getRuns(nuria, nuria.id)).toHaveLength(6);
  });
});

describe("permisos del progreso", () => {
  it("un estudiante no puede leer el progreso de otro", async () => {
    const nuria = await quickLogin("student");
    const other = readAllRecords().find((u) => u.role === "student" && u.id !== nuria.id)!;
    expect(() => getRuns(nuria, other.id)).toThrow(ForbiddenError);
    expect(() => getAttempts(nuria, other.id)).toThrow(ForbiddenError);
  });

  it("el profesor puede leer el progreso de cualquier estudiante pero no escribir", async () => {
    const teacher = await quickLogin("teacher");
    const nuria = readAllRecords().find((u) => u.email === DEMO_ACCOUNTS.student.email)!;
    expect(getRuns(teacher, nuria.id).length).toBeGreaterThan(0);
    expect(() => saveRun(teacher, { moduleId: "tenses", lessonId: "future", correct: 5, total: 5 })).toThrow(ForbiddenError);
    expect(() => saveAttempt(teacher, { moduleId: "tenses", lessonId: "future", exerciseId: "x", correct: true })).toThrow(ForbiddenError);
  });

  it("guardar una lección la asocia siempre al estudiante que la hace", async () => {
    const nuria = await quickLogin("student");
    saveRun(nuria, { moduleId: "tenses", lessonId: "future", correct: 5, total: 5 });
    const runs = getRuns(nuria, nuria.id);
    expect(runs.at(-1)).toMatchObject({ studentId: nuria.id, lessonId: "future" });
    expect(computeStats(runs).completedLessons).toBe(6);
  });
});

describe("estadísticas", () => {
  const noon = (y: number, m: number, d: number) => new Date(y, m - 1, d, 12).getTime();
  const run = (ts: number, moduleId = "tenses", lessonId = "present", correct = 4): LessonRun => ({
    id: String(ts) + lessonId,
    studentId: "s",
    moduleId,
    lessonId,
    correct,
    total: 5,
    completedAt: new Date(ts).toISOString(),
  });

  it("la racha cuenta días seguidos y sigue viva si la última actividad fue ayer", () => {
    const now = noon(2026, 12, 12);
    const days = (...ds: number[]) => new Set(ds.map((d) => dayKey(new Date(2026, 11, d))));
    expect(computeStreak(days(12, 11, 10), now)).toBe(3);
    expect(computeStreak(days(11, 10), now)).toBe(2);
    expect(computeStreak(days(10, 9), now)).toBe(0);
    expect(computeStreak(days(12, 10), now)).toBe(1);
    expect(computeStreak(new Set(), now)).toBe(0);
  });

  it("la nota de una lección es la de su último intento", () => {
    const now = noon(2026, 12, 12);
    const stats = computeStats([run(noon(2026, 12, 10), "tenses", "present", 2), run(noon(2026, 12, 11), "tenses", "present", 5)], now);
    expect(stats.completedLessons).toBe(1);
    expect(stats.avgScore).toBe(100);
  });

  it("sin actividad se recomienda la primera lección", () => {
    expect(recommendNext(new Map())).toMatchObject({ reason: "start" });
    expect(computeStats([]).percent).toBe(0);
    expect(computeStats([]).avgScore).toBeNull();
  });

  it("temas donde más se falla: ordena por porcentaje de fallo y omite lo perfecto", () => {
    const at = new Date().toISOString();
    const a = (lessonId: string, correct: boolean) => ({ id: Math.random() + "", studentId: "s", moduleId: "tenses", lessonId, exerciseId: "e", correct, at });
    const weak = weakTopics([a("present", false), a("present", true), a("past", false), a("past", false), a("future", true)]);
    expect(weak.map((w) => w.lessonId)).toEqual(["past", "present"]);
    expect(weak[0].errorRate).toBe(100);
  });
});
