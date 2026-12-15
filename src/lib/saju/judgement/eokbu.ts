import { computed } from "../computed";
import type { Branch, FiveElement, TenGod } from "../types";
import { EL_KO, SOURCE, candidateFor, elementFromGroup, envelope, groupOfGod, review, stemEl, tenGodOfStem } from "./context";
import type { JudgementInput } from "./context";
import type { Judgement, StrengthResult, TenGodGroup, TheoryResult } from "./types";

const BRANCH_MAIN_STEM: Record<Branch, { element: FiveElement; groupFrom: (day: FiveElement) => TenGodGroup }> = (() => {
  const order: FiveElement[] = ["wood", "fire", "earth", "metal", "water"];
  const groups: TenGodGroup[] = ["비겁", "식상", "재성", "관성", "인성"];
  const mapEl: Record<Branch, FiveElement> = {
    寅: "wood", 卯: "wood", 辰: "earth",
    巳: "fire", 午: "fire", 未: "earth",
    申: "metal", 酉: "metal", 戌: "earth",
    亥: "water", 子: "water", 丑: "earth",
  };
  const out = {} as Record<Branch, { element: FiveElement; groupFrom: (day: FiveElement) => TenGodGroup }>;
  for (const [b, el] of Object.entries(mapEl) as [Branch, FiveElement][]) {
    out[b] = {
      element: el,
      groupFrom: (dayEl) => {
        const diff = (order.indexOf(el) - order.indexOf(dayEl) + 5) % 5;
        return groups[diff] ?? "비겁";
      },
    };
  }
  return out;
})();

function countTenGodGroups(inp: JudgementInput): Record<TenGodGroup, number> {
  const counts: Record<TenGodGroup, number> = { 비겁: 0, 식상: 0, 재성: 0, 관성: 0, 인성: 0 };
  const dayEl = stemEl(inp.dayStem);

  for (const { key, pillar } of inp.pillars) {
    if (key !== "day") {
      const god: TenGod = tenGodOfStem(inp.dayStem, pillar.stem);
      counts[groupOfGod(god)] += 1;
    }
    const branchGroup = BRANCH_MAIN_STEM[pillar.branch].groupFrom(dayEl);
    counts[branchGroup] += 1;
  }
  return counts;
}

export function analyzeEokbu(inp: JudgementInput, strength: StrengthResult): Judgement<TheoryResult> {
  const verdict = strength.verdict;
  if (verdict.status !== "computed") {
    const problem = "신강신약 최종 판정이 보류되어 억부 방향을 확정할 수 없습니다.";
    return envelope(
      inp,
      {
        theory: "억부",
        needed: review("신강신약 확정 필요"),
        urgency: review("억부 긴급성 미확정"),
        problem,
        candidates: [],
      },
      "일간 강약 및 세력 편중에 따른 억부 균형 분석",
      [{ label: "선행 판정", finding: "신강신약 판정 보류", detail: problem }],
      ["신강신약 확정 후 억부 재산출 필요"],
      [SOURCE.strength],
    );
  }

  const level = verdict.value;
  const dayEl = stemEl(inp.dayStem);
  const groupCounts = countTenGodGroups(inp);

  let directions: TenGodGroup[] = [];
  let neededValue = true;
  let urgencyValue: "높음" | "보통" | "낮음" | "없음" = "보통";
  let strategyNote = "";

  if (level === "신강" || level === "태강") {
    urgencyValue = level === "태강" ? "높음" : "보통";
    if (groupCounts.인성 >= groupCounts.비겁) {
      directions = ["재성", "식상", "관성"];
      strategyNote = `인성(${groupCounts.인성}) 우세 ${level}: 재성(재극인)으로 과다 인성을 제어하고 식상으로 설기, 관성으로 균형을 맞춥니다.`;
    } else {
      directions = ["관성", "식상", "재성"];
      strategyNote = `비겁(${groupCounts.비겁}) 우세 ${level}: 관성(제겁)으로 비겁을 제어하고 식상으로 기운을 유통합니다.`;
    }
  } else if (level === "신약" || level === "태약") {
    urgencyValue = level === "태약" ? "높음" : "보통";
    if (groupCounts.관성 >= groupCounts.재성 && groupCounts.관성 >= groupCounts.식상) {
      directions = ["인성", "비겁"];
      strategyNote = `관성(${groupCounts.관성}) 압박 ${level}: 인성(관인·살인상생)으로 관살을 화하고 비겁으로 일간을 돕습니다.`;
    } else if (groupCounts.재성 > groupCounts.식상) {
      directions = ["비겁", "인성"];
      strategyNote = `재성(${groupCounts.재성}) 과다 ${level}: 비겁(분재)으로 재성을 감당하고 인성으로 근기를 보강합니다.`;
    } else {
      directions = ["인성", "비겁"];
      strategyNote = `식상(${groupCounts.식상}) 설기 ${level}: 인성으로 과도한 설기를 제어하고 비겁으로 세력을 보탭니다.`;
    }
  } else {
    // 중화 구간: 억부 시급성은 낮지만, 원국 내 가장 부족한 조절 오행을 완만한 참고 후보로 제시
    neededValue = false;
    urgencyValue = "낮음";
    const sortable: TenGodGroup[] = ["관성", "재성", "식상", "인성", "비겁"];
    sortable.sort((a, b) => groupCounts[a] - groupCounts[b]);
    const lowest = sortable[0] ?? "식상";
    directions = [lowest];
    strategyNote = `중화 상태: 강약 편중이 크지 않아 억부 긴급성이 낮으며, 부족한 ${lowest}(${groupCounts[lowest]}자) 보완을 참고합니다.`;
  }

  const candidates = directions.map((g, idx) =>
    candidateFor(
      inp,
      elementFromGroup(dayEl, g),
      `억부 ${idx + 1}순위(${g}) — ${strategyNote}`,
      "자평진전 · 억부 세력 분기 기준",
    ),
  );

  const basis = [`신강신약 '${level}' 확정`, strategyNote];

  return envelope(
    inp,
    {
      theory: "억부",
      needed: computed(neededValue, basis),
      urgency: computed(urgencyValue, basis),
      problem: strategyNote,
      candidates,
    },
    "일간 강약 및 십성 세력 분기(인성/비겁·관살/재성/식상)에 따른 억부 균형",
    [
      {
        label: "선행 판정",
        finding: `${level} (긴급성: ${urgencyValue})`,
        detail: strategyNote,
      },
      {
        label: "십성 세력 분포",
        finding: `비겁 ${groupCounts.비겁} · 인성 ${groupCounts.인성} · 식상 ${groupCounts.식상} · 재성 ${groupCounts.재성} · 관성 ${groupCounts.관성}`,
        detail: "일간을 제외한 7자(시간 미상 시 5자)의 천간·지지 본기 기준 집계입니다.",
      },
      {
        label: "억부 우선순위 후보",
        finding: candidates
          .map((c, idx) => `${idx + 1}순위 ${EL_KO[c.element]}(${directions[idx] ?? ""})`)
          .join(" → "),
        detail: "1순위 후보가 억부 주용신 축으로 조율기에 전달됩니다.",
      },
    ],
    strength.specialReview,
    [SOURCE.strength],
  );
}
