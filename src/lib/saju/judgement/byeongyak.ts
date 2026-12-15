import { computed } from "../computed";
import type { Branch, FiveElement } from "../types";
import { CYCLE, EL_KO, SOURCE, candidateFor, elementFromGroup, envelope, groupOfGod, stemEl } from "./context";
import type { JudgementInput } from "./context";
import { BREAK_RULES } from "./pattern";
import type { Judgement, PatternResult, TheoryResult, YongCandidate } from "./types";

const BRANCH_EL: Record<Branch, FiveElement> = {
  寅: "wood", 卯: "wood", 辰: "earth",
  巳: "fire", 午: "fire", 未: "earth",
  申: "metal", 酉: "metal", 戌: "earth",
  亥: "water", 子: "water", 丑: "earth",
};

function controlledBy(el: FiveElement): FiveElement {
  const idx = CYCLE.indexOf(el);
  return CYCLE[(idx + 3) % 5] ?? el;
}

function countElements(inp: JudgementInput): Record<FiveElement, number> {
  const counts: Record<FiveElement, number> = { wood: 0, fire: 0, earth: 0, metal: 0, water: 0 };
  for (const { pillar } of inp.pillars) {
    counts[stemEl(pillar.stem)] += 1;
    counts[BRANCH_EL[pillar.branch]] += 1;
  }
  return counts;
}

export function analyzeByeongyak(inp: JudgementInput, pattern: PatternResult): Judgement<TheoryResult> {
  const dayEl = stemEl(inp.dayStem);
  const counts = countElements(inp);
  const totalChars = inp.pillars.length * 2;
  const primaryPatternName = pattern.primary.status === "computed" ? pattern.primary.value : null;

  const candidateMap = new Map<FiveElement, YongCandidate>();
  const diseases: string[] = [];
  let highestUrgency: "높음" | "보통" | "낮음" | "없음" = "없음";

  const raiseUrgency = (next: "높음" | "보통" | "낮음") => {
    const rank = { 없음: 0, 낮음: 1, 보통: 2, 높음: 3 };
    if (rank[next] > rank[highestUrgency]) highestUrgency = next;
  };

  // 1. 격국 파격(病) 및 구응 약신(藥) 검사 (원국에 약신이 부재해도 도출)
  for (const risk of pattern.risks) {
    if (risk.breakers.length === 0) continue;
    const isBroken = risk.conclusion.status === "computed" && risk.conclusion.value === "파격";
    const isPrimary = primaryPatternName !== null && risk.candidate === primaryPatternName;
    const matchedCandidate = pattern.candidates.find((c) => c.name === risk.candidate);
    const rule = matchedCandidate ? BREAK_RULES[matchedCandidate.tenGod] : undefined;

    if (isBroken) {
      diseases.push(`${risk.candidate} 파격(${risk.problem})`);
      raiseUrgency(isPrimary ? "높음" : "보통");
    } else {
      diseases.push(`${risk.candidate} 구응 구조(${risk.problem})`);
      raiseUrgency("낮음");
    }

    const rescueGods = rule?.rescues ?? [];
    for (const rescueGod of rescueGods) {
      const remedyEl = elementFromGroup(dayEl, groupOfGod(rescueGod));
      if (!candidateMap.has(remedyEl)) {
        candidateMap.set(
          remedyEl,
          candidateFor(
            inp,
            remedyEl,
            `${risk.candidate}의 ${risk.problem}을 다스리는 약신(${EL_KO[remedyEl]}·${rescueGod})`,
            SOURCE.principle.title,
          ),
        );
      }
    }
  }

  // 2. 단일 오행 독점·편중(病) 검사
  const sortedEls = (Object.entries(counts) as [FiveElement, number][]).sort((a, b) => b[1] - a[1]);
  const topEntry = sortedEls[0];
  if (topEntry) {
    const [excessEl, excessCount] = topEntry;
    const ratio = totalChars > 0 ? excessCount / totalChars : 0;
    const remedyEl = controlledBy(excessEl);
    const remedyCount = counts[remedyEl];

    if (ratio >= 0.5) {
      diseases.push(`${EL_KO[excessEl]} 오행 독점(${excessCount}/${totalChars}자)`);
      raiseUrgency("높음");
      if (!candidateMap.has(remedyEl)) {
        candidateMap.set(
          remedyEl,
          candidateFor(
            inp,
            remedyEl,
            `독점 오행 ${EL_KO[excessEl]}(${excessCount}자)을 제어하는 약신 ${EL_KO[remedyEl]}`,
            SOURCE.principle.title,
          ),
        );
      }
    } else if (excessCount >= 3 && remedyCount === 0) {
      diseases.push(`${EL_KO[excessEl]} 편중(${excessCount}자) 및 제어 오행 ${EL_KO[remedyEl]} 부재`);
      raiseUrgency("보통");
      if (!candidateMap.has(remedyEl)) {
        candidateMap.set(
          remedyEl,
          candidateFor(
            inp,
            remedyEl,
            `편중된 ${EL_KO[excessEl]}(${excessCount}자)을 조절할 제어 약신 ${EL_KO[remedyEl]}`,
            SOURCE.principle.title,
          ),
        );
      }
    }
  }

  const candidates = [...candidateMap.values()];
  const neededValue = highestUrgency === "높음" || highestUrgency === "보통";
  const problem =
    diseases.length > 0
      ? diseases.join(" / ")
      : "심각한 격국 파격이나 단일 오행 독점이 확인되지 않습니다.";

  const basis = [problem];

  return envelope(
    inp,
    {
      theory: "병약",
      needed: computed(neededValue, basis),
      urgency: computed(highestUrgency, basis),
      problem,
      candidates,
    },
    "격국 파격 구응 및 단일 오행 편중·독점 제어 분석",
    [
      {
        label: "병약 판정",
        finding: `${neededValue ? "필요" : "참고·없음"} (긴급성: ${highestUrgency})`,
        detail: problem,
      },
      {
        label: "약신 후보",
        finding: candidates.map((c) => `${EL_KO[c.element]}(${c.problem})`).join(" / ") || "별도 약신 불필요",
        detail: "원국에 구응 오행이 없더라도 병을 다스리는 오행을 약신 후보로 산출합니다.",
      },
    ],
    [],
    [SOURCE.principle],
  );
}
