import { Temporal } from "@js-temporal/polyfill";

import type { CivilDate, CivilTime } from "../types";

export type ZonedResult =
  | { kind: "unique"; epochMs: number; offsetMinutes: number }
  | { kind: "ambiguous"; candidates: { epochMs: number; offsetMinutes: number }[] }
  | { kind: "nonexistent" };

/**
 * Civil wall-clock time at a place → UTC instant, using the IANA time zone database
 * (historical standard-time changes and DST included).
 * DST overlaps are reported as ambiguous and gaps as nonexistent — never silently shifted.
 */
export function wallTimeToInstant(date: CivilDate, time: CivilTime, timeZone: string): ZonedResult {
  const pdt = Temporal.PlainDateTime.from({ ...date, hour: time.hour, minute: time.minute });
  const earlier = pdt.toZonedDateTime(timeZone, { disambiguation: "earlier" });
  const later = pdt.toZonedDateTime(timeZone, { disambiguation: "later" });
  const sameWall = (z: Temporal.ZonedDateTime) => Temporal.PlainDateTime.compare(z.toPlainDateTime(), pdt) === 0;
  const pack = (z: Temporal.ZonedDateTime) => ({
    epochMs: z.epochMilliseconds,
    offsetMinutes: z.offsetNanoseconds / 60e9,
  });

  if (!sameWall(earlier) || !sameWall(later)) return { kind: "nonexistent" };
  if (earlier.epochMilliseconds === later.epochMilliseconds) return { kind: "unique", ...pack(earlier) };
  return { kind: "ambiguous", candidates: [pack(earlier), pack(later)] };
}

/** UTC offset (minutes) that the zone uses today on the same calendar day — for "offset changed" notices. */
export function presentDayOffsetMinutes(timeZone: string, month: number, day: number): number {
  const ref = Temporal.PlainDateTime.from({ year: 2020, month, day: Math.min(day, 28), hour: 12 });
  return ref.toZonedDateTime(timeZone).offsetNanoseconds / 60e9;
}

/**
 * Minutes of daylight saving contained in the zone's offset at an instant (0 when none).
 * Inferred from the surrounding IANA transitions: a DST period is a raised offset bounded by
 * transitions less than a year apart, so permanent standard-time changes (e.g. Korea 1961) count as 0.
 */
export function daylightSavingMinutes(epochMs: number, timeZone: string): number {
  const z = Temporal.Instant.fromEpochMilliseconds(epochMs).toZonedDateTimeISO(timeZone);
  const prev = z.getTimeZoneTransition("previous");
  const next = z.getTimeZoneTransition("next");
  if (!prev || !next || next.epochMilliseconds - prev.epochMilliseconds > 366 * 86_400_000) return 0;
  const offset = z.offsetNanoseconds / 60e9;
  const before = prev.subtract({ nanoseconds: 1 }).offsetNanoseconds / 60e9;
  const after = next.offsetNanoseconds / 60e9;
  const standard = Math.max(before, after);
  return offset > standard ? offset - standard : 0;
}

/** The civil calendar date of a UTC instant at a place. */
export function civilDateAt(epochMs: number, timeZone: string): CivilDate {
  const z = Temporal.Instant.fromEpochMilliseconds(epochMs).toZonedDateTimeISO(timeZone);
  return { year: z.year, month: z.month, day: z.day };
}

/** UTC instants bounding a civil date at a place: [start of day, start of next day). */
export function civilDayRange(date: CivilDate, timeZone: string): [number, number] {
  const d = Temporal.PlainDate.from(date);
  const start = d.toZonedDateTime({ timeZone }).epochMilliseconds;
  const end = d.add({ days: 1 }).toZonedDateTime({ timeZone }).epochMilliseconds;
  return [start, end];
}

/** "YYYY-MM-DDTHH:mm:ss" for a millisecond value interpreted as a naive (zone-less) clock. */
export function formatNaive(ms: number): string {
  return new Date(Math.round(ms / 1000) * 1000).toISOString().slice(0, 19);
}
