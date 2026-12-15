import { computed } from "../computed";
import { ROK, WOLGEOP, YANGIN } from "../tables/rok-in";
import type { Branch, Computed, FiveElement, PillarKey, Stem, TenGod } from "../types";
import { EL_KO, KEY_KO, SOURCE, envelope, rootsFor, stemEl, tenGodOfStem } from "./context";
import type { JudgementInput } from "./context";
import type { Judgement, PatternCandidate, PatternResult, PatternRisk } from "./types";

const BRANCH_EL: Record<Branch, FiveElement> = {
  寅: "wood", 卯: "wood", 辰: "earth",
  巳: "fire", 午: "fire", 未: "earth",
  申: "metal", 酉: "metal", 戌: "earth",
  亥: "water", 子: "water", 丑: "earth",
};

const NAME: Partial<Record<TenGod, string>> = {
  정관: "정관격",
  편관: "편관격",
  정재: "정재격",
  편재: "편재격",
  정인: "정인격",
  편인: "편인격",
  식신: "식신격",
  상관: "상관격",
};

/** 자평진전 논용신성패 기준 파격·구응 대조 규칙 */
export const BREAK_RULES: Partial<Record<TenGod, { breaks: TenGod[]; rescues: TenGod[]; note: string }>> = {
  정관: { breaks: ["상관"], rescues: ["정인", "편인"], note: "상관견관·인성 제상관 검토" },
  편관: { breaks: ["정관"], rescues: ["식신", "정인", "편인"], note: "관살혼잡·식신제살·살인상생 검토" },
  정재: { breaks: ["비견", "겁재"], rescues: ["정관", "편관", "식신", "상관"], note: "비겁 쟁재·관살 제겁·식상 통관 검토" },
  편재: { breaks: ["비견", "겁재"], rescues: ["정관", "편관", "식신", "상관"], note: "비겁 쟁재·관살 제겁·식상 통관 검토" },
  정인: { breaks: ["정재", "편재"], rescues: ["비견", "겁재"], note: "재성 괴인·비겁 제재 검토" },
  편인: { breaks: ["정재", "편재"], rescues: ["비견", "겁재"], note: "재성 괴인·비겁 제재 검토" },
  식신: { breaks: ["편인"], rescues: ["정재", "편재"], note: "효신탈식·재성 제효 검토" },
  상관: { breaks: ["정관"], rescues: ["정인", "편인", "정재", "편재"], note: "상관견관·상관패인·상관생재 검토" },
};

function countElementInPillars(inp: JudgementInput, target: FiveElement): number {
  let count = 0;
  for (const { pillar } of inp.pillars) {
    if (stemEl(pillar.stem) === target) count += 1;
    if (BRANCH_EL[pillar.branch] === target) count += 1;
  }
  return count;
}

/** 자평진전 택기중자(擇其重者): 지장간 역할(정기>중기>여기) + 원국 오행 세력/통근 + 합거 감점 */
function scoreExposedCandidate(inp: JudgementInput, candidate: PatternCandidate): { score: number; note: string } {
  const roleBase =
    candidate.source === "본기 투출" ? 100
      : candidate.source === "중기 투출" ? 60
        : candidate.source === "여기 투출" ? 30
          : 10;

  const el = stemEl(candidate.stem);
  const elCount = countElementInPillars(inp, el);
  const elRoots = rootsFor(inp, el);
  const mainRoots = elRoots.filter((r) => r.kind === "본기근").length;
  const residualRoots = elRoots.length - mainRoots;

  const monthDirectBonus = candidate.positions.includes("month") ? 10 : 0;
  const multiExposeBonus = Math.max(0, candidate.positions.length - 1) * 8;

  const allCombined =
    candidate.positions.length > 0 &&
    candidate.positions.every((pos: PillarKey) =>
      inp.relations.some((r) => r.type === "천간합" && r.members.includes(pos)),
    );
  const combinePenalty = allCombined ? -15 : 0;

  const score =
    roleBase +
    elCount * 10 +
    mainRoots * 12 +
    residualRoots * 4 +
    monthDirectBonus +
    multiExposeBonus +
    combinePenalty;

  const note = `${candidate.source}(${roleBase}) + ${EL_KO[el]} ${elCount}자·본기근 ${mainRoots}곳${allCombined ? " · 천간합 묶임(-15)" : ""} = ${score}점`;
  return { score, note };
}

function resolveRiskConclusion(
  breakersCount: number,
  rescuersCount: number,
): Computed<"파격" | "구응"> {
  if (breakersCount === 0) {
    return {
      status: "unavailable",
      reason: "REVIEW_REQUIRED",
      detail: "파격 유발 천간이 투출하지 않아 별도 파격·구응 대상이 아닙니다.",
    };
  }
  if (rescuersCount > 0) {
    return computed<"파격" | "구응">("구응", [
      `파격 요소(${breakersCount})에 대해 구응 천간(${rescuersCount})이 존재하여 구응 성립으로 판정`,
    ]);
  }
  return computed<"파격" | "구응">("파격", [
    `파격 요소(${breakersCount})가 존재하고 구응 천간이 없어 파격으로 판정`,
  ]);
}

export function analyzePattern(inp: JudgementInput): Judgement<PatternResult> {
  const month = inp.pillars.find((p) => p.key === "month");
  if (!month) throw new Error("Month pillar required");
  const main = month.hidden.find((h) => h.role === "정기");
  if (!main) throw new Error("Month main qi required");

  const visible = inp.pillars.filter((p) => p.key !== "day");
  const structuralCandidates: PatternCandidate[] = [];

  // 1. 건록격 · 양인격 · 월겁격 우선 판별
  const structural =
    ROK[inp.dayStem] === month.pillar.branch
      ? "건록격"
      : YANGIN[inp.dayStem] === month.pillar.branch
        ? "양인격"
        : WOLGEOP[inp.dayStem] === month.pillar.branch
          ? "월겁격"
          : null;

  if (structural) {
    structuralCandidates.push({
      name: structural,
      stem: main.stem,
      tenGod: tenGodOfStem(inp.dayStem, main.stem),
      source: structural === "건록격" ? "건록" : structural === "양인격" ? "양인" : "월겁",
      positions: [],
    });
  }

  // 2. 월령 지장간 투간 후보 추출 후 택기중자(세력·통근·합거) 순으로 정렬
  const exposedRaw: PatternCandidate[] = [];
  for (const h of month.hidden) {
    const positions = visible.filter((p) => p.pillar.stem === h.stem).map((p) => p.key);
    const god = tenGodOfStem(inp.dayStem, h.stem);
    const name = NAME[god];
    if (!positions.length || !name) continue;
    exposedRaw.push({
      name,
      stem: h.stem,
      tenGod: god,
      source: h.role === "정기" ? "본기 투출" : h.role === "중기" ? "중기 투출" : "여기 투출",
      positions,
    });
  }

  const scoredExposed = exposedRaw
    .map((candidate) => ({ candidate, ...scoreExposedCandidate(inp, candidate) }))
    .sort((a, b) => b.score - a.score);

  const candidates: PatternCandidate[] = [
    ...structuralCandidates,
    ...scoredExposed.map((s) => s.candidate),
  ];

  // 3. 투간이 없으면 월령 본기 취용
  if (!candidates.length) {
    const god = tenGodOfStem(inp.dayStem, main.stem);
    const name = NAME[god];
    if (name) {
      candidates.push({
        name,
        stem: main.stem,
        tenGod: god,
        source: "본기 미투출",
        positions: [],
      });
    }
  }

  // 대표 격국 확정: 건록/양인/월겁 우선 → 택기중자 1순위 투출 후보 → 본기 취용
  const chosenCandidate = candidates[0] ?? null;
  const rankNotes = scoredExposed.map((s) => `${s.candidate.name}(${s.candidate.stem}): ${s.note}`);

  // 파격·구응 검사는 확정된 대표 격국(chosenCandidate)에 대해서만 수행
  const risks: PatternRisk[] = [];
  if (chosenCandidate) {
    const rule = BREAK_RULES[chosenCandidate.tenGod];
    if (rule) {
      const entries = visible.map((p) => ({
        key: p.key,
        stem: p.pillar.stem,
        tenGod: tenGodOfStem(inp.dayStem, p.pillar.stem),
      }));
      const breakers = entries.filter((p) => rule.breaks.includes(p.tenGod));
      const rescuers = entries.filter((p) => rule.rescues.includes(p.tenGod));
      risks.push({
        candidate: chosenCandidate.name,
        problem: rule.note,
        breakers,
        rescuers,
        conclusion: resolveRiskConclusion(breakers.length, rescuers.length),
      });
    }
  }

  const monthRelations = inp.relations.filter((r) => r.members.includes("month"));
  const changes = monthRelations.some((r) => r.type === "삼합" || r.type === "방합");

  const hasBrokenPrimary =
    chosenCandidate !== null &&
    risks.some(
      (r) =>
        r.candidate === chosenCandidate.name &&
        r.conclusion.status === "computed" &&
        r.conclusion.value === "파격",
    );

  const status = !chosenCandidate
    ? ("판정 보류" as const)
    : hasBrokenPrimary
      ? ("파격" as const)
      : changes
        ? ("변격 검토" as const)
        : ("성립" as const);

  const primary: Computed<string> = chosenCandidate
    ? computed<string>(chosenCandidate.name, [
        `자평진전 택기중자 기준 '${chosenCandidate.name}' 확정 (${chosenCandidate.source}, ${chosenCandidate.stem}/${chosenCandidate.tenGod})`,
        ...rankNotes,
        `격국 상태: ${status}`,
      ])
    : {
        status: "unavailable",
        reason: "REVIEW_REQUIRED",
        detail: "월령 격국 후보를 도출할 수 없어 판정을 보류합니다.",
      };

  return envelope(
    inp,
    { status, primary, candidates, risks, monthRelations },
    "자평진전 · 월령 취격·택기중자(세력·통근·합거 비교)",
    [
      {
        label: "확정 격국",
        finding: chosenCandidate ? `${chosenCandidate.name} (${status})` : "판정 보류",
        detail: rankNotes.join(" / ") || (chosenCandidate ? `${chosenCandidate.source} · 기준 십성 ${chosenCandidate.tenGod}` : "격국 후보 없음"),
      },
      {
        label: "월령",
        finding: `${month.pillar.branch} · 본기 ${main.stem}`,
        detail: `월률분야 ${month.hidden.map((h) => `${h.stem} ${h.role} ${h.days}일`).join(" · ")}`,
      },
      {
        label: "사령",
        finding: inp.month.siryeong.status === "computed" ? inp.month.siryeong.value : "판정 보류",
        detail: "절기 경과일 기준 당령(사령) 정보를 함께 참조합니다.",
      },
      {
        label: "투간·격 후보",
        finding:
          candidates
            .map(
              (c, idx) =>
                `${idx + 1}순위 ${c.name}(${c.stem}, ${c.source}${c.positions.length ? `, ${c.positions.map((p) => KEY_KO[p]).join("·")}` : ""})`,
            )
            .join(" / ") || "확인된 후보 없음",
        detail: "복수 투출 시 역할·원국 세력·본기근·천간합 묶임을 비교해 1순위를 확정했습니다.",
      },
      {
        label: "성패·구응",
        finding:
          risks
            .map((r) => {
              const verdictText = r.conclusion.status === "computed" ? r.conclusion.value : "무충돌·성립";
              return `${r.candidate}: ${verdictText} (파격 ${r.breakers.map((p) => p.tenGod).join("·") || "없음"}, 구응 ${r.rescuers.map((p) => p.tenGod).join("·") || "없음"})`;
            })
            .join(" / ") || "개별 상신 검토 필요",
        detail: "확정된 대표 격국을 기준으로 파격·구응 여부를 판정했습니다.",
      },
      {
        label: "변격",
        finding: changes ? "월령의 삼합·방합 참여 — 변격 검토" : "변격 해당 없음",
        detail: "월령이 포함된 삼합·방합 여부를 확인했습니다.",
      },
    ],
    structural ? ["녹·겁·인 계열의 상신과 특수 구조를 별도 검토합니다."] : [],
    [SOURCE.pattern, SOURCE.principle],
  );
}
