import { EL_KO, KEY_KO, SOURCE, envelope, exposuresFor, groupsFor, review, rootsFor, stemEl } from "./context";
import type { JudgementInput } from "./context";
import type { Judgement, StrengthLevel, StrengthResult } from "./types";

/** Source-grounded structural evidence; no invented fixed scores or forced five-level verdict. */
export function analyzeStrength(inp: JudgementInput): Judgement<StrengthResult> {
  const roots = rootsFor(inp, stemEl(inp.dayStem));
  const exposures = exposuresFor(inp);
  const groups = groupsFor(inp);
  const specialReview: string[] = [];
  const visible = groups.filter((g) => g.layer === "천간");
  if (!roots.length && !groups.some((g) => g.group === "비겁" || g.group === "인성")) {
    specialReview.push("일간의 동기근·생조 기운이 확인되지 않습니다. 종격 가능성 검토가 필요하며 종격을 확정한 것은 아닙니다.");
  }
  if (visible.length > 0 && visible.every((g) => g.group === "비겁" || g.group === "인성")) {
    specialReview.push("일간 외 천간이 모두 생조 계열입니다. 전왕 등 특수 구조를 별도 검토하며 개수만으로 확정하지 않습니다.");
  }
  if (inp.relations.some((r) => r.type === "천간합" && r.members.includes("day"))) {
    specialReview.push("일간이 천간합에 참여합니다. 합화·화기격 가능성은 별도 검토 사항입니다.");
  }
  const groupSummary = (names: string[]) => groups.filter((g) => names.includes(g.group)).map((g) => `${KEY_KO[g.key]} ${g.stem}(${g.tenGod}, ${g.layer})`).join(" · ") || "확인된 기운 없음";
  return envelope(inp, {
    verdict: review<StrengthLevel>("5단계 판정의 경계·사령 적용·생극 작용력에 대한 독립 명식 검증이 부족하여 종합 판정을 보류합니다."),
    month: inp.month, roots, exposures, groups, specialReview,
  }, "자평진전 중심 · 월령·통근·투간·생극제화·합충 종합", [
    { label: "월령·득령", finding: `월지 ${inp.month.branch} 본기 ${inp.month.mainStem}(${EL_KO[stemEl(inp.month.mainStem)]}, ${inp.month.mainGroup})`, detail: "본기의 생조·소모 관계만 확인합니다. 실제 사령과 본기를 동일시하지 않으며 득령 확정은 보류합니다." },
    { label: "통근", finding: roots.length ? roots.map((r) => `${KEY_KO[r.key]} ${r.branch}의 ${r.stem}(${r.role}, ${r.kind})`).join(" · ") : "동기 오행 통근 없음", detail: "본기근·잔기근과 위치를 보존합니다. 충을 만나도 근이 자동 소멸하거나 일정 비율로 약해진다고 계산하지 않습니다." },
    { label: "투간", finding: exposures.filter((e) => e.positions.length).map((e) => `${KEY_KO[e.origin]}의 ${e.stem} → ${e.positions.map((k) => KEY_KO[k]).join("·")}`).join(" / ") || "지장간의 외부 천간 투출 없음", detail: "동일한 천간의 정확한 투출 위치를 기록합니다. 일간 자체는 투간으로 세지 않습니다." },
    { label: "생조", finding: groupSummary(["비겁", "인성"]), detail: "인성은 생조, 비겁은 동기 지원의 구조적 근거입니다. 지장간의 존재를 실제 작용력과 동일시하지 않습니다." },
    { label: "설기", finding: groupSummary(["식상"]), detail: "일간이 생하는 식상의 존재를 기록하며 설기의 양은 미확정입니다." },
    { label: "제극·소모", finding: groupSummary(["재성", "관성"]), detail: "재성은 일간이 극하여 소모하는 기운, 관성은 일간을 극하는 기운으로 구분합니다." },
    { label: "합충형파해", finding: inp.relations.map((r) => `${r.type}(${r.members.map((k) => KEY_KO[k]).join("·")})`).join(" / ") || "배합 없음", detail: "모든 관계와 중첩을 보존합니다. 합화·합거·근 손상은 단순 배합만으로 단정하지 않습니다." },
  ], ["사령 배분의 경계 처리 및 5단계 판정의 검증 규칙 확정 필요", "득시불왕·실시불약 사례를 포함한 독립 명식 대조 필요", ...specialReview], [SOURCE.strength]);
}
