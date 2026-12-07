import { calculateAnalysis, calculateHiddenStems } from "./analysis";
import { jeolBetween } from "./calendar/solar-terms";
import { lunarToSolar } from "./calendar/lunar";
import { computed, unavailable } from "./computed";
import { calculateLuck } from "./luck";
import { calculateJudgements } from "./judgement";
import { calculatePillars } from "./pillars";
import { ENGINE_NAME, ENGINE_VERSION, resolvePolicy, type PolicyOverrides, type SajuPolicy } from "./policy";
import { civilDayRange, daylightSavingMinutes, formatNaive, presentDayOffsetMinutes, wallTimeToInstant } from "./time/normalize";
import { solarTimeAt } from "./time/solar-time";
import type { CivilDate, Computed, EngineWarning, NormalizedBirth, SajuChart, SajuInput } from "./types";

export * from "./types";
export { DEFAULT_POLICY, ENGINE_NAME, ENGINE_VERSION, resolvePolicy } from "./policy";
export type { PolicyOverrides, SajuPolicy } from "./policy";
export { LOCATIONS, findLocation } from "./time/locations";
export { lunarToSolar, solarToLunar } from "./calendar/lunar";

const fmtOffset = (min: number) => {
  const sign = min >= 0 ? "+" : "−";
  const a = Math.abs(min);
  return `UTC${sign}${String(Math.floor(a / 60)).padStart(2, "0")}:${String(a % 60).padStart(2, "0")}`;
};

function normalizeBirth(input: SajuInput, policy: SajuPolicy, warnings: EngineWarning[]): Computed<NormalizedBirth> {
  const { location } = input;
  const basis: string[] = [];

  // 1) Calendar date → solar civil date
  let solarDate: CivilDate = input.date;
  let lunarDate: NormalizedBirth["lunarDate"] = null;
  if (input.calendar === "lunar") {
    const conv = lunarToSolar(input.date, input.isLeapMonth);
    if (!conv.ok) {
      return unavailable(conv.reason === "OUT_OF_RANGE" ? "OUT_OF_RANGE" : "INVALID_INPUT", "음력 날짜를 양력으로 변환할 수 없습니다.");
    }
    solarDate = conv.solar;
    lunarDate = { ...input.date, isLeapMonth: input.isLeapMonth };
    basis.push(`음력 → 양력 변환: 한국천문연구원 기준 (korean-lunar-calendar)`);
  }

  // 2) 節 on the civil birth date at the birth place (for boundary handling)
  const [dayStart, dayEnd] = civilDayRange(solarDate, location.timeZone);
  const jeolOnBirthDate = jeolBetween(dayStart, dayEnd);

  const base: NormalizedBirth = {
    solarDate,
    lunarDate,
    timeKnown: input.time !== null,
    utcInstant: null,
    utcOffsetMinutes: null,
    localMeanTime: null,
    trueSolarTime: null,
    effectiveTime: null,
    corrections: null,
    jeolOnBirthDate,
  };

  if (input.time === null) {
    if (jeolOnBirthDate.length > 0) {
      warnings.push({
        code: "TERM_DAY_TIME_UNKNOWN",
        message: `출생일에 ${jeolOnBirthDate.map((t) => t.name).join("·")} 절입이 있어, 출생시간 없이는 절기 경계를 판단할 수 없습니다.`,
      });
    }
    return computed(base, basis);
  }

  // 3) Civil clock → UTC instant (IANA zone, history + DST)
  const zoned = wallTimeToInstant(solarDate, input.time, location.timeZone);
  if (zoned.kind === "nonexistent") {
    return unavailable("NONEXISTENT_LOCAL_TIME", "입력한 시각은 서머타임 전환으로 존재하지 않는 시각입니다. 출생시간을 다시 확인해 주세요.");
  }
  if (zoned.kind === "ambiguous") {
    warnings.push({
      code: "AMBIGUOUS_LOCAL_TIME",
      message: "서머타임 해제로 같은 시각이 두 번 있었습니다. 이른 쪽을 기준으로 계산합니다.",
    });
  }
  const { epochMs, offsetMinutes } = zoned.kind === "unique" ? zoned : zoned.candidates[0]!;
  basis.push(`표준시: ${location.timeZone} (${fmtOffset(offsetMinutes)}, IANA 시간대 DB)`);

  const today = presentDayOffsetMinutes(location.timeZone, solarDate.month, solarDate.day);
  if (today !== offsetMinutes) {
    warnings.push({
      code: "HISTORICAL_UTC_OFFSET",
      message: `출생 당시 이 지역의 시간은 ${fmtOffset(offsetMinutes)}로 현재(${fmtOffset(today)})와 달랐습니다. 자동으로 반영했습니다.`,
    });
  }

  // 4) Solar time
  const wallMs = epochMs + offsetMinutes * 60_000;
  const solar = solarTimeAt(epochMs, location.latitude, location.longitude);
  const effectiveMs =
    policy.solarTime === "true-solar" ? solar.trueSolarMs : policy.solarTime === "local-mean" ? solar.localMeanMs : wallMs;
  basis.push(
    policy.solarTime === "true-solar"
      ? `진태양시: 경도 ${location.longitude}° 보정 + 균시차 (astronomy-engine)`
      : policy.solarTime === "local-mean"
        ? `지방평균시: 경도 ${location.longitude}° 보정`
        : "보정 없이 표준시 사용",
  );

  // 5) Near a 節 boundary?
  const near = jeolBetween(epochMs - 2 * 86_400_000, epochMs + 2 * 86_400_000).filter(
    (t) => Math.abs(Date.parse(t.instantUtc) - epochMs) <= policy.termBoundary.warnWithinMinutes * 60_000,
  );
  for (const t of near) {
    const diff = Math.round((epochMs - Date.parse(t.instantUtc)) / 60_000);
    warnings.push({
      code: "TERM_BOUNDARY_NEAR",
      message: `${t.name} 절입 ${Math.abs(diff)}분 ${diff < 0 ? "전" : "후"} 출생입니다. 출생시간의 정확도가 연·월주에 영향을 줍니다.`,
    });
  }

  const effectiveHour = new Date(effectiveMs).getUTCHours();
  if (effectiveHour === 23 || effectiveHour === 0) {
    warnings.push({
      code: "ZISHI_HOUR",
      message: `보정 시각이 자시(子時)입니다. 일주 경계 정책: ${policy.dayBoundary === "split-zishi" ? "야자시·조자시 구분" : "23시 일주 교체"}.`,
    });
  }

  return computed(
    {
      ...base,
      utcInstant: new Date(epochMs).toISOString(),
      utcOffsetMinutes: offsetMinutes,
      localMeanTime: formatNaive(solar.localMeanMs),
      trueSolarTime: formatNaive(solar.trueSolarMs),
      effectiveTime: formatNaive(effectiveMs),
      corrections: {
        longitudeMinutes: (solar.localMeanMs - wallMs) / 60_000,
        daylightSavingMinutes: daylightSavingMinutes(epochMs, location.timeZone),
        equationOfTimeMinutes: solar.equationOfTimeMinutes,
      },
    },
    basis,
  );
}

/** Pure, deterministic entry point. Same input + policy → same chart. No network, no AI. */
export function calculateSajuChart(input: SajuInput, overrides?: PolicyOverrides): SajuChart {
  const policy = resolvePolicy(overrides);
  const warnings: EngineWarning[] = [];
  const normalized = normalizeBirth(input, policy, warnings);
  const pillars = calculatePillars(normalized, policy, input);
  const analysis = calculateAnalysis(pillars);
  const luck = calculateLuck(normalized, pillars, input.gender);
  const hiddenStems = calculateHiddenStems(pillars, policy);
  const judgements = calculateJudgements(pillars, hiddenStems, analysis.relations, normalized, policy);

  return {
    meta: { engine: ENGINE_NAME, engineVersion: ENGINE_VERSION, policy, warnings },
    input,
    normalized,
    pillars,
    hiddenStems,
    ...analysis,
    ...luck,
    ...judgements,
  };
}
