import { beforeEach, describe, expect, it } from "vitest";
import { ensureDatabase, resetBootForTests } from "./db";
import { ForbiddenError } from "./policy";
import { getAttempts, getRuns, resetMyProgress, saveAttempt } from "./progressRepo";
import { getAllNotes, getNote, saveNote } from "./notesRepo";
import { pendingReview } from "./review";
import { bestStreak, computeAchievements } from "./achievements";
import { computeStats } from "./stats";
import { toCsv } from "@/lib/csv";
import { MODULES } from "@/content";
import { AuthError, changeMyPassword, login, quickLogin, updateMyName } from "@/features/auth/authService";

beforeEach(async () => {
  resetBootForTests();
  await ensureDatabase();
});

describe("repaso de errores", () => {
  it("solo propone ejercicios cuyo último intento fue un fallo, y los recientes primero", async () => {
    const nuria = await quickLogin("student");
    const attempts = getAttempts(nuria, nuria.id);
    const pending = pendingReview(attempts);
    expect(pending.length).toBeGreaterThan(0);
    const latest = new Map<string, boolean>();
    for (const a of [...attempts].sort((x, y) => x.at.localeCompare(y.at))) latest.set(`${a.moduleId}/${a.lessonId}/${a.exerciseId}`, a.correct);
    for (const p of pending) expect(latest.get(`${p.moduleId}/${p.lessonId}/${p.exercise.id}`)).toBe(false);
    const dates = pending.map((p) => p.failedAt);
    expect([...dates].sort().reverse()).toEqual(dates);
  });

  it("acertar un ejercicio en el repaso lo saca de la lista", async () => {
    const nuria = await quickLogin("student");
    const before = pendingReview(getAttempts(nuria, nuria.id));
    const first = before[0];
    saveAttempt(nuria, { moduleId: first.moduleId, lessonId: first.lessonId, exerciseId: first.exercise.id, correct: true, review: true });
    const after = pendingReview(getAttempts(nuria, nuria.id));
    expect(after.length).toBe(before.length - 1);
    expect(after.some((p) => p.exercise.id === first.exercise.id)).toBe(false);
  });

  it("respeta el límite", async () => {
    const nuria = await quickLogin("student");
    expect(pendingReview(getAttempts(nuria, nuria.id), 2).length).toBe(2);
  });
});

describe("logros", () => {
  it("Nuria tiene los logros que le corresponden y progreso en el resto", async () => {
    const nuria = await quickLogin("student");
    const runs = getRuns(nuria, nuria.id);
    const list = computeAchievements(runs, getAttempts(nuria, nuria.id), computeStats(runs));
    const by = (id: string) => list.find((a) => a.id === id)!;
    expect(list).toHaveLength(9);
    expect(by("first").unlocked).toBe(true);
    expect(by("rhythm").unlocked).toBe(true);
    expect(by("streak3").unlocked).toBe(true);
    expect(by("streak7").unlocked).toBe(false);
    expect(by("all").progress).toBe(5);
    expect(by("all").unlocked).toBe(false);
  });

  it("los logros de repaso cuentan aciertos marcados como repaso", async () => {
    const nuria = await quickLogin("student");
    const pend = pendingReview(getAttempts(nuria, nuria.id));
    for (const p of pend) saveAttempt(nuria, { moduleId: p.moduleId, lessonId: p.lessonId, exerciseId: p.exercise.id, correct: true, review: true });
    const runs = getRuns(nuria, nuria.id);
    const review = computeAchievements(runs, getAttempts(nuria, nuria.id), computeStats(runs)).find((a) => a.id === "review")!;
    expect(review.progress).toBe(Math.min(pend.length, 10));
  });

  it("bestStreak encuentra la racha más larga del historial", () => {
    const mk = (iso: string) => ({ studentId: "s", moduleId: "tenses", lessonId: "x", score: 80, total: 5, correct: 4, completedAt: iso }) as never;
    expect(bestStreak([])).toBe(0);
    expect(bestStreak([mk("2026-03-01T10:00:00"), mk("2026-03-02T10:00:00"), mk("2026-03-03T10:00:00"), mk("2026-03-10T10:00:00")])).toBe(3);
  });
});

describe("notas del profesor", () => {
  it("el profesor guarda, lee y borra notas", async () => {
    const teacher = await quickLogin("teacher");
    expect(getNote(teacher, "x")).toBeNull();
    expect(saveNote(teacher, "x", "  Repasar la pasiva  ")?.text).toBe("Repasar la pasiva");
    expect(getNote(teacher, "x")?.text).toBe("Repasar la pasiva");
    expect(Object.keys(getAllNotes(teacher))).toContain("x");
    expect(saveNote(teacher, "x", "   ")).toBeNull();
    expect(getNote(teacher, "x")).toBeNull();
  });

  it("un estudiante no puede leer ni escribir notas", async () => {
    const teacher = await quickLogin("teacher");
    saveNote(teacher, "x", "privado");
    const student = await quickLogin("student");
    expect(() => getNote(student, "x")).toThrow(ForbiddenError);
    expect(() => getAllNotes(student)).toThrow(ForbiddenError);
    expect(() => saveNote(student, "x", "hola")).toThrow(ForbiddenError);
    expect(() => getNote(null, "x")).toThrow(ForbiddenError);
  });
});

describe("cuenta", () => {
  it("cambia el nombre con validación", async () => {
    const nuria = await quickLogin("student");
    expect(updateMyName(nuria, "  Nuria   Casals Vila ").name).toBe("Nuria Casals Vila");
    expect(() => updateMyName(nuria, "A")).toThrow(AuthError);
    expect(() => updateMyName(null, "Nombre")).toThrow(AuthError);
  });

  it("cambia la contraseña pidiendo la actual y la nueva sirve para entrar", async () => {
    const nuria = await quickLogin("student");
    await expect(changeMyPassword(nuria, "mala", "nueva123")).rejects.toMatchObject({ field: "current" });
    await expect(changeMyPassword(nuria, "demo1234", "123")).rejects.toMatchObject({ field: "password" });
    await expect(changeMyPassword(nuria, "demo1234", "demo1234")).rejects.toMatchObject({ field: "password" });
    await changeMyPassword(nuria, "demo1234", "nueva123");
    await expect(login({ email: "alumno@angles.demo", password: "demo1234", role: "student" })).rejects.toBeInstanceOf(AuthError);
    await expect(login({ email: "alumno@angles.demo", password: "nueva123", role: "student" })).resolves.toMatchObject({ role: "student" });
  });

  it("borrar mi progreso solo afecta a mis datos", async () => {
    const nuria = await quickLogin("student");
    const teacher = await quickLogin("teacher");
    resetMyProgress(nuria);
    expect(getRuns(nuria, nuria.id)).toHaveLength(0);
    expect(getAttempts(nuria, nuria.id)).toHaveLength(0);
    expect(() => resetMyProgress(teacher)).toThrow(ForbiddenError);
  });
});

describe("CSV", () => {
  it("usa «;», escapa comillas y neutraliza fórmulas", () => {
    const csv = toCsv(["a", "b"], [["Hola; mundo", 'dice "sí"'], ["=SUMA(1)", null], ["-5", 3]]);
    expect(csv.split("\r\n")).toEqual(['a;b', '"Hola; mundo";"dice ""sí"""', "\'=SUMA(1);", "-5;3"]);
  });

  it("el contenido tiene 12 módulos", () => {
    expect(MODULES).toHaveLength(12);
  });
});
