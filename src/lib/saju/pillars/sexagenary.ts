import { BRANCHES } from "../tables/branches";
import { STEMS } from "../tables/stems";
import type { CivilDate, Pillar } from "../types";

const mod = (n: number, m: number) => ((n % m) + m) % m;

/** 60갑자 index (0 = 甲子) → pillar. */
export function pillarFromIndex(index: number): Pillar {
  const i = mod(index, 60);
  return { stem: STEMS[i % 10]!.char, branch: BRANCHES[i % 12]!.char };
}

/** Pillar from separate stem (0 = 甲) and branch (0 = 子) indices. */
export function pillarFromParts(stemIndex: number, branchIndex: number): Pillar {
  return { stem: STEMS[mod(stemIndex, 10)]!.char, branch: BRANCHES[mod(branchIndex, 12)]!.char };
}

export const stemIndex = (p: Pillar) => STEMS.findIndex((s) => s.char === p.stem);
export const branchIndex = (char: string) => BRANCHES.findIndex((b) => b.char === char);

/** Korean reading, e.g. 甲子 → "갑자". */
export function pillarKo(p: Pillar): string {
  const s = STEMS.find((x) => x.char === p.stem)!;
  const b = BRANCHES.find((x) => x.char === p.branch)!;
  return s.ko + b.ko;
}

/** Year pillar of a saju year (입춘-based). 4 CE is 甲子 by the continuous cycle. */
export const yearPillar = (sajuYear: number) => pillarFromIndex(sajuYear - 4);

/** Julian day number of a proleptic Gregorian date. */
export function julianDayNumber(d: CivilDate): number {
  return Math.floor(Date.UTC(d.year, d.month - 1, d.day) / 86_400_000) + 2_440_588;
}

/** Day pillar: the 60-day cycle runs unbroken; JDN 11 is a 甲子 day. */
export const dayPillar = (d: CivilDate) => pillarFromIndex(julianDayNumber(d) - 11);

/** 오호둔: month stem from the year stem. `monthBranchIndex` 0 = 子 (寅 month = 2). */
export function monthPillar(yearStemIndex: number, monthBranchIndex: number): Pillar {
  const fromYin = mod(monthBranchIndex - 2, 12);
  return pillarFromParts((yearStemIndex % 5) * 2 + 2 + fromYin, monthBranchIndex);
}

/** 오서둔: hour stem from the day stem. `hourBranchIndex` 0 = 子. */
export function hourPillar(dayStemIndex: number, hourBranchIndex: number): Pillar {
  return pillarFromParts((dayStemIndex % 5) * 2 + hourBranchIndex, hourBranchIndex);
}

/** Clock hour → 時 branch index (23:00–00:59 子, 01:00–02:59 丑 …). */
export const hourBranchIndex = (hour: number) => Math.floor((hour + 1) / 2) % 12;

export function addDays(d: CivilDate, days: number): CivilDate {
  const t = new Date(Date.UTC(d.year, d.month - 1, d.day + days));
  return { year: t.getUTCFullYear(), month: t.getUTCMonth() + 1, day: t.getUTCDate() };
}
