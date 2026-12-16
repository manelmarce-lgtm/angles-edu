import { beforeEach, describe, expect, it } from "vitest";
import { clearAll } from "@/data/storage";
import { LOCK_MINUTES, MAX_FAILURES, clearFailures, lockedMinutes, recordFailure } from "./throttle";

describe("freno de intentos de acceso", () => {
  beforeEach(() => clearAll());

  it("bloquea tras los fallos permitidos y avisa del tiempo", () => {
    const now = 1_000_000;
    for (let i = 0; i < MAX_FAILURES - 1; i++) recordFailure("a@b.es", now);
    expect(lockedMinutes("a@b.es", now)).toBe(0);
    recordFailure("a@b.es", now);
    expect(lockedMinutes("a@b.es", now)).toBe(LOCK_MINUTES);
  });
  it("el bloqueo termina y no afecta a otros correos", () => {
    const now = 5_000;
    for (let i = 0; i < MAX_FAILURES; i++) recordFailure("a@b.es", now);
    expect(lockedMinutes("otro@b.es", now)).toBe(0);
    expect(lockedMinutes("a@b.es", now + LOCK_MINUTES * 60000 + 1)).toBe(0);
  });
  it("un acceso correcto reinicia el contador", () => {
    for (let i = 0; i < MAX_FAILURES - 1; i++) recordFailure("a@b.es");
    clearFailures("a@b.es");
    recordFailure("a@b.es");
    expect(lockedMinutes("a@b.es")).toBe(0);
  });
});
