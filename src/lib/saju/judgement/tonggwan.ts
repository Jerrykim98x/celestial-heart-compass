import { computed } from "../computed";
import type { Branch, FiveElement } from "../types";
import { EL_KO, SOURCE, candidateFor, envelope, stemEl } from "./context";
import type { JudgementInput } from "./context";
import type { Judgement, TheoryResult } from "./types";

const BRANCH_EL: Record<Branch, FiveElement> = {
  寅: "wood", 卯: "wood", 辰: "earth",
  巳: "fire", 午: "fire", 未: "earth",
  申: "metal", 酉: "metal", 戌: "earth",
  亥: "water", 子: "water", 丑: "earth",
};

/** 상극 대립 및 중재(통관) 오행 테이블 */
export const BRIDGES: readonly { attacker: FiveElement; target: FiveElement; bridge: FiveElement }[] = [
  { attacker: "wood", target: "earth", bridge: "fire" },
  { attacker: "earth", target: "water", bridge: "metal" },
  { attacker: "water", target: "fire", bridge: "wood" },
  { attacker: "fire", target: "metal", bridge: "earth" },
  { attacker: "metal", target: "wood", bridge: "water" },
];

function countElements(inp: JudgementInput): Record<FiveElement, number> {
  const counts: Record<FiveElement, number> = { wood: 0, fire: 0, earth: 0, metal: 0, water: 0 };
  for (const { pillar } of inp.pillars) {
    counts[stemEl(pillar.stem)] += 1;
    counts[BRANCH_EL[pillar.branch]] += 1;
  }
  return counts;
}

export function analyzeTonggwan(inp: JudgementInput): Judgement<TheoryResult> {
  const counts = countElements(inp);

  const activeClashes = BRIDGES.map((rule) => ({
    rule,
    attackerCount: counts[rule.attacker],
    targetCount: counts[rule.target],
    bridgeCount: counts[rule.bridge],
  }))
    .filter((c) => c.attackerCount >= 2 && c.targetCount >= 2)
    .sort((a, b) => (b.attackerCount + b.targetCount) - (a.attackerCount + a.targetCount));

  const unmediated = activeClashes.filter((c) => c.bridgeCount === 0);
  const weakMediated = activeClashes.filter((c) => c.bridgeCount === 1);
  const selfMediated = activeClashes.filter((c) => c.bridgeCount >= 2);

  let neededValue = false;
  let urgencyValue: "높음" | "보통" | "낮음" | "없음" = "없음";
  let problem = "양대 세력이 팽팽하게 격돌하면서 통관이 부재한 구조가 확인되지 않습니다.";

  const primaryClash = unmediated[0];
  const secondaryClash = weakMediated[0];

  if (primaryClash) {
    const severe = primaryClash.attackerCount >= 3 && primaryClash.targetCount >= 3;
    neededValue = true;
    urgencyValue = severe ? "높음" : "보통";
    problem = `${EL_KO[primaryClash.rule.attacker]}(${primaryClash.attackerCount}자)과 ${EL_KO[primaryClash.rule.target]}(${primaryClash.targetCount}자)이 대립하고 매개 오행 ${EL_KO[primaryClash.rule.bridge]}이 부재하여 통관이 필요합니다.`;
  } else if (secondaryClash) {
    neededValue = false;
    urgencyValue = "낮음";
    problem = `${EL_KO[secondaryClash.rule.attacker]}·${EL_KO[secondaryClash.rule.target]} 대립이 있으나 원국에 ${EL_KO[secondaryClash.rule.bridge]}(1자)이 일부 중재하고 있어 긴급성이 낮습니다.`;
  } else if (selfMediated.length > 0) {
    const first = selfMediated[0];
    if (first) {
      problem = `${EL_KO[first.rule.attacker]}(${first.attackerCount}자)과 ${EL_KO[first.rule.target]}(${first.targetCount}자)의 대립을 원국 내 ${EL_KO[first.rule.bridge]}(${first.bridgeCount}자)이 이미 자체 통관하고 있습니다.`;
    }
  }

  const candidates = unmediated.map(({ rule, attackerCount, targetCount }) =>
    candidateFor(
      inp,
      rule.bridge,
      `${EL_KO[rule.attacker]}(${attackerCount}자)과 ${EL_KO[rule.target]}(${targetCount}자) 격돌을 연결하는 ${EL_KO[rule.bridge]} 통관용신`,
      "자평진전 · 양대 세력 통관 기준",
    ),
  );

  const basis = [problem];

  return envelope(
    inp,
    {
      theory: "통관",
      needed: computed(neededValue, basis),
      urgency: computed(urgencyValue, basis),
      problem,
      candidates,
    },
    "양대 세력(각 2자 이상) 격돌 및 매개 오행 부재 검사",
    [
      {
        label: "통관 판정",
        finding: `${neededValue ? "필요" : "불필요"} (긴급성: ${urgencyValue})`,
        detail: problem,
      },
      {
        label: "세력 대립 분석",
        finding:
          activeClashes
            .map(
              (c) =>
                `${EL_KO[c.rule.attacker]}(${c.attackerCount}) vs ${EL_KO[c.rule.target]}(${c.targetCount}) → 매개 ${EL_KO[c.rule.bridge]}(${c.bridgeCount})`,
            )
            .join(" / ") || "강한 상극 대립 없음",
        detail: "원국에 매개 오행이 이미 2자 이상 존재하면 자체 통관으로 보아 중복 부여하지 않습니다.",
      },
    ],
    [],
    [SOURCE.principle],
  );
}
