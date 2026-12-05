import { tenGodOf } from "../analysis/ten-god";
import { STEMS } from "../tables/stems";
import { ROK, WOLGEOP, YANGIN } from "../tables/rok-in";
import type { Stem, TenGod } from "../types";
import { RULES, inClash } from "./context";
import type { JudgementInput } from "./context";
import type { Factor, Judgement, PatternCandidate, PatternResult, PatternStatus, Uncertainty } from "./types";

const tg = (dm: Stem, s: Stem): TenGod => {
  const x = STEMS.find((v) => v.char === s)!;
  return tenGodOf(dm, x.element, x.yinYang);
};
const NAME: Partial<Record<TenGod, string>> = {
  정관: "정관격", 편관: "편관격", 정재: "정재격", 편재: "편재격", 정인: "정인격", 편인: "편인격", 식신: "식신격", 상관: "상관격",
};
/** 자평진전 성패·구응 기본 대조: [격, 파격 요소, 구응 요소]. */
export const BREAK_RULES: Record<string, { breaks: TenGod[]; rescues: TenGod[]; note: string }> = {
  정관격: { breaks: ["상관"], rescues: ["정인", "편인"], note: "상관견관 → 인성이 상관을 제어하면 구응" },
  편관격: { breaks: [], rescues: ["식신", "정인", "편인"], note: "칠살은 식신 제살 또는 인성 화살이 있어야 성격" },
  정재격: { breaks: ["비견", "겁재"], rescues: ["정관", "편관", "식신", "상관"], note: "비겁 쟁재 → 관살 제겁 또는 식상 통관이면 구응" },
  편재격: { breaks: ["비견", "겁재"], rescues: ["정관", "편관", "식신", "상관"], note: "비겁 쟁재 → 관살 제겁 또는 식상 통관이면 구응" },
  정인격: { breaks: ["정재", "편재"], rescues: ["비견", "겁재"], note: "재성 괴인 → 비겁이 재를 제어하면 구응" },
  편인격: { breaks: ["정재", "편재"], rescues: ["비견", "겁재"], note: "재성 괴인 → 비겁이 재를 제어하면 구응" },
  식신격: { breaks: ["편인"], rescues: ["정재", "편재"], note: "효신탈식 → 재성이 편인을 제어하면 구응" },
  상관격: { breaks: ["정관"], rescues: ["정인", "편인", "정재", "편재"], note: "상관견관 → 인성 또는 재성이면 구응" },
};
const SOURCE = { 정기: "본기 투출", 중기: "중기 투출", 여기: "여기 투출" } as const;

/** 격국 (자평진전 월령 취격, judgement-v1). Never forces one 격 when the basis is insufficient. */
export function analyzePattern(inp: JudgementInput): Judgement<PatternResult> {
  const dm = inp.dayStem;
  const month = inp.branches.find((b) => b.key === "month")!;
  const factors: Factor[] = [];
  const review: string[] = [];
  const heavens = inp.stems.map((s) => s.stem);
  const bon = month.hidden.find((h) => h.role === "정기")!;

  factors.push({ label: "월지", finding: `${month.branch}`, detail: `지장간 ${month.hidden.map((h) => `${h.stem}(${h.role} ${h.days}일)`).join(" · ")}` });
  factors.push({ label: "사령", finding: inp.siryeong ?? "미확정", detail: inp.siryeongNote });
  const touchul = month.hidden.filter((h) => heavens.includes(h.stem));
  factors.push({ label: "투간", finding: touchul.length ? touchul.map((h) => `${h.stem}(${h.role}) → ${tg(dm, h.stem)}`).join(", ") : "월지 지장간 투출 없음" });

  const candidates: PatternCandidate[] = [];
  let status: PatternStatus;
  let primary: PatternCandidate | null = null;

  if (ROK[dm] === month.branch) primary = { name: "건록격", stem: bon.stem, tenGod: tg(dm, bon.stem), source: "건록" };
  else if (YANGIN[dm] === month.branch) primary = { name: "양인격", stem: null, tenGod: "겁재", source: "양인" };
  else if (WOLGEOP[dm] === month.branch) primary = { name: "월겁격", stem: bon.stem, tenGod: "겁재", source: "월겁" };

  if (primary) {
    candidates.push(primary);
    status = "성립 가능성 높음";
    review.push("녹겁격은 월령 밖에서 재·관·식상으로 상신을 취하므로 상신 판단이 추가로 필요합니다.");
  } else {
    const usable = touchul.filter((h) => NAME[tg(dm, h.stem)]);
    for (const h of usable) candidates.push({ name: NAME[tg(dm, h.stem)]!, stem: h.stem, tenGod: tg(dm, h.stem), source: SOURCE[h.role] });
    const bonOut = usable.find((h) => h.role === "정기");
    if (bonOut) {
      primary = candidates.find((c) => c.stem === bonOut.stem)!;
      status = !inp.siryeong || inp.siryeong === bon.stem ? "성립" : "성립 가능성 높음";
      if (inp.siryeong && inp.siryeong !== bon.stem) review.push(`사령(${inp.siryeong})이 월지 본기(${bon.stem})와 다릅니다.`);
      if (!inp.siryeong) status = "성립 가능성 높음";
    } else if (usable.length === 1) {
      primary = candidates[0]!;
      status = inp.siryeong === usable[0]!.stem ? "성립 가능성 높음" : "후보";
    } else if (usable.length > 1) {
      const bySiryeong = candidates.find((c) => c.stem === inp.siryeong);
      primary = bySiryeong ?? null;
      status = "후보";
      review.push("월지의 여러 지장간이 투출해 격국 후보가 복수입니다.");
    } else if (NAME[tg(dm, bon.stem)]) {
      primary = { name: NAME[tg(dm, bon.stem)]!, stem: bon.stem, tenGod: tg(dm, bon.stem), source: "본기 미투출" };
      candidates.push(primary);
      status = "후보";
      review.push("월지 지장간이 투출하지 않아 본기로만 격을 세웠습니다.");
    } else {
      status = "판정 보류";
      review.push("월지 본기가 비겁이고 녹·인이 아니며, 다른 지장간도 투출하지 않았습니다.");
    }
  }

  // 성패·구응
  const others = inp.stems.map((s) => tg(dm, s.stem));
  const breakers: string[] = [];
  const rescuers: string[] = [];
  const rule = primary ? BREAK_RULES[primary.name] : undefined;
  if (rule && primary) {
    for (const g of rule.breaks) if (others.includes(g)) breakers.push(`${g} 투출`);
    if (primary.name === "편관격" && !rule.rescues.some((g) => others.includes(g))) breakers.push("칠살 제화(식신·인성) 없음");
    for (const g of rule.rescues) if (others.includes(g)) rescuers.push(`${g} 투출`);
    factors.push({ label: "성패", finding: breakers.length ? `파격 요소: ${breakers.join(", ")}` : "파격 요소 없음", detail: rule.note });
  }
  if (inClash(inp, "month")) breakers.push("월령 충");
  const hui = inp.relations.filter((r) => (r.type === "삼합" || r.type === "방합") && r.members.includes("month"));

  if (status !== "판정 보류") {
    if (hui.length) {
      status = "변격 검토";
      review.push(`월지가 ${hui.map((r) => r.type).join("·")}에 참여해 격이 바뀌었을 수 있습니다 (합화 미판정).`);
    } else if (breakers.length) {
      const realRescue = primary?.name === "편관격" ? false : rescuers.length > 0;
      if (realRescue && !breakers.includes("월령 충")) {
        factors.push({ label: "구응", finding: rescuers.join(", "), detail: "파격 요소를 제어하는 글자가 있어 구응으로 봅니다." });
        if (status === "성립") status = "성립 가능성 높음";
      } else status = "파격";
    }
  }
  factors.push({ label: "판정", finding: `${primary?.name ?? "격 미정"} · ${status}` });

  const uncertainty: Uncertainty = status === "성립" ? (inp.siryeong ? "낮음" : "보통") : status === "성립 가능성 높음" ? "보통" : "높음";
  return {
    result: { status, primary: primary?.name ?? null, candidates, breakers, rescuers },
    theory: "자평진전 월령 취격 (사령·투간 → 십성, 성패·구응 대조)",
    policyVersion: RULES.version,
    uncertainty,
    factors,
    reviewNeeded: review,
  };
}
