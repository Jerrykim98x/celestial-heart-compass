// @vitest-environment node
import { describe, expect, it } from "vitest";

import { validateBirthInfo } from "./birth-schema";
import type { BirthInfo } from "./types";

const valid: BirthInfo = {
  name: "서연",
  gender: "female",
  birthDate: "1994-03-17",
  calendar: "solar",
  isLeapMonth: false,
  birthTime: "07:30",
  timeUnknown: false,
  birthPlaceId: "seoul",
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

  it("rejects impossible and future solar dates", () => {
    expect(validateBirthInfo({ ...valid, birthDate: "1994-02-30" }).ok).toBe(false);
    expect(validateBirthInfo({ ...valid, birthDate: "2999-01-01" }).ok).toBe(false);
  });

  it("zero-pads the entered date", () => {
    const r = validateBirthInfo({ ...valid, birthDate: "1994-3-7" });
    expect(r.ok && r.data.birthDate).toBe("1994-03-07");
  });

  it("requires a birth place from the list", () => {
    expect(validateBirthInfo({ ...valid, birthPlaceId: "" }).ok).toBe(false);
    expect(validateBirthInfo({ ...valid, birthPlaceId: "atlantis" }).ok).toBe(false);
  });

  // KASI 2025: 윤6월 exists (29 days), there is no 윤5월; regular 6월 has 30 days.
  it("accepts lunar dates per the KASI calendar, including leap months", () => {
    expect(validateBirthInfo({ ...valid, calendar: "lunar", birthDate: "2025-06-01", isLeapMonth: true }).ok).toBe(true);
    expect(validateBirthInfo({ ...valid, calendar: "lunar", birthDate: "2025-06-30", isLeapMonth: false }).ok).toBe(true);
  });

  it("rejects lunar dates that do not exist", () => {
    expect(validateBirthInfo({ ...valid, calendar: "lunar", birthDate: "2025-06-30", isLeapMonth: true }).ok).toBe(false);
    expect(validateBirthInfo({ ...valid, calendar: "lunar", birthDate: "2025-05-01", isLeapMonth: true }).ok).toBe(false);
  });

  it("ignores the leap flag for solar input", () => {
    const r = validateBirthInfo({ ...valid, isLeapMonth: true });
    expect(r.ok && r.data.isLeapMonth).toBe(false);
  });
});
