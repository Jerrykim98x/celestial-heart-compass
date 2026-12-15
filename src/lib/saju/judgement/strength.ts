import { computed } from "../computed";
import type { Branch, Computed, PillarKey, Stem } from "../types";
import { EL_KO, KEY_KO, SOURCE, envelope, exposuresFor, groupsFor, rootsFor, stemEl } from "./context";
import type { JudgementInput } from "./context";
import type { Judgement, StrengthLevel, StrengthResult } from "./types";

const STEMS_ORDER: readonly Stem[] = ["갑", "을", "병", "정", "무", "기", "경", "신", "임", "계"];
const BRANCHES_ORDER: readonly Branch[] = ["인", "묘", "진", "사", "오", "미", "신", "유", "술", "해", "자", "축"];

/** 표 1: 일간(열, 갑~계) × 상대 천간(행, 갑~계) 점수(1~10) */
const STEM_MATRIX: Record<Stem, Record<Stem, number>> = {
  갑: { 갑: 8, 을: 6, 병: 3, 정: 4, 무: 3, 기: 2, 경: 1, 신: 2, 임: 6, 계: 7 },
  을: { 갑: 9, 을: 8, 병: 3, 정: 4, 무: 3, 기: 4, 경: 3, 신: 1, 임: 5, 계: 7 },
  병: { 갑: 9, 을: 8, 병: 7, 정: 6, 무: 4, 기: 3, 경: 2, 신: 1, 임: 3, 계: 1 },
  정: { 갑: 6, 을: 6, 병: 7, 정: 8, 무: 4, 기: 4, 경: 4, 신: 2, 임: 3, 계: 3 },
  무: { 갑: 2, 을: 3, 병: 7, 정: 6, 무: 9, 기: 8, 경: 4, 신: 5, 임: 3, 계: 4 },
  기: { 갑: 1, 을: 2, 병: 5, 정: 5, 무: 7, 기: 8, 경: 4, 신: 5, 임: 3, 계: 3 },
  경: { 갑: 3, 을: 6, 병: 2, 정: 4, 무: 6, 기: 5, 경: 9, 신: 8, 임: 4, 계: 5 },
  신: { 갑: 2, 을: 1, 병: 1, 정: 2, 무: 5, 기: 5, 경: 7, 신: 8, 임: 4, 계: 4 },
  임: { 갑: 4, 을: 4, 병: 4, 정: 4, 무: 3, 기: 2, 경: 7, 신: 6, 임: 9, 계: 8 },
  계: { 갑: 3, 을: 4, 병: 1, 정: 3, 무: 3, 기: 2, 경: 7, 신: 5, 임: 8, 계: 9 },
};

/** 표 2: 일간(열, 갑~계) × 지지(행, 인~축) 점수(1~10) */
const BRANCH_MATRIX: Record<Branch, Record<Stem, number>> = {
  인: { 갑: 10, 을: 9, 병: 8, 정: 7, 무: 3, 기: 2, 경: 3, 신: 3, 임: 4, 계: 3 },
  묘: { 갑: 9, 을: 10, 병: 6, 정: 7, 무: 3, 기: 2, 경: 3, 신: 2, 임: 3, 계: 4 },
  진: { 갑: 7, 을: 7, 병: 5, 정: 5, 무: 9, 기: 8, 경: 6, 신: 6, 임: 5, 계: 3 },
  사: { 갑: 4, 을: 4, 병: 9, 정: 10, 무: 6, 기: 7, 경: 1, 신: 1, 임: 4, 계: 3 },
  오: { 갑: 4, 을: 4, 병: 10, 정: 9, 무: 7, 기: 5, 경: 2, 신: 2, 임: 3, 계: 2 },
  미: { 갑: 5, 을: 6, 병: 5, 정: 6, 무: 8, 기: 10, 경: 5, 신: 7, 임: 2, 계: 1 },
  신: { 갑: 1, 을: 2, 병: 3, 정: 3, 무: 4, 기: 4, 경: 10, 신: 9, 임: 9, 계: 5 },
  유: { 갑: 2, 을: 1, 병: 3, 정: 3, 무: 4, 기: 4, 경: 9, 신: 10, 임: 6, 계: 6 },
  술: { 갑: 3, 을: 4, 병: 4, 정: 4, 무: 10, 기: 7, 경: 8, 신: 7, 임: 4, 계: 2 },
  해: { 갑: 7, 을: 8, 병: 2, 정: 3, 무: 3, 기: 3, 경: 3, 신: 5, 임: 9, 계: 10 },
  자: { 갑: 6, 을: 7, 병: 1, 정: 1, 무: 2, 기: 2, 경: 4, 신: 4, 임: 10, 계: 9 },
  축: { 갑: 4, 을: 5, 병: 3, 정: 2, 무: 7, 기: 9, 경: 6, 신: 8, 임: 6, 계: 5 },
};

const STEM_WEIGHTS: Record<Exclude<PillarKey, "day">, number> = {
  hour: 0.35,
  month: 0.4,
  year: 0.25,
};

const BRANCH_WEIGHTS: Record<PillarKey, number> = {
  hour: 0.2,
  day: 0.3,
  month: 0.4,
  year: 0.1,
};

const FULL_WEIGHT_SUM = 2.0;

function classifyFiveLevel(score: number): StrengthLevel {
  if (score >= 82) return "태강";
  if (score >= 52) return "신강";
  if (score >= 44) return "중화";
  if (score >= 22) return "신약";
  return "태약";
}

function scoreStrengthPoints(inp: JudgementInput): {
  score: number;
  rawWeightedSum: number;
  activeWeightSum: number;
  hasHour: boolean;
  reasons: string[];
} {
  const reasons: string[] = [];
  const pillarMap = new Map(inp.pillars.map((p) => [p.key, p.pillar]));
  const hasHour = pillarMap.has("hour");

  let rawWeightedSum = 0;
  let activeWeightSum = 0;

  for (const key of ["hour", "month", "year"] as const) {
    const pillar = pillarMap.get(key);
    if (!pillar) continue;
    const weight = STEM_WEIGHTS[key];
    const cell = STEM_MATRIX[pillar.stem][inp.dayStem];
    const part = cell * weight;
    rawWeightedSum += part;
    activeWeightSum += weight;
    reasons.push(`${KEY_KO[key]}간 ${pillar.stem}: ${cell} × ${weight.toFixed(2)} = ${part.toFixed(2)}`);
  }

  for (const key of ["hour", "day", "month", "year"] as const) {
    const pillar = pillarMap.get(key);
    if (!pillar) continue;
    const weight = BRANCH_WEIGHTS[key];
    const cell = BRANCH_MATRIX[pillar.branch][inp.dayStem];
    const part = cell * weight;
    rawWeightedSum += part;
    activeWeightSum += weight;
    reasons.push(`${KEY_KO[key]}지 ${pillar.branch}: ${cell} × ${weight.toFixed(2)} = ${part.toFixed(2)}`);
  }

  const normalizedSum =
    activeWeightSum > 0 && activeWeightSum < FULL_WEIGHT_SUM
      ? rawWeightedSum * (FULL_WEIGHT_SUM / activeWeightSum)
      : rawWeightedSum;

  const score = Math.round(normalizedSum * 5 * 100) / 100;

  if (!hasHour) {
    reasons.push(
      `출생시간 미상(가중치 합 ${activeWeightSum.toFixed(2)}/${FULL_WEIGHT_SUM.toFixed(2)}): 연·월·일 기준 비례 환산 후 ×5 적용`,
    );
  } else {
    reasons.push(`가중치 합 ${rawWeightedSum.toFixed(2)} × 5 = ${score}점`);
  }

  return { score, rawWeightedSum, activeWeightSum, hasHour, reasons };
}

export function analyzeStrength(inp: JudgementInput): Judgement<StrengthResult> {
  const dayElement = stemEl(inp.dayStem);
  const roots = rootsFor(inp, dayElement);
  const exposures = exposuresFor(inp);
  const groups = groupsFor(inp);
  const specialReview: string[] = [];
  const visible = groups.filter((g) => g.layer === "천간");

  if (!roots.length && !groups.some((g) => g.group === "비겁" || g.group === "인성")) {
    specialReview.push("일간의 통근·생조 기운이 확인되지 않습니다. 종격(從格) 성립 여부를 용신 단계에서 검토합니다.");
  }
  if (visible.length > 0 && visible.every((g) => g.group === "비겁" || g.group === "인성")) {
    specialReview.push("일간 외 투출 천간이 생조 계열 위주입니다. 전왕격(專旺格) 여부를 추가 확인합니다.");
  }
  if (inp.relations.some((r) => r.type === "천간합" && r.members.includes("day"))) {
    specialReview.push("일간이 천간합에 참여합니다. 합화·화기 가능성을 별도 검토합니다.");
  }

  const evalResult = scoreStrengthPoints(inp);
  const grade = classifyFiveLevel(evalResult.score);

  const verdict: Computed<StrengthLevel> = computed<StrengthLevel>(grade, [
    `일간(${inp.dayStem}) 기준 표 가중치 환산 점수 ${evalResult.score}점 → ${grade}`,
    ...evalResult.reasons,
  ]);

  const groupSummary = (names: string[]) =>
    groups
      .filter((g) => names.includes(g.group))
      .map((g) => `${KEY_KO[g.key]} ${g.stem}(${g.tenGod}, ${g.layer})`)
      .join(" · ") || "확인된 기운 없음";

  return envelope(
    inp,
    {
      verdict,
      month: inp.month,
      roots,
      exposures,
      groups,
      specialReview,
    },
    "일간·천간·지지 가중치 매트릭스(×5 환산) · 자평진전 구조 병기",
    [
      {
        label: "신강신약 판정",
        finding: `${grade} (${evalResult.score}점)`,
        detail: evalResult.reasons.join(" / "),
      },
      {
        label: "월령·득령",
        finding: `월지 ${inp.month.branch} 본기 ${inp.month.mainStem}(${EL_KO[stemEl(inp.month.mainStem)]}, ${inp.month.mainGroup})`,
        detail: `표 기준 월간·월지 가중치(각 0.40)를 반영했습니다.`,
      },
      {
        label: "통근",
        finding: roots.length
          ? roots.map((r) => `${KEY_KO[r.key]} ${r.branch}의 ${r.stem}(${r.role}, ${r.kind})`).join(" · ")
          : "동기 오행 통근 없음",
        detail: "지지 매트릭스 점수(시지 0.20·일지 0.30·월지 0.40·년지 0.10)와 함께 구조 통근 정보를 표시합니다.",
      },
      {
        label: "투간",
        finding:
          exposures
            .filter((e) => e.positions.length)
            .map((e) => `${KEY_KO[e.origin]}의 ${e.stem} → ${e.positions.map((k) => KEY_KO[k]).join("·")}`)
            .join(" / ") || "지장간의 외부 천간 투출 없음",
        detail: "천간 매트릭스 점수(시간 0.35·월간 0.40·년간 0.25)와 함께 투출 위치를 기록했습니다.",
      },
      {
        label: "생조",
        finding: groupSummary(["비겁", "인성"]),
        detail: "인성·비겁의 생조 및 동조 기운을 집계했습니다.",
      },
      {
        label: "설기",
        finding: groupSummary(["식상"]),
        detail: "일간이 생하는 식상 기운을 집계했습니다.",
      },
      {
        label: "제극·소모",
        finding: groupSummary(["재성", "관성"]),
        detail: "재성 소모 및 관성 극제 기운을 집계했습니다.",
      },
      {
        label: "합충형파해",
        finding:
          inp.relations.map((r) => `${r.type}(${r.members.map((k) => KEY_KO[k]).join("·")})`).join(" / ") ||
          "배합 없음",
        detail: "원국 내 합충형파해 관계를 반영했습니다.",
      },
    ],
    specialReview,
    [SOURCE.strength],
  );
}

export { STEMS_ORDER, BRANCHES_ORDER };
