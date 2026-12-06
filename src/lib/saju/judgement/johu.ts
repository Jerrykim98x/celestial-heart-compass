import type { Branch, Stem } from "../types";
import { SOURCE, candidateFor, envelope, review, stemEl } from "./context";
import type { JudgementInput } from "./context";
import type { Judgement, TheoryResult } from "./types";

/** Limited, transcribed source coverage; never extrapolate these clauses to other stems/months. */
export const JOHU_CLAUSES: { day: Stem; month: Branch; stems: Stem[]; quote: string; problem: string }[] = [
  { day: "甲", month: "寅", stems: ["丙", "癸"], quote: "正月甲木，初春尚有餘寒，得丙癸逢", problem: "초봄 갑목의 여한과 수화 상제 검토. 丙·癸의 위치·통근 및 과다 수기의 방해를 함께 봅니다." },
  { day: "甲", month: "卯", stems: ["庚"], quote: "二月甲木，庚金得所，名陽刃駕殺", problem: "중봄 갑목의 양인과 금의 제어 검토. 재성의 지원·인성의 방해 여부를 별도 확인합니다." },
];
export function analyzeJohu(inp: JudgementInput): Judgement<TheoryResult> {
  const clause = JOHU_CLAUSES.find((r) => r.day === inp.dayStem && r.month === inp.month.branch);
  const candidates = clause ? clause.stems.map((s) => candidateFor(inp, stemEl(s), clause.problem, SOURCE.johu.title, [s])) : [];
  const water = candidateFor(inp, "water", "수기 존재 확인", SOURCE.johu.title).presence;
  const fire = candidateFor(inp, "fire", "화기 존재 확인", SOURCE.johu.title).presence;
  const problem = clause?.problem ?? `${inp.dayStem}일간 ${inp.month.branch}월의 월별 조후 원문·조건표를 아직 검증하지 못했습니다.`;
  return envelope(inp, { theory: "조후", needed: review<boolean>("원문의 조건과 실제 수화·한난·조습 작용을 대조하기 전에는 조후 필요성을 확정하지 않습니다."), urgency: review("조후 긴급성의 검증 규칙 미확정"), problem, candidates }, "궁통보감 참고 · 일간·월령별 원문 조건 대조", [
    { label: "월별 출전", finding: clause?.quote ?? "검증된 월별 조항 없음", detail: problem },
    { label: "수화 존재", finding: `수: 천간 ${water.visible.length}곳·지장간 ${water.hidden.length}곳 / 화: 천간 ${fire.visible.length}곳·지장간 ${fire.hidden.length}곳`, detail: "이 수치는 존재 위치의 개수이며 한난·조습의 강도나 조후 점수가 아닙니다." },
    { label: "후보 작용", finding: candidates.map((c) => `${c.stems.join("·")}: ${c.presence.visible.length || c.presence.hidden.length ? "명식에 존재" : "명식에 없음"}`).join(" / ") || "후보를 만들지 않음", detail: "원문에 없는 월령을 겨울=화·여름=수 규칙으로 대체하지 않습니다." },
  ], ["한난·조습·수화의 유효 작용 및 과다 집중 대조 필요", ...(clause ? ["원문의 다른 변국 조건을 포함한 독립 명식 검증 필요"] : ["해당 일간·월령의 궁통보감 조항 및 검증 사례 확보 필요"])], [SOURCE.johu]);
}
