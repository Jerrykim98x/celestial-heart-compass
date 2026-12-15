import { computed } from "../computed";
import type { Branch, Computed, PillarKey, Stem } from "../types";
import { EL_KO, KEY_KO, SOURCE, envelope, exposuresFor, groupsFor, rootsFor, stemEl } from "./context";
import type { JudgementInput } from "./context";
import type { Judgement, StrengthLevel, StrengthResult } from "./types";

const STEMS_ORDER: readonly Stem[] = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"];
const BRANCHES_ORDER: readonly Branch[] = ["寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥", "子", "丑"];

/** 표 1: 일간(열, 甲~癸) × 상대 천간(행, 甲~癸) 점수(1~10) */
const STEM_MATRIX: Record<Stem, Record<Stem, number>> = {
  甲: { 甲: 8, 乙: 6, 丙: 3, 丁: 4, 戊: 3, 己: 2, 庚: 1, 辛: 2, 壬: 6, 癸: 7 },
  乙: { 甲: 9, 乙: 8, 丙: 3, 丁: 4, 戊: 3, 己: 4, 庚: 3, 辛: 1, 壬: 5, 癸: 7 },
  丙: { 甲: 9, 乙: 8, 丙: 7, 丁: 6, 戊: 4, 己: 3, 庚: 2, 辛: 1, 壬: 3, 癸: 1 },
  丁: { 甲: 6, 乙: 6, 丙: 7, 丁: 8, 戊: 4, 己: 4, 庚: 4, 辛: 2, 壬: 3, 癸: 3 },
  戊: { 甲: 2, 乙: 3, 丙: 7, 丁: 6, 戊: 9, 己: 8, 庚: 4, 辛: 5, 壬: 3, 癸: 4 },
  己: { 甲: 1, 乙: 2, 丙: 5, 丁: 5, 戊: 7, 己: 8, 庚: 4, 辛: 5, 壬: 3, 癸: 3 },
  庚: { 甲: 3, 乙: 6, 丙: 2, 丁: 4, 戊: 6, 己: 5, 庚: 9, 辛: 8, 壬: 4, 癸: 5 },
  辛: { 甲: 2, 乙: 1, 丙: 1, 丁: 2, 戊: 5, 己: 5, 庚: 7, 辛: 8, 壬: 4, 癸: 4 },
  壬: { 甲: 4, 乙: 4, 丙: 4, 丁: 4, 戊: 3, 己: 2, 庚: 7, 辛: 6, 壬: 9, 癸: 8 },
  癸: { 甲: 3, 乙: 4, 丙: 1, 丁: 3, 戊: 3, 己: 2, 庚: 7, 辛: 5, 壬: 8, 癸: 9 },
};

/** 표 2: 일간(열, 甲~癸) × 지지(행, 寅~丑) 점수(1~10) */
const BRANCH_MATRIX: Record<Branch, Record<Stem, number>> = {
  寅: { 甲: 10, 乙: 9, 丙: 8, 丁: 7, 戊: 3, 己: 2, 庚: 3, 辛: 3, 壬: 4, 癸: 3 },
  卯: { 甲: 9, 乙: 10, 丙: 6, 丁: 7, 戊: 3, 己: 2, 庚: 3, 辛: 2, 壬: 3, 癸: 4 },
  辰: { 甲: 7, 乙: 7, 丙: 5, 丁: 5, 戊: 9, 己: 8, 庚: 6, 辛: 6, 壬: 5, 癸: 3 },
  巳: { 甲: 4, 乙: 4, 丙: 9, 丁: 10, 戊: 6, 己: 7, 庚: 1, 辛: 1, 壬: 4, 癸: 3 },
  午: { 甲: 4, 乙: 4, 丙: 10, 丁: 9, 戊: 7, 己: 5, 庚: 2, 辛: 2, 壬: 3, 癸: 2 },
  未: { 甲: 5, 乙: 6, 丙: 5, 丁: 6, 戊: 8, 己: 10, 庚: 5, 辛: 7, 壬: 2, 癸: 1 },
  申: { 甲: 1, 乙: 2, 丙: 3, 丁: 3, 戊: 4, 己: 4, 庚: 10, 辛: 9, 壬: 9, 癸: 5 },
  酉: { 甲: 2, 乙: 1, 丙: 3, 丁: 3, 戊: 4, 己: 4, 庚: 9, 辛: 10, 壬: 6, 癸: 6 },
  戌: { 甲: 3, 乙: 4, 丙: 4, 丁: 4, 戊: 10, 己: 7, 庚: 8, 辛: 7, 壬: 4, 癸: 2 },
  亥: { 甲: 7, 乙: 8, 丙: 2, 丁: 3, 戊: 3, 己: 3, 庚: 3, 辛: 5, 壬: 9, 癸: 10 },
  子: { 甲: 6, 乙: 7, 丙: 1, 丁: 1, 戊: 2, 己: 2, 庚: 4, 辛: 4, 壬: 10, 癸: 9 },
  丑: { 甲: 4, 乙: 5, 丙: 3, 丁: 2, 戊: 7, 己: 9, 庚: 6, 辛: 8, 壬: 6, 癸: 5 },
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
