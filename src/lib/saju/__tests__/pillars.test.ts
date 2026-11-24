// @vitest-environment node
import { describe, expect, it } from "vitest";

import { calculateSajuChart, findLocation, type PolicyOverrides, type SajuInput } from "..";
import { OHODUN, OSEODUN, SEXAGENARY_KO } from "../fixtures/classical-tables";
import { KASI_2025_LUNAR_MONTHS, KASI_2025_SOLAR_TERMS_KST, KASI_SECHA } from "../fixtures/kasi-2025";
import { pillarKo } from "../pillars/sexagenary";
import type { Computed, Pillar } from "../types";

const seoul = findLocation("seoul")!;
const birth = (y: number, m: number, d: number, time: SajuInput["time"]): SajuInput => ({
  gender: "female",
  calendar: "solar",
  date: { year: y, month: m, day: d },
  isLeapMonth: false,
  time,
  location: seoul,
});
const ko = (p: Computed<Pillar>) => (p.status === "computed" ? pillarKo(p.value) : p.status);
const chart = (input: SajuInput, policy?: PolicyOverrides) => calculateSajuChart(input, policy);
const next = (name: string) => SEXAGENARY_KO[(SEXAGENARY_KO.indexOf(name as never) + 1) % 60]!;

/** 月建 order: 節 → position in the 오호둔 row (寅月 first). */
const JEOL_ORDER = ["입춘", "경칩", "청명", "입하", "망종", "소서", "입추", "백로", "한로", "입동", "대설", "소한"];

describe("day pillar vs KASI 2025 일진", () => {
  it.each(KASI_2025_LUNAR_MONTHS.map((m) => [m.solar.join("-"), m] as const))("%s", (_, m) => {
    const c = chart(birth(m.solar[0], m.solar[1], m.solar[2], { hour: 12, minute: 0 }));
    expect(ko(c.pillars.day)).toBe(m.iljin);
  });

  it("converts lunar 2025 윤6월 1일 and takes that day's 일진", () => {
    const leap = KASI_2025_LUNAR_MONTHS.find((m) => m.leap)!;
    const c = chart({ ...birth(2025, 6, 1, { hour: 12, minute: 0 }), calendar: "lunar", isLeapMonth: true });
    expect(ko(c.pillars.day)).toBe(leap.iljin);
  });
});

describe("year pillar at the 입춘 instant (KASI 2025-02-03 23:10 KST)", () => {
  it("before 입춘 → previous year", () => {
    const c = chart(birth(2025, 2, 3, { hour: 23, minute: 5 }));
    expect(ko(c.pillars.year)).toBe(KASI_SECHA[2024]);
    expect(ko(c.pillars.month)).toBe(OHODUN["갑기"]![11]); // 丑月 of a 甲 year
  });
  it("after 입춘 → new year", () => {
    const c = chart(birth(2025, 2, 3, { hour: 23, minute: 15 }));
    expect(ko(c.pillars.year)).toBe(KASI_SECHA[2025]);
    expect(ko(c.pillars.month)).toBe(OHODUN["을경"]![0]); // 寅月 of an 乙 year
  });
  it("uses 입춘, not the lunar new year (2025-01-29 설날 is still 갑진년)", () => {
    expect(ko(chart(birth(2025, 1, 30, { hour: 12, minute: 0 })).pillars.year)).toBe(KASI_SECHA[2024]);
  });
});

describe("month pillar from KASI 2025 節 instants and 오호둔", () => {
  it.each(JEOL_ORDER.map((name, i) => [name, i] as const))("two days after %s", (name, i) => {
    const [m, d] = KASI_2025_SOLAR_TERMS_KST[name]!;
    const c = chart(birth(2025, m, d + 2, { hour: 12, minute: 0 }));
    // 소한 (Jan) is before 입춘, so it belongs to the 甲 year.
    const row = name === "소한" ? OHODUN["갑기"]! : OHODUN["을경"]!;
    expect(ko(c.pillars.month)).toBe(row[i]);
  });
  it("switches exactly at the 경칩 minute (2025-03-05 17:07 KST)", () => {
    expect(ko(chart(birth(2025, 3, 5, { hour: 17, minute: 0 })).pillars.month)).toBe(OHODUN["을경"]![0]);
    expect(ko(chart(birth(2025, 3, 5, { hour: 17, minute: 15 })).pillars.month)).toBe(OHODUN["을경"]![1]);
  });
});

describe("hour pillar by 오서둔 (2025-08-23 = KASI 갑자일)", () => {
  const hours = [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22];
  it.each(hours.map((h, i) => [h, i] as const))("standard clock %i:30", (h, i) => {
    const c = chart(birth(2025, 8, 23, { hour: h, minute: 30 }), { solarTime: "standard" });
    expect(ko(c.pillars.day)).toBe("갑자");
    expect(ko(c.pillars.hour)).toBe(OSEODUN["갑기"]![i]);
  });
  it("next day (을축일) uses the 乙 row", () => {
    const c = chart(birth(2025, 8, 24, { hour: 8, minute: 30 }), { solarTime: "standard" });
    expect(ko(c.pillars.day)).toBe(next("갑자"));
    expect(ko(c.pillars.hour)).toBe(OSEODUN["을경"]![4]);
  });
  it("true solar time moves Seoul 13:20 back into 午時 (about −34 min)", () => {
    const civil = birth(2025, 8, 23, { hour: 13, minute: 20 });
    expect(ko(chart(civil, { solarTime: "standard" }).pillars.hour)).toBe(OSEODUN["갑기"]![7]); // 未
    expect(ko(chart(civil).pillars.hour)).toBe(OSEODUN["갑기"]![6]); // 午
  });
});

describe("子時 day boundary policy", () => {
  const night = birth(2025, 8, 23, { hour: 23, minute: 50 }); // true solar ≈ 23:15
  it("split-zishi (default): 야자시 keeps the day, hour stem from the next day", () => {
    const c = chart(night);
    expect(ko(c.pillars.day)).toBe("갑자");
    expect(ko(c.pillars.hour)).toBe(OSEODUN["을경"]![0]);
  });
  it("unified-zishi: the day changes at 23:00", () => {
    const c = chart(night, { dayBoundary: "unified-zishi" });
    expect(ko(c.pillars.day)).toBe(next("갑자"));
    expect(ko(c.pillars.hour)).toBe(OSEODUN["을경"]![0]);
  });
  it("civil 00:20 on 8/24 is still 8/23 on true solar time (≈ 23:45)", () => {
    const c = chart(birth(2025, 8, 24, { hour: 0, minute: 20 }));
    expect(ko(c.pillars.day)).toBe("갑자");
    expect(ko(c.pillars.hour)).toBe(OSEODUN["을경"]![0]);
  });
});

describe("birth time unknown", () => {
  it("computes year, month and day from the date but never an hour pillar", () => {
    const c = chart(birth(2025, 8, 23, null));
    expect(ko(c.pillars.year)).toBe(KASI_SECHA[2025]);
    expect(ko(c.pillars.month)).toBe(OHODUN["을경"]![6]); // after 입추
    expect(ko(c.pillars.day)).toBe("갑자");
    expect(c.pillars.hour).toMatchObject({ status: "unavailable", reason: "TIME_UNKNOWN" });
  });
  it("on a 경칩 day keeps the year but leaves the month undetermined", () => {
    const c = chart(birth(2025, 3, 5, null));
    expect(ko(c.pillars.year)).toBe(KASI_SECHA[2025]);
    expect(c.pillars.month).toMatchObject({ status: "unavailable", reason: "AMBIGUOUS_TERM_BOUNDARY" });
  });
});
