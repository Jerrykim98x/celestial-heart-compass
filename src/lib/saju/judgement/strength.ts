import { computed } from "../computed";
import type { Computed, FiveElement, PillarKey, TenGod } from "../types";
import { EL_KO, KEY_KO, SOURCE, envelope, exposuresFor, groupsFor, rootsFor, stemEl } from "./context";
import type { JudgementInput } from "./context";
import type { Judgement, StrengthLevel, StrengthResult } from "./types";

const SUPPORT_GODS: readonly TenGod[] = ["비견", "겁재", "정인", "편인"];

function isSupportTenGod(tenGod: TenGod): boolean {
  return SUPPORT_GODS.includes(tenGod);
}

function classifyFiveLevel(score: number): StrengthLevel {
  if (score >= 82) return "태강";
  if (score >= 56) return "신강";
  if (score >= 43) return "중화";
  if (score >= 22) return "신약";
  return "태약";
}

function scoreStrengthPoints(
  inp: JudgementInput,
  dayElement: FiveElement,
  roots: ReturnType<typeof rootsFor>,
  groups: ReturnType<typeof groupsFor>,
): {
  score: number;
  maxPossible: number;
  hasHour: boolean;
  reasons: string[];
} {
  const reasons: string[] = [];
  const hasHour = inp.pillars.some((p) => p.key === "hour");

  // 1. 득령 (월지 본기 35점 만점 — 실령이어도 월지 인성·지장간 뿌리가 있으면 일부 반영)
  let score = 0;
  let maxPossible = 100;
  const monthMainElement = stemEl(inp.month.mainStem);
  const monthHiddenSupport = inp.month.hidden.some((h) => isSupportTenGod(tenGodOfHidden(inp, h.stem)));

  if (monthMainElement === dayElement) {
    score += 35;
    reasons.push(`득령: 월지 ${inp.month.branch} 본기 ${inp.month.mainStem}(${EL_KO[monthMainElement]})가 일간과 같은 오행(+35점)`);
  } else if (inp.month.mainGroup === "인성") {
    score += 30;
    reasons.push(`득령(인성): 월지 ${inp.month.branch} 본기 ${inp.month.mainStem}이 일간을 생조(+30점)`);
  } else if (monthHiddenSupport) {
    score += 8;
    reasons.push(`월지 ${inp.month.branch} 본기는 비생조이나 지장간 생조 기운 반영(+8점)`);
  } else {
    reasons.push(`실령: 월지 ${inp.month.branch} 본기 ${inp.month.mainStem}(${inp.month.mainGroup}) 비생조(0점)`);
  }

  // 2. 득지 (일지 20 · 연지 12 · 시지 13 = 45점)
  const branchCap: Record<PillarKey, number> = {
    day: 20,
    year: 12,
    month: 0,
    hour: hasHour ? 13 : 0,
  };
  if (!hasHour) {
    maxPossible -= 13;
  }

  for (const key of ["day", "year", "hour"] as const) {
    if (key === "hour" && !hasHour) continue;
    const cap = branchCap[key];
    const pillarRoots = roots.filter((r) => r.key === key);
    if (!pillarRoots.length) continue;

    const hasMainRoot = pillarRoots.some((r) => r.kind === "본기근");
    const hasActiveRoot = pillarRoots.some((r) => r.action.status !== "computed" || r.action.value !== "소멸");
    if (!hasActiveRoot) {
      reasons.push(`${KEY_KO[key]}지 통근 소멸 반영(0점)`);
      continue;
    }

    const pts = hasMainRoot ? cap : Math.round(cap * 0.65 * 10) / 10;
    score += pts;
    reasons.push(`${KEY_KO[key]}지 통근(${hasMainRoot ? "본기근" : "잔기근"}): +${pts}점`);
  }

  // 3. 득세 (월간 8 · 시간 7 · 연간 5 = 20점)
  const stemCap: Record<PillarKey, number> = {
    month: 8,
    hour: hasHour ? 7 : 0,
    year: 5,
    day: 0,
  };
  if (!hasHour) {
    maxPossible -= 7;
  }

  const visibleSupports = groups.filter(
    (g) => g.layer === "천간" && g.key !== "day" && isSupportTenGod(g.tenGod),
  );
  for (const g of visibleSupports) {
    const cap = stemCap[g.key] ?? 0;
    if (!cap) continue;
    const factor = g.group === "비겁" ? 1 : 0.9;
    const pts = Math.round(cap * factor * 10) / 10;
    score += pts;
    reasons.push(`${KEY_KO[g.key]}간 ${g.stem}(${g.tenGod}) 생조: +${pts}점`);
  }

  const roundedScore = Math.round(score * 10) / 10;
  return { score: roundedScore, maxPossible, hasHour, reasons };
}

function tenGodOfHidden(inp: JudgementInput, stem: string): TenGod {
  const found = inp.groups?.find((g) => g.stem === stem);
  return found ? found.tenGod : "정인";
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

  const evalResult = scoreStrengthPoints(inp, dayElement, roots, groups);
  const minGrade = classifyFiveLevel(evalResult.score);
  const maxGrade = classifyFiveLevel(evalResult.maxPossible);

  const verdict: Computed<StrengthLevel> =
    !evalResult.hasHour && minGrade !== maxGrade
      ? {
          status: "unavailable",
          reason: "REVIEW_REQUIRED",
          detail: `시주 미상 상태에서 가능 점수 구간(${evalResult.score}~${evalResult.maxPossible}점)이 '${minGrade}'~'${maxGrade}'에 걸쳐 판정을 보류합니다.`,
        }
      : computed<StrengthLevel>(minGrade, [
          `신강신약 점수 ${evalResult.score}점(가능 최대 ${evalResult.maxPossible}점) → ${minGrade}`,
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
    "자평진전 중심 · 월령·통근·투간·생극제화·합충 종합",
    [
      {
        label: "신강신약 판정",
        finding: verdict.status === "computed" ? `${verdict.value} (${evalResult.score}점)` : "판정 보류",
        detail: evalResult.reasons.join(" / ") || "득령·득지·득세 근거 산출 완료",
      },
      {
        label: "월령·득령",
        finding: `월지 ${inp.month.branch} 본기 ${inp.month.mainStem}(${EL_KO[stemEl(inp.month.mainStem)]}, ${inp.month.mainGroup})`,
        detail: "월지 본기 및 사령 기준 득령 여부를 반영했습니다.",
      },
      {
        label: "통근",
        finding: roots.length
          ? roots.map((r) => `${KEY_KO[r.key]} ${r.branch}의 ${r.stem}(${r.role}, ${r.kind})`).join(" · ")
          : "동기 오행 통근 없음",
        detail: "본기근·잔기근과 위치를 보존하고 소멸 상태를 반영했습니다.",
      },
      {
        label: "투간",
        finding:
          exposures
            .filter((e) => e.positions.length)
            .map((e) => `${KEY_KO[e.origin]}의 ${e.stem} → ${e.positions.map((k) => KEY_KO[k]).join("·")}`)
            .join(" / ") || "지장간의 외부 천간 투출 없음",
        detail: "투출 위치와 관계를 기록했습니다.",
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
