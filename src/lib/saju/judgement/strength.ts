import { computed, unavailable } from "../computed";
import {
  envelope,
  exposuresFor,
  groupsFor,
  rootsFor,
  SOURCE,
  stemEl,
  type JudgementInput,
} from "./context";
import { evaluateJeokcheonsuStrength } from "./jeokcheonsu-strength";
import type { Judgement, StrengthLevel, StrengthResult } from "./types";

export function analyzeStrength(input: JudgementInput): Judgement<StrengthResult> {
  const yearEntry = input.pillars.find((p) => p.key === "year");
  const monthEntry = input.pillars.find((p) => p.key === "month");
  const dayEntry = input.pillars.find((p) => p.key === "day");
  const hourEntry = input.includesHour ? input.pillars.find((p) => p.key === "hour") : undefined;

  if (!yearEntry || !monthEntry || !dayEntry) {
    return envelope<StrengthResult>(
      input,
      {
        verdict: unavailable("MISSING_INPUT", "연·월·일주가 확정되지 않아 신강신약을 판정할 수 없습니다."),
        month: input.month,
        roots: [],
        exposures: [],
        groups: [],
        specialReview: [],
      },
      "적천수(滴天髓) 억부·기세론",
      [],
      ["출생 연·월·일 입력값을 확인해 주세요."],
      [SOURCE.strength],
    );
  }

  const dmEl = stemEl(input.dayStem);
  const roots = rootsFor(input, dmEl);
  const exposures = exposuresFor(input);
  const groups = groupsFor(input);

  const evalResult = evaluateJeokcheonsuStrength({
    year: yearEntry.pillar,
    month: monthEntry.pillar,
    day: dayEntry.pillar,
    hour: hourEntry ? hourEntry.pillar : null,
  });

  const specialReview: string[] = [];
  const allyStemCount = groups.filter(
    (g) => g.layer === "천간" && (g.group === "비겁" || g.group === "인성"),
  ).length;
  const nonAllyStemCount = groups.filter(
    (g) => g.layer === "천간" && (g.group === "식상" || g.group === "재성" || g.group === "관성"),
  ).length;

  if (roots.length === 0 && allyStemCount === 0 && evalResult.score <= 20) {
    specialReview.push("일간의 통근과 천간 생조가 전무한 극약 구조이므로 종격(從格) 성립 여부를 용신 단계에서 검토해야 합니다.");
  } else if (nonAllyStemCount === 0 && roots.length >= 3 && evalResult.score >= 80) {
    specialReview.push("비겁·인성 세력이 일변도로 집중된 극왕 구조이므로 전왕격(專旺格) 가능성을 용신 단계에서 함께 검토해야 합니다.");
  }

  const verdict = computed<StrengthLevel>(evalResult.verdictLevel);

  return envelope<StrengthResult>(
    input,
    {
      verdict,
      month: input.month,
      roots,
      exposures,
      groups,
      specialReview,
    },
    "적천수(滴天髓) 억부·기세론 (득령 35 · 득지 35 · 득세 20 · 동태 ±10)",
    evalResult.factors,
    specialReview,
    [
      {
        title: "적천수(滴天髓) · 통변·체용·쇠왕론",
        url: "https://zh.wikisource.org/wiki/%E6%BB%B4%E5%A4%A9%E9%AB%93",
      },
      SOURCE.strength,
    ],
  );
}
