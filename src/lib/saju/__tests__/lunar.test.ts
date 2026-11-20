// @vitest-environment node
import { describe, expect, it } from "vitest";

import { lunarToSolar, solarToLunar } from "../calendar/lunar";
import { KASI_2025_LUNAR_MONTHS } from "../fixtures/kasi-2025";

describe("Korean lunar calendar (KASI)", () => {
  it.each(KASI_2025_LUNAR_MONTHS)("lunar 2025 $month월 (윤달: $leap) 1일 → KASI solar date", ({ month, leap, solar }) => {
    const r = lunarToSolar({ year: 2025, month, day: 1 }, leap);
    expect(r).toEqual({ ok: true, solar: { year: solar[0], month: solar[1], day: solar[2] } });
  });

  it.each(KASI_2025_LUNAR_MONTHS)("lunar 2025 $month월 (윤달: $leap) has $days days", ({ month, leap, days }) => {
    expect(lunarToSolar({ year: 2025, month, day: days }, leap).ok).toBe(true);
    if (days === 29) expect(lunarToSolar({ year: 2025, month, day: 30 }, leap).ok).toBe(false);
  });

  it("rejects a leap month the year does not have", () => {
    expect(lunarToSolar({ year: 2025, month: 5, day: 1 }, true)).toEqual({ ok: false, reason: "INVALID_DATE" });
  });

  it("rejects dates outside the supported range", () => {
    expect(lunarToSolar({ year: 2051, month: 1, day: 1 }, false)).toEqual({ ok: false, reason: "OUT_OF_RANGE" });
  });

  it("converts solar back to lunar with the leap flag", () => {
    expect(solarToLunar({ year: 2025, month: 7, day: 25 })).toEqual({
      ok: true,
      lunar: { year: 2025, month: 6, day: 1, isLeapMonth: true },
    });
  });
});
