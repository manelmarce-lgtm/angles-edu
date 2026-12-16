import { beforeEach, describe, expect, it } from "vitest";
import { ensureDatabase, resetBootForTests } from "./db";
import { ForbiddenError } from "./policy";
import { getAllAttempts, getAllRuns } from "./progressRepo";
import { classOverview, summarizeStudents } from "./teacherStats";
import { listStudents } from "./userRepo";
import { writeJSON } from "./storage";
import { quickLogin, register } from "@/features/auth/authService";

beforeEach(async () => {
  resetBootForTests();
  await ensureDatabase();
});

async function summaries() {
  const teacher = await quickLogin("teacher");
  const students = listStudents(teacher);
  return { teacher, students, list: summarizeStudents(students, getAllRuns(teacher), getAllAttempts(teacher)) };
}

describe("datos del grupo", () => {
  it("todos los estudiantes ficticios tienen progreso con perfiles distintos", async () => {
    const { list } = await summaries();
    const by = (name: string) => list.find((s) => s.student.name === name)!;
    expect(by("Aitana Molina").stats.completedLessons).toBe(21);
    expect(by("Jordi Ferrer").stats.avgScore).toBeGreaterThanOrEqual(85);
    expect(by("Hugo Navarro").stats.completedLessons).toBe(2);
    expect(by("Hugo Navarro").flags).toContain("inactive");
    expect(by("Pau Serra").flags).toContain("low");
    expect(by("Aitana Molina").flags).toEqual([]);
  });

  it("la migración v3 funciona sobre una base v2 y no duplica", async () => {
    writeJSON("meta", { version: 2, seededAt: new Date().toISOString() });
    writeJSON("runs", []);
    writeJSON("attempts", []);
    resetBootForTests();
    await ensureDatabase();
    const teacher = await quickLogin("teacher");
    const first = getAllRuns(teacher).length;
    expect(first).toBeGreaterThan(40);
    resetBootForTests();
    writeJSON("meta", { version: 2, seededAt: new Date().toISOString() });
    await ensureDatabase();
    expect(getAllRuns(teacher).length).toBe(first);
  });

  it("un estudiante recién registrado aparece en el panel como nuevo", async () => {
    await register({ name: "Eva Pons", email: "eva@correo.es", password: "secreto1" });
    const { list } = await summaries();
    const eva = list.find((s) => s.student.email === "eva@correo.es")!;
    expect(list).toHaveLength(7);
    expect(eva.flags).toEqual(["new"]);
    expect(eva.stats.avgScore).toBeNull();
  });

  it("la visión de grupo resume avance, notas y temas difíciles", async () => {
    const { list, teacher } = await summaries();
    const overview = classOverview(list, getAllAttempts(teacher));
    expect(overview.students).toBe(6);
    expect(overview.avgScore).toBeGreaterThan(60);
    expect(overview.avgScore).toBeLessThan(95);
    expect(overview.needAttention).toBeGreaterThanOrEqual(2);
    expect(overview.moduleAvg).toHaveLength(12);
    expect(overview.hardTopics.length).toBeGreaterThan(0);
    expect(overview.hardTopics[0].errorRate).toBeGreaterThanOrEqual(overview.hardTopics.at(-1)!.errorRate);
  });
});

describe("permisos del panel", () => {
  it("un estudiante no puede leer el progreso de todo el grupo", async () => {
    const student = await quickLogin("student");
    expect(() => getAllRuns(student)).toThrow(ForbiddenError);
    expect(() => getAllAttempts(student)).toThrow(ForbiddenError);
    expect(() => getAllRuns(null)).toThrow(ForbiddenError);
  });
});
