// @vitest-environment node
import { describe, expect, it } from "vitest";
import { calculateSajuChart, findLocation } from "..";
import { calculateRelations } from "../analysis/relations";
import { computed, unavailable } from "../computed";
import { RELATION_REFERENCE } from "../fixtures/relations";
import type { Branch, Pillar, PillarKey, SajuChart, Stem } from "../types";

const chart = (a: Pillar, b: Pillar, c: Pillar = { stem: "乙", branch: "卯" }): SajuChart["pillars"] => ({
  year: computed(a), month: computed(b), day: computed(c), hour: unavailable("TIME_UNKNOWN"),
});
const branchPillar = (branch: Branch): Pillar => ({ stem: "甲", branch });

describe("published symbolic relationship tables", () => {
  for (const [type, groups] of Object.entries(RELATION_REFERENCE)) {
    for (const symbols of groups) {
      it(`${type} ${symbols} in either pillar order`, () => {
        for (const reverse of [false, true]) {
          const chars = [...symbols];
          if (reverse) chars.reverse();
          const make = (s: string): Pillar => type === "천간합" ? { stem: s as Stem, branch: "卯" } : branchPillar(s as Branch);
          const [a, b, c] = chars.map(make);
          if (!a || !b) throw new Error("Fixture must have at least two symbols");
          const result = calculateRelations(chart(a, b, c));
          expect(result.status).toBe("computed");
          if (result.status !== "computed") throw new Error("Missing relationships");
          expect(result.value).toEqual(expect.arrayContaining([expect.objectContaining({
            type, members: c ? ["year", "month", "day"] : ["year", "month"],
          })]));
        }
      });
    }
  }
});

describe("relationship safety and coverage", () => {
  it("requires all three different symbols for 삼합/방합; two symbols are not a full group", () => {
    const r = calculateRelations(chart(branchPillar("申"), branchPillar("子"), branchPillar("子")));
    if (r.status !== "computed") throw new Error("Missing result");
    expect(r.value.filter((v) => v.type === "삼합" || v.type === "방합")).toEqual([]);
  });
  it("preserves overlapping 六合/刑/破 on 巳申 and excludes an unknown hour", () => {
    const r = calculateRelations(chart(branchPillar("巳"), branchPillar("申")));
    if (r.status !== "computed") throw new Error("Missing result");
    expect(r.value.filter((v) => v.members.join() === "year,month").map((v) => v.type).sort()).toEqual(["육합", "형", "파"].sort());
    expect(r.value.some((v) => v.members.includes("hour"))).toBe(false);
    expect(r.basis).toContain("출생시간 미상: 시주 제외, 연·월·일주 범위만 계산");
  });
  it("does not assign self punishment to repeated 子", () => {
    const r = calculateRelations(chart(branchPillar("子"), branchPillar("子"), branchPillar("子")));
    expect(r).toMatchObject({ status: "computed", value: [] });
  });
  it("preserves distinct pillar positions for repeated 辰", () => {
    const p = chart(branchPillar("辰"), branchPillar("辰"), branchPillar("辰"));
    p.hour = computed(branchPillar("辰"));
    const r = calculateRelations(p);
    if (r.status !== "computed") throw new Error("Missing result");
    expect(r.value.filter((v) => v.type === "형").map((v) => v.members)).toEqual([
      ["year", "month"], ["year", "day"], ["year", "hour"], ["month", "day"], ["month", "hour"], ["day", "hour"],
    ]);
  });
  it.each<PillarKey>(["year", "month", "day", "hour"])("blocks missing %s except TIME_UNKNOWN hour", (key) => {
    const p = chart(branchPillar("巳"), branchPillar("申"));
    p[key] = unavailable("AMBIGUOUS_TERM_BOUNDARY");
    expect(calculateRelations(p)).toMatchObject({ status: "unavailable", reason: "DEPENDENCY_UNAVAILABLE" });
  });
  it("returns the published 巳申 relationships through the real chart engine", () => {
    const location = findLocation("seoul");
    if (!location) throw new Error("Seoul location missing");
    // KASI fixture in pillars.test: 2025-08-24 Seoul -> 乙巳 year, 甲申 month.
    const r = calculateSajuChart({ gender: "female", calendar: "solar", date: { year: 2025, month: 8, day: 24 }, isLeapMonth: false, time: null, location }).relations;
    if (r.status !== "computed") throw new Error("Missing result");
    expect(r.value.filter((v) => v.members.join() === "year,month").map((v) => v.type).sort()).toEqual(["육합", "형", "파"].sort());
  });
});