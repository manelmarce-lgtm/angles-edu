import { readJSON, writeJSON } from "./storage";
import { assertRole } from "./policy";
import type { PublicUser } from "./types";

export interface TeacherNote {
  text: string;
  updatedAt: string;
}

const KEY = "notes";
export const MAX_NOTE_LENGTH = 2000;

function readAll(): Record<string, TeacherNote> {
  return readJSON<Record<string, TeacherNote>>(KEY) ?? {};
}

/** Las notas son privadas del profesor: un estudiante nunca puede leerlas ni escribirlas. */
export function getNote(actor: PublicUser | null, studentId: string): TeacherNote | null {
  assertRole(actor, "teacher");
  return readAll()[studentId] ?? null;
}

export function getAllNotes(actor: PublicUser | null): Record<string, TeacherNote> {
  assertRole(actor, "teacher");
  return readAll();
}

export function saveNote(actor: PublicUser | null, studentId: string, text: string): TeacherNote | null {
  assertRole(actor, "teacher");
  const all = readAll();
  const clean = text.trim().slice(0, MAX_NOTE_LENGTH);
  if (!clean) {
    delete all[studentId];
    writeJSON(KEY, all);
    return null;
  }
  const note = { text: clean, updatedAt: new Date().toISOString() };
  writeJSON(KEY, { ...all, [studentId]: note });
  return note;
}
