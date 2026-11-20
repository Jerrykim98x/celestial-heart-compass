import { SearchSunLongitude } from "astronomy-engine";

import { SOLAR_TERMS } from "../tables/solar-terms";
import type { SolarTermEvent } from "../types";

/**
 * Exact instant of a solar term: when the Sun's apparent geocentric ecliptic longitude reaches
 * the term's value (astronomy-engine). Results are UTC; compare with birth instants directly.
 */
export function solarTermInstant(year: number, termIndex: number): SolarTermEvent | null {
  const term = SOLAR_TERMS[termIndex];
  if (!term) return null;
  const [m, d] = term.approx;
  const start = new Date(Date.UTC(year, m - 1, d - 10));
  const t = SearchSunLongitude(term.longitude, start, 25);
  if (!t) return null;
  return { name: term.name, longitude: term.longitude, isJeol: term.isJeol, instantUtc: t.date.toISOString() };
}

export function solarTermsOfYear(year: number): SolarTermEvent[] {
  return SOLAR_TERMS.map((_, i) => solarTermInstant(year, i)).filter((t): t is SolarTermEvent => t !== null);
}

/** 節 (month-opening terms) whose instant falls in [startMs, endMs). */
export function jeolBetween(startMs: number, endMs: number): SolarTermEvent[] {
  const years = new Set([new Date(startMs).getUTCFullYear(), new Date(endMs).getUTCFullYear()]);
  return [...years]
    .flatMap((y) => solarTermsOfYear(y))
    .filter((t) => t.isJeol)
    .filter((t) => {
      const ms = Date.parse(t.instantUtc);
      return ms >= startMs && ms < endMs;
    });
}
