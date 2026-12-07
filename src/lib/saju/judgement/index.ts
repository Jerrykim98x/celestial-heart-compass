import { jeolBetween } from "../calendar/solar-terms";
import { computed, unavailable } from "../computed";
import type { SajuPolicy } from "../policy";
import type { NormalizedBirth, Computed, SajuChart } from "../types";
import { groupOfGod, KEYS, review, tenGodOfStem } from "./context";
import type { JudgementInput } from "./context";
import { analyzeStrength } from "./strength";
import { analyzePattern } from "./pattern";
import { analyzeUsefulGod } from "./reconcile";
import type { MonthEvidence } from "./types";

/** Record the elapsed real time, not a fabricated ruling stem from a 30-day month. */
export function elapsedSinceJeol(normalized: Computed<NormalizedBirth>): Computed<number> {
  if (normalized.status !== "computed") return unavailable("DEPENDENCY_UNAVAILABLE", "출생 시각 정규화 불가");
  const instant = normalized.value.utcInstant;
  if (!instant) return unavailable("TIME_UNKNOWN", "출생시간이 없어 정확한 절입 후 경과 시간을 계산하지 않습니다.");
  const epoch = Date.parse(instant);
  const terms = jeolBetween(epoch - 40 * 86_400_000, epoch + 1);
  const previous = terms.at(-1);
  if (!previous) return unavailable("DEPENDENCY_UNAVAILABLE", "이전 절입을 확정하지 못했습니다.");
  return computed((epoch - Date.parse(previous.instantUtc)) / 86_400_000, [`${previous.name} 절입 ${previous.instantUtc}부터 실제 경과 일수 (24시간=1일)`]);
}

/** Thin composition entry; uses existing pillars, hidden stems, and relations without recalculating them. */
export function calculateJudgements(
  pillars: SajuChart["pillars"], hiddenStems: SajuChart["hiddenStems"],
  relations: SajuChart["relations"], normalized: SajuChart["normalized"], policy: SajuPolicy,
): Pick<SajuChart, "strength" | "pattern" | "usefulGod"> {
  const blocked = (detail: string): Pick<SajuChart, "strength" | "pattern" | "usefulGod"> => ({
    strength: unavailable("DEPENDENCY_UNAVAILABLE", detail), pattern: unavailable("DEPENDENCY_UNAVAILABLE", detail), usefulGod: unavailable("DEPENDENCY_UNAVAILABLE", detail),
  });
  const day = pillars.day;
  if (day.status !== "computed" || relations.status !== "computed") return blocked("일주 또는 원국 관계를 확정하지 못하여 심화 분석을 하지 않습니다.");
  const entries: JudgementInput["pillars"] = [];
  for (const key of KEYS) {
    const p = pillars[key], h = hiddenStems[key];
    if (p.status === "computed" && h.status === "computed") entries.push({ key, pillar: p.value, hidden: h.value });
    else if (!(key === "hour" && p.status === "unavailable" && p.reason === "TIME_UNKNOWN")) return blocked("필수 기둥 또는 지장간을 계산하지 못하여 심화 분석을 하지 않습니다.");
  }
  const monthEntry = entries.find((p) => p.key === "month");
  const main = monthEntry?.hidden.find((h) => h.role === "정기");
  if (!monthEntry || !main) return blocked("월지 본기를 확정하지 못했습니다.");
  let end = 0;
  const schedule: MonthEvidence["schedule"] = [];
  for (const h of monthEntry.hidden) {
    if (h.days === null || h.days <= 0) return blocked("월률분야 배분 일수가 확정되지 않았습니다.");
    schedule.push({ stem: h.stem, role: h.role, fromDay: end, toDay: end + h.days });
    end += h.days;
  }
  const month: MonthEvidence = { branch: monthEntry.pillar.branch, mainStem: main.stem,
    mainGroup: groupOfGod(tenGodOfStem(day.value.stem, main.stem)), elapsedDays: elapsedSinceJeol(normalized),
    siryeong: review("국내 통용 월률분야의 30일 배분표를 실제 절입 간격에 적용하는 경계 규칙이 검증되지 않았습니다. 본기나 임의의 일수 비례로 사령을 확정하지 않습니다."), schedule };
  const inp: JudgementInput = { pillars: entries, dayStem: day.value.stem, month, relations: relations.value,
    includesHour: entries.some((p) => p.key === "hour"), policyVersion: `${policy.policyVersion} / ${policy.judgement.version}` };
  const strength = analyzeStrength(inp);
  const pattern = analyzePattern(inp);
  const usefulGod = analyzeUsefulGod(inp, strength.result, pattern.result);
  return { strength: computed(strength, [strength.theory]), pattern: computed(pattern, [pattern.theory]), usefulGod: computed(usefulGod, [usefulGod.theory]) };
}
