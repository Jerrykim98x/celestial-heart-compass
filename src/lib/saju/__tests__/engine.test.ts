// @vitest-environment node
import { describe, expect, it } from "vitest";

import { calculateSajuChart, findLocation, type SajuInput } from "..";
import { KASI_2025_LUNAR_MONTHS } from "../fixtures/kasi-2025";

const seoul = findLocation("seoul")!;
const base: SajuInput = {
  gender: "female",
  calendar: "solar",
  date: { year: 1994, month: 3, day: 17 },
  isLeapMonth: false,
  time: { hour: 7, minute: 30 },
  location: seoul,
};

describe("engine safety rules", () => {
  it("never produces an hour pillar when birth time is unknown", () => {
    const chart = calculateSajuChart({ ...base, time: null });
    expect(chart.pillars.hour).toMatchObject({ status: "unavailable", reason: "TIME_UNKNOWN" });
    expect(chart.hiddenStems.hour.status).toBe("unavailable");
    expect(chart.tenGods.hour.status).toBe("unavailable");
  });

  it("does not report unverified final judgements as computed", () => {
    const chart = calculateSajuChart(base);
    expect(chart.strength.status).toBe("computed");
    expect(chart.pattern.status).toBe("computed");
    expect(chart.usefulGod.status).toBe("computed");
    if (chart.strength.status !== "computed" || chart.pattern.status !== "computed" || chart.usefulGod.status !== "computed") throw new Error("Missing structural evidence");
    for (const v of [chart.strength.value.result.verdict, chart.pattern.value.result.primary, chart.usefulGod.value.result.yong]) {
      expect(v).toMatchObject({ status: "unavailable", reason: "REVIEW_REQUIRED" });
    }
  });

  it("marks year and month undeterminable on a 입춘 day without birth time", () => {
    // KASI 2025: 입춘 2025-02-03 23:10 KST
    const chart = calculateSajuChart({ ...base, date: { year: 2025, month: 2, day: 3 }, time: null });
    expect(chart.pillars.year).toMatchObject({ status: "unavailable", reason: "AMBIGUOUS_TERM_BOUNDARY" });
    expect(chart.pillars.month).toMatchObject({ status: "unavailable", reason: "AMBIGUOUS_TERM_BOUNDARY" });
    expect(chart.meta.warnings.map((w) => w.code)).toContain("TERM_DAY_TIME_UNKNOWN");
  });

  it("warns when born within the policy window of a 節", () => {
    // 10 minutes before KASI 입춘 2025-02-03 23:10 KST
    const chart = calculateSajuChart({ ...base, date: { year: 2025, month: 2, day: 3 }, time: { hour: 23, minute: 0 } });
    expect(chart.meta.warnings.map((w) => w.code)).toContain("TERM_BOUNDARY_NEAR");
  });
});

describe("birth normalisation", () => {
  it("converts lunar input with the leap-month flag (KASI 2025 윤6월 1일)", () => {
    const leap6 = KASI_2025_LUNAR_MONTHS.find((m) => m.leap)!;
    const chart = calculateSajuChart({ ...base, calendar: "lunar", date: { year: 2025, month: 6, day: 1 }, isLeapMonth: true });
    expect(chart.normalized.status).toBe("computed");
    if (chart.normalized.status === "computed") {
      expect(chart.normalized.value.solarDate).toEqual({ year: leap6.solar[0], month: leap6.solar[1], day: leap6.solar[2] });
    }
  });

  it("uses the UTC offset in force at birth (Seoul 1988 DST) and warns about it", () => {
    const chart = calculateSajuChart({ ...base, date: { year: 1988, month: 7, day: 15 }, time: { hour: 12, minute: 0 } });
    expect(chart.normalized.status).toBe("computed");
    if (chart.normalized.status === "computed") {
      expect(chart.normalized.value.utcInstant).toBe("1988-07-15T02:00:00.000Z");
      expect(chart.normalized.value.utcOffsetMinutes).toBe(600);
    }
    expect(chart.meta.warnings.map((w) => w.code)).toContain("HISTORICAL_UTC_OFFSET");
  });

  it("refuses a wall time skipped by DST instead of shifting it", () => {
    const chart = calculateSajuChart({ ...base, date: { year: 1988, month: 5, day: 8 }, time: { hour: 2, minute: 30 } });
    expect(chart.normalized).toMatchObject({ status: "unavailable", reason: "NONEXISTENT_LOCAL_TIME" });
  });

});
