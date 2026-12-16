import { MODULES } from "../index";
import type { LearnBlock, LearnModule } from "../types";
import { LEARN_PART_1 } from "./part1";
import { LEARN_PART_2 } from "./part2";

/** Teoría comprimida en bloques, en el mismo orden que el temario. */
export const LEARN: LearnModule[] = MODULES.map((m) => {
  const found = [...LEARN_PART_1, ...LEARN_PART_2].find((l) => l.moduleId === m.id);
  if (!found) throw new Error(`Falta la teoría comprimida del módulo ${m.id}`);
  return found;
});

export function getLearnModule(moduleId: string | undefined): LearnModule | undefined {
  return LEARN.find((l) => l.moduleId === moduleId);
}

export const TOTAL_BLOCKS = LEARN.reduce((n, l) => n + l.blocks.length, 0);

/** Todos los bloques con el módulo al que pertenecen (para el buscador). */
export function allBlocks(): { moduleId: LearnModule["moduleId"]; block: LearnBlock }[] {
  return LEARN.flatMap((l) => l.blocks.map((block) => ({ moduleId: l.moduleId, block })));
}
