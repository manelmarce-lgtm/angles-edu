import { beforeEach, describe, expect, it } from "vitest";
import { ensureDatabase, resetBootForTests } from "./db";
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from "./seed";
import { ForbiddenError } from "./policy";
import { getStudent, listStudents, readAllRecords } from "./userRepo";
import { getSessionUser, login, logout, quickLogin, register } from "@/features/auth/authService";

beforeEach(async () => {
  resetBootForTests();
  await ensureDatabase();
});

describe("datos de prueba", () => {
  it("crea 1 profesor, el estudiante demo y 5 estudiantes ficticios", () => {
    const users = readAllRecords();
    expect(users.filter((u) => u.role === "teacher")).toHaveLength(1);
    expect(users.filter((u) => u.role === "student")).toHaveLength(6);
  });

  it("no se vuelve a sembrar si ya existe la base de datos", async () => {
    const before = readAllRecords().map((u) => u.id);
    resetBootForTests();
    await ensureDatabase();
    expect(readAllRecords().map((u) => u.id)).toEqual(before);
  });

  it("no guarda contraseñas en claro", () => {
    for (const u of readAllRecords()) {
      expect(JSON.stringify(u)).not.toContain(DEMO_PASSWORD);
    }
  });
});

describe("login", () => {
  it("entra con credenciales y rol correctos y guarda la sesión", async () => {
    const user = await login({ email: DEMO_ACCOUNTS.student.email, password: DEMO_PASSWORD, role: "student" });
    expect(user.role).toBe("student");
    expect(user).not.toHaveProperty("passwordHash");
    expect(getSessionUser()?.id).toBe(user.id);
  });

  it("ignora mayúsculas y espacios en el correo", async () => {
    const user = await login({ email: "  Alumno@Angles.DEMO ", password: DEMO_PASSWORD, role: "student" });
    expect(user.name).toBe(DEMO_ACCOUNTS.student.name);
  });

  it("rechaza una contraseña incorrecta", async () => {
    await expect(
      login({ email: DEMO_ACCOUNTS.student.email, password: "otra-cosa", role: "student" }),
    ).rejects.toMatchObject({ code: "invalid_credentials" });
    expect(getSessionUser()).toBeNull();
  });

  it("rechaza un correo que no existe con el mismo mensaje", async () => {
    await expect(
      login({ email: "nadie@angles.demo", password: DEMO_PASSWORD, role: "student" }),
    ).rejects.toMatchObject({ code: "invalid_credentials" });
  });

  it("avisa si la cuenta es de otro rol y no abre sesión", async () => {
    await expect(
      login({ email: DEMO_ACCOUNTS.teacher.email, password: DEMO_PASSWORD, role: "student" }),
    ).rejects.toMatchObject({ code: "wrong_role" });
    expect(getSessionUser()).toBeNull();
  });

  it("actualiza la última conexión", async () => {
    const before = readAllRecords().find((u) => u.email === DEMO_ACCOUNTS.student.email)!.lastLoginAt;
    await quickLogin("student");
    const after = readAllRecords().find((u) => u.email === DEMO_ACCOUNTS.student.email)!.lastLoginAt;
    expect(new Date(after!).getTime()).toBeGreaterThan(new Date(before!).getTime());
  });

  it("el acceso rápido funciona para ambos roles", async () => {
    expect((await quickLogin("teacher")).role).toBe("teacher");
    expect((await quickLogin("student")).role).toBe("student");
  });

  it("logout borra la sesión", async () => {
    await quickLogin("student");
    logout();
    expect(getSessionUser()).toBeNull();
  });
});

describe("registro", () => {
  it("crea un estudiante, abre sesión y lo recuerda tras recargar", async () => {
    const user = await register({ name: "  Marc   Soler ", email: "Marc@Correo.es", password: "secreto1" });
    expect(user.role).toBe("student");
    expect(user.name).toBe("Marc Soler");
    expect(user.lastLoginAt).not.toBeNull();
    expect(getSessionUser()?.email).toBe("marc@correo.es");
    await expect(login({ email: "marc@correo.es", password: "secreto1", role: "student" })).resolves.toBeTruthy();
  });

  it("no permite repetir correo", async () => {
    await expect(
      register({ name: "Otra Persona", email: DEMO_ACCOUNTS.student.email, password: "secreto1" }),
    ).rejects.toMatchObject({ code: "email_taken", field: "email" });
  });

  it("valida nombre, correo y contraseña", async () => {
    await expect(register({ name: "A", email: "a@b.es", password: "secreto1" })).rejects.toMatchObject({ field: "name" });
    await expect(register({ name: "Ana", email: "no-es-correo", password: "secreto1" })).rejects.toMatchObject({ field: "email" });
    await expect(register({ name: "Ana", email: "a@b.es", password: "123" })).rejects.toMatchObject({ field: "password" });
  });
});

describe("permisos por rol (RBAC)", () => {
  it("el profesor ve a todos los estudiantes", async () => {
    const teacher = await quickLogin("teacher");
    expect(listStudents(teacher)).toHaveLength(6);
  });

  it("un estudiante no puede listar a los demás", async () => {
    const student = await quickLogin("student");
    expect(() => listStudents(student)).toThrow(ForbiddenError);
    expect(() => listStudents(null)).toThrow(ForbiddenError);
  });

  it("un estudiante solo puede ver su propio perfil", async () => {
    const student = await quickLogin("student");
    const other = readAllRecords().find((u) => u.role === "student" && u.id !== student.id)!;
    expect(getStudent(student, student.id)?.id).toBe(student.id);
    expect(() => getStudent(student, other.id)).toThrow(ForbiddenError);
  });

  it("los datos públicos nunca incluyen hash ni sal", async () => {
    const teacher = await quickLogin("teacher");
    for (const s of listStudents(teacher)) {
      expect(s).not.toHaveProperty("passwordHash");
      expect(s).not.toHaveProperty("salt");
    }
  });
});
