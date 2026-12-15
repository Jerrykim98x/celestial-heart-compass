import type { EarthlyBranch, HeavenlyStem } from "../types";
import { computed, unavailable } from "../computed";
import type {
  Judgement,
  MonthEvidence,
  StrengthLevel,
  StrengthResult,
} from "./types";
import {
  envelope,
  exposuresFor,
  groupOfGod,
  groupsFor,
  review,
  rootsFor,
  SOURCE,
  tenGodOfStem,
  type JudgementInput,
} from "./context";
import { evaluateJeokcheonsuStrength } from "./jeokcheonsu-strength";

const BRANCH_MAIN_STEM: Record<EarthlyBranch, HeavenlyStem> = {
  자: "계",
  축: "기",
  인: "갑",
  묘: "을",
  진: "무",
  사: "병",
  오: "정",
  미: "기",
  신: "경",
  유: "신",
  술: "무",
  해: "임",
};

function buildMonthEvidence(
  input: JudgementInput,
  monthBranch: EarthlyBranch,
  dayStem: HeavenlyStem,
): MonthEvidence {
  const mainStem = BRANCH_MAIN_STEM[monthBranch];
  const mainGod = tenGodOfStem(dayStem, mainStem);
  return {
    branch: monthBranch,
    mainStem,
    mainGroup: groupOfGod(mainGod),
    siryeong: input.month?.siryeong ?? unavailable("REVIEW_REQUIRED", "월령 사령 정보 없음"),
    elapsedDays: input.month?.elapsedDays ?? unavailable("REVIEW_REQUIRED", "절기 경과일 정보 없음"),
    schedule: input.month?.schedule ?? [],
  };
}

export function analyzeStrength(input: JudgementInput): Judgement<StrengthResult> {
  const { year, month, day, hour } = input.pillars;

  if (year.status !== "computed" || month.status !== "computed" || day.status !== "computed") {
    const emptyMonth: MonthEvidence = {
      branch: "자",
      mainStem: "계",
      mainGroup: "비겁",
      siryeong: unavailable("REVIEW_REQUIRED", "연·월·일주 미확정"),
      elapsedDays: unavailable("REVIEW_REQUIRED", "연·월·일주 미확정"),
      schedule: [],
    };

    return envelope(input, {
      result: {
        verdict: unavailable("REVIEW_REQUIRED", "연·월·일주가 확정되지 않아 신강신약을 판정할 수 없습니다."),
        month: emptyMonth,
        roots: [],
        exposures: [],
        groups: {
          stems: { 비겁: 0, 인성: 0, 식상: 0, 재성: 0, 관성: 0 },
          branches: { 비겁: 0, 인성: 0, 식상: 0, 재성: 0, 관성: 0 },
        },
        specialReview: [],
      },
      theory: "적천수(滴天髓) 억부·기세론",
      uncertainty: ["출생 연·월·일 기둥 데이터가 부족합니다."],
      factors: [],
      reviewNeeded: ["출생 연·월·일 입력값을 확인해 주세요."],
      sources: [SOURCE.jeokcheonsu],
    });
  }

  const yearPillar = year.value;
  const monthPillar = month.value;
  const dayPillar = day.value;
  const hourPillar = hour.status === "computed" ? hour.value : null;
  const dayStem = dayPillar.stem;

  const monthEvidence = buildMonthEvidence(input, monthPillar.branch, dayStem);
  const roots = rootsFor(input, dayStem);
  const exposures = exposuresFor(input);
  const groups = groupsFor(input, dayStem);

  const evalResult = evaluateJeokcheonsuStrength({
    year: yearPillar,
    month: monthPillar,
    day: dayPillar,
    hour: hourPillar,
  });

  const specialReview: string[] = [];
  const allyStemCount = groups.stems.비겁 + groups.stems.인성;
  const nonAllyStemCount = groups.stems.식상 + groups.stems.재성 + groups.stems.관성;

  if (roots.length === 0 && allyStemCount === 0 && evalResult.score <= 20) {
    specialReview.push("일간의 통근과 천간 생조가 전무한 극약 구조이므로 종격(從格) 성립 여부를 용신 단계에서 검토해야 합니다.");
  } else if (nonAllyStemCount === 0 && roots.length >= 3 && evalResult.score >= 80) {
    specialReview.push("비겁·인성 세력이 일변도로 집중된 극왕 구조이므로 전왕격(專旺格) 가능성을 용신 단계에서 함께 검토해야 합니다.");
  }

  const verdict =
    specialReview.length > 0
      ? review<StrengthLevel>(evalResult.verdictLevel, specialReview[0]!)
      : computed<StrengthLevel>(evalResult.verdictLevel);

  const uncertainty: string[] = [];
  if (!hourPillar) {
    uncertainty.push("출생시간 미상으로 시주(시천간·시지)를 제외한 삼주(6자) 기준으로 비례 환산하여 판정했습니다.");
  }

  return envelope(input, {
    result: {
      verdict,
      month: monthEvidence,
      roots,
      exposures,
      groups,
      specialReview,
    },
    theory: "적천수(滴天髓) 억부·기세론 (득령 35 · 득지 35 · 득세 20 · 동태 ±10)",
    uncertainty,
    factors: evalResult.factors,
    reviewNeeded: specialReview,
    sources: [SOURCE.jeokcheonsu, SOURCE.japyeong],
  });
}
