import { describe, expect, it } from "vitest";

import { validateBirthInfo } from "./birth-schema";
import type { BirthInfo } from "./types";

const valid: BirthInfo = {
  name: "서연",
  gender: "female",
  birthDate: "1994-03-17",
  calendar: "solar",
  birthTime: "07:30",
  timeUnknown: false,
  birthCity: "서울",
};

describe("birth info validation", () => {
  it("accepts complete birth info", () => {
    expect(validateBirthInfo(valid).ok).toBe(true);
  });

  it("requires a name or nickname", () => {
    const r = validateBirthInfo({ ...valid, name: "   " });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.name).toBeDefined();
  });

  it("requires a birth time unless '출생시간 모름' is checked", () => {
    const missing = validateBirthInfo({ ...valid, birthTime: "" });
    expect(missing.ok).toBe(false);
    if (!missing.ok) expect(missing.errors.birthTime).toBeDefined();

    const unknown = validateBirthInfo({ ...valid, birthTime: "07:30", timeUnknown: true });
    expect(unknown.ok).toBe(true);
    if (unknown.ok) expect(unknown.data.birthTime).toBe("");
  });

  it("rejects impossible and future dates", () => {
    expect(validateBirthInfo({ ...valid, birthDate: "1994-02-30" }).ok).toBe(false);
    expect(validateBirthInfo({ ...valid, birthDate: "2999-01-01" }).ok).toBe(false);
  });

  it("requires a birth city", () => {
    const r = validateBirthInfo({ ...valid, birthCity: "" });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.birthCity).toBeDefined();
  });
});
