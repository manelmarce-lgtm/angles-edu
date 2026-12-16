import { hashPassword, newId, randomSalt } from "@/lib/crypto";
import type { Role, UserRecord } from "./types";

export const DEMO_PASSWORD = "demo1234";

export const DEMO_ACCOUNTS: Record<Role, { email: string; name: string }> = {
  teacher: { email: "profe@angles.demo", name: "Laura Vidal" },
  student: { email: "alumno@angles.demo", name: "Nuria Casals" },
  learner: { email: "autodidacta@angles.demo", name: "Sergi Pons" },
};

interface SeedUser {
  role: Role;
  name: string;
  email: string;
  /** Horas desde la última conexión (null = nunca ha entrado). */
  hoursSinceLogin: number | null;
  /** Días desde que se creó la cuenta. */
  daysSinceCreated: number;
  avatarTone: number;
}

const SEED_USERS: SeedUser[] = [
  { role: "teacher", ...DEMO_ACCOUNTS.teacher, hoursSinceLogin: 3, daysSinceCreated: 120, avatarTone: 0 },
  { role: "student", ...DEMO_ACCOUNTS.student, hoursSinceLogin: 26, daysSinceCreated: 34, avatarTone: 1 },
  { role: "learner", ...DEMO_ACCOUNTS.learner, hoursSinceLogin: 30, daysSinceCreated: 12, avatarTone: 7 },
  { role: "student", name: "Jordi Ferrer", email: "jordi.ferrer@angles.demo", hoursSinceLogin: 2, daysSinceCreated: 41, avatarTone: 2 },
  { role: "student", name: "Lucía Romero", email: "lucia.romero@angles.demo", hoursSinceLogin: 9, daysSinceCreated: 38, avatarTone: 3 },
  { role: "student", name: "Pau Serra", email: "pau.serra@angles.demo", hoursSinceLogin: 75, daysSinceCreated: 41, avatarTone: 4 },
  { role: "student", name: "Aitana Molina", email: "aitana.molina@angles.demo", hoursSinceLogin: 5, daysSinceCreated: 29, avatarTone: 5 },
  { role: "student", name: "Hugo Navarro", email: "hugo.navarro@angles.demo", hoursSinceLogin: 240, daysSinceCreated: 41, avatarTone: 6 },
];

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

/** Cuentas iniciales: 1 profesor, 1 estudiante de prueba, 1 autodidacta de prueba y 5 estudiantes ficticios. */
export async function buildSeedUsers(now = Date.now()): Promise<UserRecord[]> {
  return Promise.all(
    SEED_USERS.map(async (s): Promise<UserRecord> => {
      const salt = randomSalt();
      return {
        id: newId(s.role === "teacher" ? "t" : s.role === "learner" ? "l" : "s"),
        role: s.role,
        name: s.name,
        email: s.email,
        passwordHash: await hashPassword(DEMO_PASSWORD, salt),
        salt,
        createdAt: new Date(now - s.daysSinceCreated * DAY).toISOString(),
        lastLoginAt:
          s.hoursSinceLogin === null ? null : new Date(now - s.hoursSinceLogin * HOUR).toISOString(),
        avatarTone: s.avatarTone,
      };
    }),
  );
}
