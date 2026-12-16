import { readJSON, writeJSON } from "@/data/storage";

/**
 * Freno a los intentos de acceso: tras MAX_FAILURES fallos seguidos con un mismo correo, ese correo queda
 * bloqueado LOCK_MINUTES minutos. Es una protección de cortesía en el navegador (no sustituye a un servidor).
 */
export const MAX_FAILURES = 5;
export const LOCK_MINUTES = 5;

interface Entry {
  fails: number;
  until: number;
}
type Book = Record<string, Entry>;
const KEY = "loginAttempts";

const read = (): Book => readJSON<Book>(KEY) ?? {};

/** Minutos que faltan para poder reintentar; 0 si no hay bloqueo. */
export function lockedMinutes(email: string, now = Date.now()): number {
  const e = read()[email];
  return e && e.until > now ? Math.ceil((e.until - now) / 60000) : 0;
}

export function recordFailure(email: string, now = Date.now()): void {
  const book = read();
  const prev = book[email];
  const fails = prev && prev.until <= now && prev.until !== 0 ? 1 : (prev?.fails ?? 0) + 1;
  book[email] = fails >= MAX_FAILURES ? { fails: 0, until: now + LOCK_MINUTES * 60000 } : { fails, until: 0 };
  writeJSON(KEY, book);
}

export function clearFailures(email: string): void {
  const book = read();
  if (book[email]) {
    delete book[email];
    writeJSON(KEY, book);
  }
}
