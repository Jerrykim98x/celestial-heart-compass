import { jeolBetween } from "../calendar/solar-terms";
import { computed, unavailable } from "../computed";
import { pillarFromIndex, yearPillar } from "../pillars/sexagenary";
import { BRANCHES } from "../tables/branches";
import { STEMS } from "../tables/stems";
import type { Computed, Gender, LuckPeriod, NormalizedBirth, Pillar, PillarKey, SajuChart } from "../types";

const DAY = 86_400_000;
const idx60 = (p: Pillar) => {
  const s = STEMS.findIndex((x) => x.char === p.stem);
  const b = BRANCHES.findIndex((x) => x.char === p.branch);
  for (let i = 0; i < 60; i++) if (i % 10 === s && i % 12 === b) return i;
  return -1;
};

/** 대운 방향: 양남음녀 순행, 음남양녀 역행 (연간 음양 × 성별). */
export function daeunDirection(yearStem: Pillar["stem"], gender: Gender): "순행" | "역행" {
  const yang = STEMS.find((s) => s.char === yearStem)!.yinYang === "yang";
  return yang === (gender === "male") ? "순행" : "역행";
}

/** 대운수: 출생~다음(순행)/이전(역행) 節까지의 시간, 3일 = 1년 (1일 = 4개월). 반올림. */
export function daeunStart(birthMs: number, direction: "순행" | "역행") {
  const term =
    direction === "순행"
      ? jeolBetween(birthMs, birthMs + 40 * DAY)[0]
      : jeolBetween(birthMs - 40 * DAY, birthMs + 1).at(-1);
  if (!term) return null;
  const diffMs = Math.abs(Date.parse(term.instantUtc) - birthMs);
  const exactYears = diffMs / DAY / 3;
  return { term, diffDays: diffMs / DAY, exactYears, startAge: Math.max(1, Math.round(exactYears)), startsAtMs: birthMs + diffMs * 120 };
}

export function calculateLuck(
  normalized: Computed<NormalizedBirth>,
  pillars: Record<PillarKey, Computed<Pillar>>,
  gender: Gender,
): { daeun: SajuChart["daeun"]; seun: SajuChart["seun"] } {
  const year = pillars.year;
  const month = pillars.month;

  let seun: SajuChart["seun"];
  if (normalized.status !== "computed") seun = unavailable("DEPENDENCY_UNAVAILABLE");
  else {
    const y0 = normalized.value.solarDate.year;
    seun = computed(
      Array.from({ length: 100 }, (_, i) => ({ year: y0 + i, pillar: yearPillar(y0 + i) })),
      ["세운: 해당 연도 입춘부터 적용되는 연주 (60갑자 연속)"],
    );
  }

  let daeun: SajuChart["daeun"];
  if (normalized.status !== "computed" || !normalized.value.utcInstant) {
    daeun = unavailable("TIME_UNKNOWN", "대운 시작 나이는 출생 시각과 절입 시각의 차이로 계산하므로 출생시간이 필요합니다.");
  } else if (year.status !== "computed" || month.status !== "computed") {
    daeun = unavailable("DEPENDENCY_UNAVAILABLE", "연주·월주가 확정되어야 대운을 계산합니다.");
  } else {
    const direction = daeunDirection(year.value.stem, gender);
    const birthMs = Date.parse(normalized.value.utcInstant);
    const start = daeunStart(birthMs, direction);
    if (!start) daeun = unavailable("OUT_OF_RANGE", "절입 시각을 찾지 못했습니다.");
    else {
      const m = idx60(month.value);
      const step = direction === "순행" ? 1 : -1;
      const periods: LuckPeriod[] = Array.from({ length: 10 }, (_, i) => ({
        startAge: start.startAge + i * 10,
        pillar: pillarFromIndex(m + step * (i + 1)),
        startsAtUtc: new Date(start.startsAtMs + i * 10 * 365.2425 * DAY).toISOString(),
      }));
      daeun = computed({ direction, periods }, [
        `대운 방향: 연간 ${year.value.stem} × ${gender === "male" ? "남" : "여"} → ${direction} (양남음녀 순행, 음남양녀 역행)`,
        `대운수: ${direction === "순행" ? "다음" : "이전"} 절입 ${start.term.name}까지 ${start.diffDays.toFixed(2)}일 ÷ 3 = ${start.exactYears.toFixed(2)}년 → 반올림 ${start.startAge}`,
        "대운 간지: 월주에서 60갑자 순서대로 한 칸씩 진행",
      ]);
    }
  }
  return { daeun, seun };
}
