// @vitest-environment node
import { describe, expect, it } from "vitest";

import { calculateSajuChart, findLocation, type SajuInput } from "..";
import { KASI_2025_SOLAR_TERMS_KST } from "../fixtures/kasi-2025";
import { daeunDirection } from "../luck";

const kst = ([m, d, h, mi]: [number, number, number, number]) => Date.UTC(2025, m - 1, d, h - 9, mi);
// 2025-08-24 00:20 KST, Seoul — 을사년 갑신월 (KASI)
const input: SajuInput = {
  gender: "male",
  calendar: "solar",
  date: { year: 2025, month: 8, day: 24 },
  isLeapMonth: false,
  time: { hour: 0, minute: 20 },
  location: findLocation("seoul")!,
};
const birth = Date.UTC(2025, 7, 23, 15, 20);

describe("대운", () => {
  it("direction: 양남음녀 순행, 음남양녀 역행", () => {
    expect(daeunDirection("甲", "male")).toBe("순행");
    expect(daeunDirection("甲", "female")).toBe("역행");
    expect(daeunDirection("乙", "male")).toBe("역행");
    expect(daeunDirection("乙", "female")).toBe("순행");
  });

  it("음남 역행: start age from previous 節 (KASI 입추), 3 days = 1 year, pillars step back from 갑신", () => {
    const chart = calculateSajuChart(input);
    expect(chart.daeun.status).toBe("computed");
    if (chart.daeun.status !== "computed") return;
    const expected = Math.round((birth - kst(KASI_2025_SOLAR_TERMS_KST["입추"]!)) / 86_400_000 / 3);
    expect(chart.daeun.value.direction).toBe("역행");
    expect(chart.daeun.value.periods[0]!.startAge).toBe(expected);
    expect(chart.daeun.value.periods.slice(0, 3).map((p) => p.pillar.stem + p.pillar.branch)).toEqual(["癸未", "壬午", "辛巳"]);
  });

  it("음녀 순행: start age from next 節 (KASI 백로), pillars step forward", () => {
    const chart = calculateSajuChart({ ...input, gender: "female" });
    if (chart.daeun.status !== "computed") throw new Error("not computed");
    const expected = Math.round((kst(KASI_2025_SOLAR_TERMS_KST["백로"]!) - birth) / 86_400_000 / 3);
    expect(chart.daeun.value.periods[0]!.startAge).toBe(expected);
    expect(chart.daeun.value.periods.slice(0, 2).map((p) => p.pillar.stem + p.pillar.branch)).toEqual(["乙酉", "丙戌"]);
  });

  it("is unavailable without birth time; 세운 still follows the year cycle (2026 丙午)", () => {
    const chart = calculateSajuChart({ ...input, time: null });
    expect(chart.daeun).toMatchObject({ status: "unavailable", reason: "TIME_UNKNOWN" });
    if (chart.seun.status !== "computed") throw new Error("seun");
    expect(chart.seun.value.find((y) => y.year === 2026)!.pillar).toEqual({ stem: "丙", branch: "午" });
  });
});
