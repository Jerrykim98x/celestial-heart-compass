// @vitest-environment node
import { describe, expect, it } from "vitest";

import { daylightSavingMinutes, wallTimeToInstant } from "../time/normalize";
import { solarTimeAt } from "../time/solar-time";

describe("civil time → UTC (IANA time zone history)", () => {
  it("Seoul today is UTC+9", () => {
    const r = wallTimeToInstant({ year: 2026, month: 1, day: 1 }, { hour: 0, minute: 0 }, "Asia/Seoul");
    expect(r).toEqual({ kind: "unique", epochMs: Date.UTC(2025, 11, 31, 15, 0), offsetMinutes: 540 });
  });

  // Korea used UTC+8:30 from 1954-03-21 to 1961-08-09.
  it("Seoul 1955 uses UTC+8:30", () => {
    const r = wallTimeToInstant({ year: 1955, month: 1, day: 1 }, { hour: 12, minute: 0 }, "Asia/Seoul");
    expect(r).toEqual({ kind: "unique", epochMs: Date.UTC(1955, 0, 1, 3, 30), offsetMinutes: 510 });
  });

  // Korea observed DST in 1987–1988 (1988: May 8 02:00 → Oct 9 03:00, UTC+10).
  it("Seoul summer 1988 uses DST UTC+10", () => {
    const r = wallTimeToInstant({ year: 1988, month: 7, day: 15 }, { hour: 12, minute: 0 }, "Asia/Seoul");
    expect(r).toEqual({ kind: "unique", epochMs: Date.UTC(1988, 6, 15, 2, 0), offsetMinutes: 600 });
  });

  it("reports the skipped hour at DST start as nonexistent", () => {
    expect(wallTimeToInstant({ year: 1988, month: 5, day: 8 }, { hour: 2, minute: 30 }, "Asia/Seoul")).toEqual({
      kind: "nonexistent",
    });
  });

  it("reports the repeated hour at DST end as ambiguous", () => {
    const r = wallTimeToInstant({ year: 1988, month: 10, day: 9 }, { hour: 2, minute: 30 }, "Asia/Seoul");
    expect(r.kind).toBe("ambiguous");
  });
});

describe("solar time corrections", () => {
  it("longitude correction for Seoul (126.978°E) on UTC+9 is about −32.1 minutes", () => {
    const epochMs = Date.UTC(2025, 5, 1, 3, 0);
    const { localMeanMs } = solarTimeAt(epochMs, 37.5665, 126.978);
    const wallMs = epochMs + 9 * 3_600_000;
    expect((localMeanMs - wallMs) / 60_000).toBeCloseTo(126.978 * 4 - 540, 6);
  });

  // Equation of time extremes: about +16.4 min near Nov 3, about −14.2 min near Feb 11.
  it("equation of time is about +16.4 min on Nov 3", () => {
    const { equationOfTimeMinutes } = solarTimeAt(Date.UTC(2025, 10, 3, 3, 0), 37.5665, 126.978);
    expect(Math.abs(equationOfTimeMinutes - 16.4)).toBeLessThan(0.5);
  });

  it("equation of time is about −14.2 min on Feb 11", () => {
    const { equationOfTimeMinutes } = solarTimeAt(Date.UTC(2025, 1, 11, 3, 0), 37.5665, 126.978);
    expect(Math.abs(equationOfTimeMinutes + 14.2)).toBeLessThan(0.5);
  });
});

// IANA tzdata (asia, Rule ROK): Korea 1988 DST was +1h; 1955-01-01 was plain standard time (UTC+8:30);
// the 1961-08-10 change from UTC+8:30 to UTC+9 was a permanent standard-time change, not DST.
describe("daylight saving share of the civil offset", () => {
  it("Seoul summer 1988 contains 60 minutes of DST", () => {
    expect(daylightSavingMinutes(Date.UTC(1988, 6, 15, 2, 0), "Asia/Seoul")).toBe(60);
  });

  it("Seoul 1955-01-01 contains no DST", () => {
    expect(daylightSavingMinutes(Date.UTC(1955, 0, 1, 3, 30), "Asia/Seoul")).toBe(0);
  });

  it("Seoul after the 1961 standard-time change contains no DST", () => {
    expect(daylightSavingMinutes(Date.UTC(1961, 9, 1, 3, 0), "Asia/Seoul")).toBe(0);
  });

  it("Seoul today contains no DST", () => {
    expect(daylightSavingMinutes(Date.UTC(2025, 6, 15, 3, 0), "Asia/Seoul")).toBe(0);
  });
});
