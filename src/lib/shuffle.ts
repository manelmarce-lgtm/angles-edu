/** Fisher-Yates. Devuelve una copia barajada. */
export function shuffle<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Baraja evitando devolver el mismo orden que el original (si hay más de un elemento distinto). */
export function shuffleDifferent<T>(items: readonly T[]): T[] {
  for (let i = 0; i < 8; i++) {
    const s = shuffle(items);
    if (s.some((v, idx) => v !== items[idx])) return s;
  }
  return [...items].reverse();
}
