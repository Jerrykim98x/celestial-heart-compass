// @vitest-environment node
import { describe, expect, it } from "vitest";

import { calculateSajuChart, DEFAULT_POLICY, ENGINE_VERSION, findLocation, resolvePolicy } from "..";

describe("calculation policy", () => {
  it("defaults to the agreed policy", () => {
    expect(DEFAULT_POLICY.solarTime).toBe("true-solar");
    expect(DEFAULT_POLICY.dayBoundary).toBe("split-zishi");
    expect(DEFAULT_POLICY.lunarStandard).toBe("KASI");
    expect(DEFAULT_POLICY.timeUnknown).toBe("omit-hour");
    expect(DEFAULT_POLICY.hiddenStemsTable).toBe("kr-common-v1");
    expect(DEFAULT_POLICY.relations).toBe("relations-v1");
  });

  it("merges overrides without mutating the defaults", () => {
    const p = resolvePolicy({ solarTime: "standard", termBoundary: { warnWithinMinutes: 10 } });
    expect(p.solarTime).toBe("standard");
    expect(p.termBoundary).toEqual({ warnWithinMinutes: 10, whenTimeUnknown: DEFAULT_POLICY.termBoundary.whenTimeUnknown });
    expect(DEFAULT_POLICY.solarTime).toBe("true-solar");
  });

  it("records engine version and effective policy in every chart", () => {
    const chart = calculateSajuChart(
      { gender: "female", calendar: "solar", date: { year: 1994, month: 3, day: 17 }, isLeapMonth: false, time: { hour: 7, minute: 30 }, location: findLocation("seoul")! },
      { solarTime: "local-mean" },
    );
    expect(chart.meta.engineVersion).toBe(ENGINE_VERSION);
    expect(chart.meta.policy.solarTime).toBe("local-mean");
  });
});
