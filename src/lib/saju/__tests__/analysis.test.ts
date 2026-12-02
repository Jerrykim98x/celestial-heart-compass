// @vitest-environment node
import { describe, expect, it } from "vitest";

import { calculateSajuChart, findLocation, type SajuInput } from "..";
import { tenGodOf } from "../analysis";
import { HIDDEN_STEMS_KR, TEN_GOD_TABLE } from "../fixtures/classical-tables";
import { HIDDEN_STEM_TABLES } from "../tables/hidden-stems";
import { STEMS } from "../tables/stems";
import type { Branch } from "../types";

const seoul = findLocation("seoul")!;
const birth = (time: SajuInput["time"]): SajuInput => ({
  gender: "female", calendar: "solar", date: { year: 2025, month: 8, day: 24 }, isLeapMonth: false, time, location: seoul,
});

describe("십성 vs classical table", () => {
  for (const dm of STEMS) {
    it(`일간 ${dm.char}`, () => {
      expect(STEMS.map((s) => tenGodOf(dm.char, s.element, s.yinYang))).toEqual(TEN_GOD_TABLE[dm.char]);
    });
  }
});

describe("지장간 kr-common-v1 vs 국내 통용 월률분야", () => {
  const table = HIDDEN_STEM_TABLES["kr-common-v1"]!;
  it.each(Object.keys(HIDDEN_STEMS_KR))("%s", (b) => {
    expect(table.entries[b as Branch]!.map((x) => `${x.stem}${x.days}`)).toEqual(HIDDEN_STEMS_KR[b]);
  });
  it("each branch sums to 30 days", () => {
    for (const list of Object.values(table.entries)) expect(list!.reduce((a, x) => a + (x.days ?? 0), 0)).toBe(30);
  });
});

describe("chart analysis", () => {
  // 2025-08-24 00:20 Seoul → 을사년 갑신월 갑자일 병자시 (verified in pillars.test)
  const c = calculateSajuChart(birth({ hour: 0, minute: 20 }));
  it("ten gods for 甲 day master", () => {
    expect(c.tenGods.year).toMatchObject({ status: "computed", value: { stem: "겁재", branch: "식신" } });
    expect(c.tenGods.day).toMatchObject({ value: { stem: "일원", branch: "정인" } });
    expect(c.tenGods.hour).toMatchObject({ value: { stem: "식신", branch: "정인" } });
  });
  it("element counts over 8 characters: 乙巳 甲申 甲子 丙子", () => {
    expect(c.elements).toMatchObject({ status: "computed", value: { includesHour: true, counts: { wood: 3, fire: 2, earth: 0, metal: 1, water: 2 } } });
  });
  it("time unknown: no hour ten god, 6-character counts", () => {
    const u = calculateSajuChart(birth(null));
    expect(u.tenGods.hour.status).toBe("unavailable");
    expect(u.hiddenStems.hour.status).toBe("unavailable");
    expect(u.elements).toMatchObject({ value: { includesHour: false } });
  });
});
