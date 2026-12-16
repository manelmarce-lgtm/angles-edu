import { basics } from "./modules/basics";
import { conditionals } from "./modules/conditionals";
import { listening } from "./modules/listening";
import { modals } from "./modules/modals";
import { passive } from "./modules/passive";
import { phrasal } from "./modules/phrasal";
import { prepositions } from "./modules/prepositions";
import { reading } from "./modules/reading";
import { reported } from "./modules/reported";
import { tenses } from "./modules/tenses";
import { vocab } from "./modules/vocab";
import { writing } from "./modules/writing";
import type { Lesson, Module, ModuleId } from "./types";

/** Orden del temario: es también el orden en que se recomienda estudiar. */
export const MODULES: Module[] = [
  basics,
  tenses,
  modals,
  conditionals,
  passive,
  reported,
  phrasal,
  prepositions,
  vocab,
  listening,
  reading,
  writing,
];

export interface LessonRef {
  module: Module;
  lesson: Lesson;
}

export const ALL_LESSONS: LessonRef[] = MODULES.flatMap((module) => module.lessons.map((lesson) => ({ module, lesson })));

export const TOTAL_LESSONS = ALL_LESSONS.length;

export function getModule(id: string | undefined): Module | undefined {
  return MODULES.find((m) => m.id === id);
}

export function getLesson(moduleId: string | undefined, lessonId: string | undefined): LessonRef | undefined {
  return ALL_LESSONS.find((r) => r.module.id === moduleId && r.lesson.id === lessonId);
}

export function lessonKey(moduleId: ModuleId | string, lessonId: string): string {
  return `${moduleId}/${lessonId}`;
}

/** La lección que va justo después en el temario (null si es la última). */
export function nextLessonAfter(moduleId: string, lessonId: string): LessonRef | null {
  const i = ALL_LESSONS.findIndex((r) => r.module.id === moduleId && r.lesson.id === lessonId);
  return i >= 0 && i < ALL_LESSONS.length - 1 ? ALL_LESSONS[i + 1] : null;
}
