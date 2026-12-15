import { computed } from "../computed";
import type { FiveElement } from "../types";
import { CYCLE, EL_KO, SOURCE, envelope, review } from "./context";
import type { JudgementInput } from "./context";
import type { Judgement, PatternResult, StrengthResult, UsefulGodMode, UsefulGodResult } from "./types";
import { analyzeJohu } from "./johu";
import { analyzeEokbu } from "./eokbu";
import { analyzeTonggwan } from "./tonggwan";
import { analyzeByeongyak } from "./byeongyak";

function cycleShift(el: FiveElement, delta: number): FiveElement {
  const idx = CYCLE.indexOf(el);
  return CYCLE[(idx + delta + 5) % 5] ?? el;
}

const generatedBy = (el: FiveElement) => cycleShift(el, 4);
const generates = (el: FiveElement) => cycleShift(el, 1);
const controlledBy = (el: FiveElement) => cycleShift(el, 3);

function isNeeded(j: Judgement<{ needed: { status: string; value?: boolean } }>): boolean {
  return j.result.needed.status === "computed" && j.result.needed.value === true;
}

function getUrgency(
  j: Judgement<{ urgency: { status: string; value?: "높음" | "보통" | "낮음" | "없음" } }>,
): "높음" | "보통" | "낮음" | "없음" {
  return j.result.urgency.status === "computed" && j.result.urgency.value ? j.result.urgency.value : "없음";
}

function uniqueElements(list: FiveElement[]): FiveElement[] {
  return [...new Set(list)];
}

export function reconcileTheories(
  inp: JudgementInput,
  theories: UsefulGodResult["theories"],
  reviews: string[] = [],
  strength?: StrengthResult,
): Judgement<UsefulGodResult> {
  const entries = Object.values(theories);
  const conflicts: UsefulGodResult["conflicts"] = [];

  // 태강·태약 극단 구간 + 특수격(종격·전왕격) 의심 시 안전 유보
  const strengthVerdict = strength?.verdict.status === "computed" ? strength.verdict.value : null;
  const isExtremeSpecial =
    (strengthVerdict === "태강" || strengthVerdict === "태약") &&
    (strength?.specialReview.length ?? 0) > 0;

  if (isExtremeSpecial) {
    const holdReason = `${strengthVerdict} 극단 구간에서 종격·전왕격 등 특수 구조 가능성이 감지되어 일반 억부 용신 확정을 유보합니다.`;
    return envelope(
      inp,
      {
        mode: "복합·판정 유보",
        yong: review<FiveElement>(holdReason),
        aux: review<FiveElement[]>(holdReason),
        hee: review<FiveElement[]>(holdReason),
        gi: review<FiveElement[]>(holdReason),
        gu: review<FiveElement[]>(holdReason),
        theories,
        conflicts,
      },
      "3-Step 용신 조율(조후 → 억부·체용 분담 → 병약·통관) · 극단 특수격 유보",
      [
        { label: "최종 판정", finding: "복합·판정 유보 (특수격 검토)", detail: holdReason },
        {
          label: "이론별 후보",
          finding: entries
            .map((t) => `${t.result.theory}: ${t.result.candidates.map((c) => EL_KO[c.element]).join("·") || "없음"}`)
            .join(" / "),
          detail: "각 독립 이론의 분석 결과를 보존합니다.",
        },
      ],
      [holdReason, ...reviews],
      [SOURCE.strength, SOURCE.pattern, SOURCE.johu],
    );
  }

  const johuNeed = isNeeded(theories.johu);
  const johuUrg = getUrgency(theories.johu);
  const johuEl = theories.johu.result.candidates[0]?.element ?? null;

  const eokbuNeed = isNeeded(theories.eokbu);
  const eokbuEls = uniqueElements(theories.eokbu.result.candidates.map((c) => c.element));
  const eokbuEl = eokbuEls[0] ?? null;

  const tongNeed = isNeeded(theories.tonggwan);
  const tongUrg = getUrgency(theories.tonggwan);
  const tongEl = theories.tonggwan.result.candidates[0]?.element ?? null;

  const byNeed = isNeeded(theories.byeongyak);
  const byUrg = getUrgency(theories.byeongyak);
  const byEl = theories.byeongyak.result.candidates[0]?.element ?? null;

  let yongEl: FiveElement | null = null;
  let auxEls: FiveElement[] = [];
  let mode: UsefulGodMode = "단일 용신";
  const decisionBasis: string[] = [];

  // [Step 1] 조후 긴급성 검사 + [Step 2] 억부 균형 및 체·용 분담
  if (johuNeed && johuUrg === "높음" && johuEl) {
    yongEl = johuEl;
    decisionBasis.push(`[Step 1] 혹한·혹서 및 원국 조후 결핍으로 조후용신(${EL_KO[johuEl]})을 제1용신으로 최우선 배정`);

    if (eokbuNeed && eokbuEl) {
      if (eokbuEl === johuEl) {
        mode = "단일 용신";
        decisionBasis.push(`[Step 2] 조후용신과 억부 1순위(${EL_KO[eokbuEl]})가 일치하여 용신 작용력이 극대화됨`);
      } else if (eokbuEls.includes(johuEl)) {
        mode = "단일 용신";
        decisionBasis.push(`[Step 2] 조후용신(${EL_KO[johuEl]})이 억부 조절 방향(${eokbuEls.map((e) => EL_KO[e]).join("·")})과 합치함`);
      } else {
        mode = "주용신·보조용신";
        auxEls.push(eokbuEl);
        decisionBasis.push(
          `[Step 2] 조후(${EL_KO[johuEl]})와 억부(${EL_KO[eokbuEl]}) 방향이 달라 체(體·개인 건강·멘탈)는 조후, 용(用·사회활동)은 억부로 역할 분담`,
        );
        conflicts.push({
          theories: ["조후", "억부"],
          elements: [johuEl, eokbuEl],
          explanation: `체(體·건강·멘탈 안정)는 조후 ${EL_KO[johuEl]}, 용(用·사회적 성취)은 억부 ${EL_KO[eokbuEl]}로 역할을 분담합니다.`,
        });
      }
    }
  } else if (johuNeed && johuUrg === "보통" && johuEl) {
    if (eokbuNeed && eokbuEl) {
      yongEl = eokbuEl;
      if (johuEl !== eokbuEl) {
        mode = "주용신·보조용신";
        auxEls.push(johuEl);
        decisionBasis.push(
          `[Step 1~2] 조후 긴급성이 '보통'이므로 억부(${EL_KO[eokbuEl]})를 주용신(용·用), 조후(${EL_KO[johuEl]})를 보조용신(체·體)으로 병행`,
        );
        conflicts.push({
          theories: ["억부", "조후"],
          elements: [eokbuEl, johuEl],
          explanation: `억부 ${EL_KO[eokbuEl]}를 주용신으로 삼되, 계절 조후 ${EL_KO[johuEl]}를 보조용신(체·體)으로 함께 활용합니다.`,
        });
      } else {
        mode = "단일 용신";
        decisionBasis.push(`[Step 1~2] 억부와 조후가 모두 ${EL_KO[eokbuEl]}로 일치하여 단일 용신으로 확정`);
      }
    } else {
      yongEl = johuEl;
      mode = "단일 용신";
      decisionBasis.push(`[Step 1~2] 강약 중화 상태에서 계절 조후 ${EL_KO[johuEl]}를 주용신으로 채택`);
    }
  } else {
    decisionBasis.push("[Step 1] 원국 조후가 충족되었거나 온화 계절이므로 조후 단계를 생략하고 억부로 이동");
    if (eokbuNeed && eokbuEl) {
      yongEl = eokbuEl;
      mode = "단일 용신";
      decisionBasis.push(`[Step 2] 신강·신약 세력 분석에 따른 억부 1순위 ${EL_KO[eokbuEl]}을 주용신으로 도출`);
    } else {
      const fallbackEl = byEl ?? tongEl ?? eokbuEl;
      if (fallbackEl) {
        yongEl = fallbackEl;
        mode = "단일 용신";
        decisionBasis.push(`[Step 2] 중화 구조이므로 원국 균형 보완 오행 ${EL_KO[fallbackEl]}을 주용신으로 채택`);
      }
    }
  }

  // [Step 3] 병약·통관 보정 (치명적 파격/독점 또는 극단 격돌 시 승격)
  const johuLockedPrimary = johuNeed && johuUrg === "높음";

  if (byNeed && byEl) {
    if (byUrg === "높음" && !johuLockedPrimary && yongEl && yongEl !== byEl) {
      auxEls.unshift(yongEl);
      yongEl = byEl;
      mode = "주용신·보조용신";
      decisionBasis.push(`[Step 3] 심각한 파격·오행 독점이 감지되어 병약용신(${EL_KO[byEl]})을 주용신으로 승격`);
    } else if (byEl === yongEl) {
      decisionBasis.push(`[Step 3] 병약 약신(${EL_KO[byEl]})이 주용신과 일치하여 구조적 타당성이 강화됨`);
    } else if (!auxEls.includes(byEl)) {
      auxEls.push(byEl);
      mode = "주용신·보조용신";
      decisionBasis.push(`[Step 3] 편중·파격 보정을 위해 병약용신(${EL_KO[byEl]})을 보조용신으로 채택`);
    }
  }

  if (tongNeed && tongEl) {
    if (tongUrg === "높음" && !johuLockedPrimary && yongEl && yongEl !== tongEl) {
      auxEls.unshift(yongEl);
      yongEl = tongEl;
      mode = "주용신·보조용신";
      decisionBasis.push(`[Step 3] 극단적 양대 세력 격돌이 감지되어 통관용신(${EL_KO[tongEl]})을 주용신으로 승격`);
    } else if (tongEl === yongEl) {
      decisionBasis.push(`[Step 3] 통관용신(${EL_KO[tongEl]})이 주용신과 일치함`);
    } else if (!auxEls.includes(tongEl)) {
      auxEls.push(tongEl);
      mode = "주용신·보조용신";
      decisionBasis.push(`[Step 3] 상극 대립 완화를 위해 통관용신(${EL_KO[tongEl]})을 보조용신으로 채택`);
    }
  }

  auxEls = uniqueElements(auxEls.filter((e) => e !== yongEl));
  if (auxEls.length === 0 && yongEl) mode = "단일 용신";

  if (!yongEl) {
    const holdReason = "4대 용신 관점에서 확정 가능한 후보를 도출하지 못해 판정을 유보합니다.";
    return envelope(
      inp,
      {
        mode: "복합·판정 유보",
        yong: review<FiveElement>(holdReason),
        aux: review<FiveElement[]>(holdReason),
        hee: review<FiveElement[]>(holdReason),
        gi: review<FiveElement[]>(holdReason),
        gu: review<FiveElement[]>(holdReason),
        theories,
        conflicts,
      },
      "3-Step 용신 조율(조후 → 억부 → 병약·통관)",
      [{ label: "최종 판정", finding: "복합·판정 유보", detail: holdReason }],
      [holdReason, ...reviews],
      [SOURCE.strength, SOURCE.pattern, SOURCE.johu],
    );
  }

  // 용·보조·희·기·구 5오행 최종 분류 (서로 겹치지 않게 일관 배정)
  const parentOfYong = generatedBy(yongEl);
  const controllerOfYong = controlledBy(yongEl);
  const heePool: FiveElement[] = [...auxEls];

  if (eokbuNeed && eokbuEls.includes(yongEl)) {
    // 억부와 주용신이 일치할 때: 억부 우호 오행 중 용신을 극하지 않는 오행을 희신으로 배정 (생용신 우선)
    const supportiveEokbu = eokbuEls.filter((e) => e !== yongEl && e !== controllerOfYong);
    supportiveEokbu.sort((a, b) => (a === parentOfYong ? -1 : b === parentOfYong ? 1 : 0));
    heePool.push(...supportiveEokbu);
  } else {
    heePool.push(parentOfYong);
  }

  const heeEls = uniqueElements(heePool.filter((e) => e !== yongEl));
  if (heeEls.length === 0) {
    const fallbackHee = parentOfYong !== yongEl ? parentOfYong : generates(yongEl);
    heeEls.push(fallbackHee);
  }

  const blockedGood = new Set<FiveElement>([yongEl, ...auxEls, ...heeEls]);
  const giEls: FiveElement[] = [];
  if (!blockedGood.has(controllerOfYong)) {
    giEls.push(controllerOfYong);
  } else {
    const fallbackGi = CYCLE.find((e) => !blockedGood.has(e));
    if (fallbackGi) giEls.push(fallbackGi);
  }

  const guEls: FiveElement[] = [];
  const mainGi = giEls[0];
  if (mainGi) {
    const parentOfGi = generatedBy(mainGi);
    if (!blockedGood.has(parentOfGi) && !giEls.includes(parentOfGi)) {
      guEls.push(parentOfGi);
    }
  }

  return envelope(
    inp,
    {
      mode,
      yong: computed(yongEl, decisionBasis),
      aux: computed(
        auxEls,
        auxEls.length
          ? [`보조용신: ${auxEls.map((e) => EL_KO[e]).join("·")}`]
          : ["단일 용신 체계로 별도 보조용신 없음"],
      ),
      hee: computed(heeEls, [`용신(${EL_KO[yongEl]})을 생조·보조하는 희신: ${heeEls.map((e) => EL_KO[e]).join("·")}`]),
      gi: computed(giEls, [`용신(${EL_KO[yongEl]})의 작용을 방해하는 기신: ${giEls.map((e) => EL_KO[e]).join("·") || "없음"}`]),
      gu: computed(guEls, [`기신을 생조하는 구신: ${guEls.map((e) => EL_KO[e]).join("·") || "없음"}`]),
      theories,
      conflicts,
    },
    "3-Step 용신 조율(조후 2중 게이트 → 억부·체용 분담 → 병약·통관 보정)",
    [
      {
        label: "최종 용신 판정",
        finding: `${mode} · 주용신 ${EL_KO[yongEl]}${auxEls.length ? ` / 보조 ${auxEls.map((e) => EL_KO[e]).join("·")}` : ""}`,
        detail: decisionBasis.join(" / "),
      },
      {
        label: "용·희·기·구 배정",
        finding: `용신 ${EL_KO[yongEl]} · 희신 ${heeEls.map((e) => EL_KO[e]).join("·")} · 기신 ${giEls.map((e) => EL_KO[e]).join("·") || "없음"} · 구신 ${guEls.map((e) => EL_KO[e]).join("·") || "없음"}`,
        detail: "주용신과의 상생·상극 및 억부 방향을 대조해 5오행 역할을 배정했습니다.",
      },
      {
        label: "4대 관점 요약",
        finding: entries
          .map(
            (t) =>
              `${t.result.theory}(${getUrgency(t)}): ${t.result.candidates.map((c) => EL_KO[c.element]).join("·") || "생략"}`,
          )
          .join(" / "),
        detail: "각 독립 이론의 긴급성과 후보 근거를 보존했습니다.",
      },
    ],
    reviews,
    [SOURCE.strength, SOURCE.pattern, SOURCE.johu],
  );
}

export function analyzeUsefulGod(inp: JudgementInput, strength: StrengthResult, pattern: PatternResult) {
  return reconcileTheories(
    inp,
    {
      johu: analyzeJohu(inp),
      eokbu: analyzeEokbu(inp, strength),
      tonggwan: analyzeTonggwan(inp),
      byeongyak: analyzeByeongyak(inp, pattern),
    },
    strength.specialReview,
    strength,
  );
}
