import { findLocation, type SajuInput } from "@/lib/saju";

import type { BirthInfo } from "./types";

/** Validated form data → engine input. Returns null if the place id is unknown. */
export function toSajuInput(info: BirthInfo): SajuInput | null {
  const location = findLocation(info.birthPlaceId);
  const [y, m, d] = info.birthDate.split("-").map(Number);
  if (!location || !y || !m || !d) return null;
  const [hh, mm] = info.birthTime.split(":").map(Number);
  return {
    gender: info.gender,
    calendar: info.calendar,
    date: { year: y, month: m, day: d },
    isLeapMonth: info.calendar === "lunar" && info.isLeapMonth,
    time: info.timeUnknown || hh === undefined || mm === undefined || Number.isNaN(hh) ? null : { hour: hh, minute: mm },
    location,
  };
}
