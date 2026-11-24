import { solarTermsOfYear } from "../calendar/solar-terms";
import { computed, notImplemented, unavailable } from "../computed";
import type { SajuPolicy } from "../policy";
import { SOLAR_TERMS } from "../tables/solar-terms";
import { civilDayRange } from "../time/normalize";
import type { CivilDate, Computed, NormalizedBirth, Pillar, PillarKey, SajuInput, SolarTermEvent } from "../types";
import {
  addDays,
  branchIndex,
  dayPillar,
  hourBranchIndex,
  hourPillar,
  monthPillar,
  pillarKo,
  stemIndex,
  yearPillar,
} from "./sexagenary";

const fmtLocal = (iso: string, timeZone: string) =>
  new Date(Math.round(Date.parse(iso) / 60_000) * 60_000).toLocaleString("ko-KR", { timeZone, dateStyle: "medium", timeStyle: "short", hourCycle: "h23" });

/** Latest 節 at or before an instant (searches this and the previous civil year). */
function latestJeolBefore(epochMs: number): SolarTermEvent | null {
  const y = new Date(epochMs).getUTCFullYear();
  const jeol = [...solarTermsOfYear(y - 1), ...solarTermsOfYear(y)]
    .filter((t) => t.isJeol && Date.parse(t.instantUtc) <= epochMs)
    .sort((a, b) => Date.parse(a.instantUtc) - Date.parse(b.instantUtc));
  return jeol.at(-1) ?? null;
}

const parseNaive = (s: string): { date: CivilDate; hour: number } => ({
  date: { year: Number(s.slice(0, 4)), month: Number(s.slice(5, 7)), day: Number(s.slice(8, 10)) },
  hour: Number(s.slice(11, 13)),
});

/**
 * Four pillars.
 * - year: the 입춘 instant (sun at 315°), not the lunar new year
 * - month: the latest 節 instant before birth, stem by 오호둔 from the year stem
 * - day: unbroken 60-day cycle on the policy clock, with the policy's 子時 day boundary
 * - hour: 12 two-hour branches on the policy clock, stem by 오서둔 from the day stem
 * Year/month compare absolute instants with absolute 節 instants, so no clock correction applies to them.
 */
export function calculatePillars(
  normalized: Computed<NormalizedBirth>,
  policy: SajuPolicy,
  input: Pick<SajuInput, "location">,
): Record<PillarKey, Computed<Pillar>> {
  if (normalized.status !== "computed") {
    const reason = normalized.status === "unavailable" ? normalized.reason : "INVALID_INPUT";
    const blocked = unavailable<Pillar>(reason, "출생 시각을 확정할 수 없어 계산하지 않습니다.");
    return { year: blocked, month: blocked, day: blocked, hour: blocked };
  }
  const n = normalized.value;
  const tz = input.location.timeZone;

  const termAmbiguous = !n.timeKnown && n.jeolOnBirthDate.length > 0;
  const ambiguous = (key: string) =>
    policy.termBoundary.whenTimeUnknown === "unavailable"
      ? unavailable<Pillar>(
          "AMBIGUOUS_TERM_BOUNDARY",
          `${n.jeolOnBirthDate.map((t) => t.name).join("·")} 절입일이라 출생시간 없이는 ${key}를 확정할 수 없습니다.`,
        )
      : notImplemented<Pillar>(`${key} 복수 후보`);
  const isIpchun = n.jeolOnBirthDate.some((t) => t.name === "입춘");

  // Reference instant for year/month. Time unknown: any instant of the civil day gives the same
  // result when no 節 falls on it (the ambiguous case is handled above).
  const instant = n.utcInstant ? Date.parse(n.utcInstant) : civilDayRange(n.solarDate, tz)[0];

  /* ----- year ----- */
  const ipchunIdx = SOLAR_TERMS.findIndex((t) => t.name === "입춘");
  const ipchun = solarTermsOfYear(n.solarDate.year)[ipchunIdx];
  let year: Computed<Pillar>;
  let yearStem = -1;
  if (termAmbiguous && isIpchun) year = ambiguous("연주");
  else if (!ipchun) year = unavailable("OUT_OF_RANGE", "입춘 시각을 계산할 수 없습니다.");
  else {
    const before = instant < Date.parse(ipchun.instantUtc);
    const sajuYear = n.solarDate.year - (before ? 1 : 0);
    const p = yearPillar(sajuYear);
    yearStem = stemIndex(p);
    year = computed(p, [
      `연주 ${pillarKo(p)}: ${n.solarDate.year}년 입춘 ${fmtLocal(ipchun.instantUtc, tz)} ${before ? "이전 출생 → 전년도" : "이후 출생"} (${sajuYear}년 기준)`,
    ]);
  }

  /* ----- month ----- */
  let month: Computed<Pillar>;
  if (termAmbiguous) month = ambiguous("월주");
  else if (yearStem < 0) month = unavailable("DEPENDENCY_UNAVAILABLE", "연주가 없어 월간(오호둔)을 정할 수 없습니다.");
  else {
    const jeol = latestJeolBefore(instant);
    const term = jeol && SOLAR_TERMS.find((t) => t.name === jeol.name);
    if (!jeol || !term?.monthBranch) month = unavailable("OUT_OF_RANGE", "절입 시각을 계산할 수 없습니다.");
    else {
      const p = monthPillar(yearStem, branchIndex(term.monthBranch));
      month = computed(p, [`월주 ${pillarKo(p)}: ${jeol.name} ${fmtLocal(jeol.instantUtc, tz)} 절입 이후, 월간은 오호둔`]);
    }
  }

  /* ----- day & hour ----- */
  let dayDate = n.solarDate;
  let hourResult: Computed<Pillar>;
  const dayBasis: string[] = [];
  if (n.timeKnown && n.effectiveTime) {
    const eff = parseNaive(n.effectiveTime);
    dayDate = eff.date;
    const lateZi = eff.hour === 23;
    if (lateZi && policy.dayBoundary === "unified-zishi") {
      dayDate = addDays(eff.date, 1);
      dayBasis.push("23시 이후 출생 → 일주 다음 날 (23시 일주 교체)");
    } else if (lateZi) {
      dayBasis.push("야자시(23~24시) 출생 → 일주는 당일 유지, 시간(時干)은 다음 날 기준");
    }
    const stemSource = dayPillar(lateZi && policy.dayBoundary === "split-zishi" ? addDays(dayDate, 1) : dayDate);
    const hp = hourPillar(stemIndex(stemSource), hourBranchIndex(eff.hour));
    hourResult = computed(hp, [`시주 ${pillarKo(hp)}: 적용 시각 ${n.effectiveTime.slice(11, 16)}, 시간은 오서둔`]);
  } else {
    dayBasis.push("출생시간 미상 → 입력 양력 날짜 기준 (자정 무렵 출생이면 달라질 수 있음)");
    hourResult = unavailable("TIME_UNKNOWN", "출생시간 미상 — 시주를 산출하지 않습니다.");
  }
  const dp = dayPillar(dayDate);
  const day = computed(dp, [
    `일주 ${pillarKo(dp)}: ${dayDate.year}.${dayDate.month}.${dayDate.day} 일진 (60갑자 연속 순환)`,
    ...dayBasis,
  ]);

  return { year, month, day, hour: hourResult };
}
