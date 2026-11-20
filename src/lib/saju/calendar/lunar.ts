import KoreanLunarCalendar from "korean-lunar-calendar";

import type { CivilDate } from "../types";

/**
 * Korean lunar calendar (KASI standard) via `korean-lunar-calendar`.
 * Supported: lunar 1000-01-01 … 2050-11-18, solar 1000-02-13 … 2050-12-31.
 */
export const LUNAR_RANGE = { min: { year: 1000, month: 1, day: 1 }, max: { year: 2050, month: 11, day: 18 } } as const;

export type LunarConversion =
  | { ok: true; solar: CivilDate }
  | { ok: false; reason: "OUT_OF_RANGE" | "INVALID_DATE" };

const toNum = (d: CivilDate) => d.year * 10000 + d.month * 100 + d.day;

export function lunarToSolar(lunar: CivilDate, isLeapMonth: boolean): LunarConversion {
  if (toNum(lunar) < toNum(LUNAR_RANGE.min) || toNum(lunar) > toNum(LUNAR_RANGE.max)) {
    return { ok: false, reason: "OUT_OF_RANGE" };
  }
  const cal = new KoreanLunarCalendar();
  if (!cal.setLunarDate(lunar.year, lunar.month, lunar.day, isLeapMonth)) return { ok: false, reason: "INVALID_DATE" };
  const s = cal.getSolarCalendar();
  return { ok: true, solar: { year: s.year, month: s.month, day: s.day } };
}

export function solarToLunar(solar: CivilDate): { ok: true; lunar: CivilDate & { isLeapMonth: boolean } } | { ok: false } {
  const cal = new KoreanLunarCalendar();
  if (!cal.setSolarDate(solar.year, solar.month, solar.day)) return { ok: false };
  const l = cal.getLunarCalendar();
  return { ok: true, lunar: { year: l.year, month: l.month, day: l.day, isLeapMonth: l.intercalation === true } };
}
