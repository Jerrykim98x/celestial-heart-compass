import type { AspectType, AstroElement, AstroModality, PlanetId, ZodiacSignId } from "./types";

export interface ZodiacSignMeta {
  id: ZodiacSignId;
  ko: string;
  glyph: string;
  element: AstroElement;
  modality: AstroModality;
  rulerKo: string;
  keyword: string;
}

export const ZODIAC_SIGNS: readonly ZodiacSignMeta[] = [
  { id: "aries", ko: "양자리", glyph: "♈", element: "fire", modality: "cardinal", rulerKo: "화성", keyword: "개척·직관적 추진·주체성" },
  { id: "taurus", ko: "황소자리", glyph: "♉", element: "earth", modality: "fixed", rulerKo: "금성", keyword: "안정·감각적 풍요·지속력" },
  { id: "gemini", ko: "쌍둥이자리", glyph: "♊", element: "air", modality: "mutable", rulerKo: "수성", keyword: "소통·호기심·지적 유연성" },
  { id: "cancer", ko: "게자리", glyph: "♋", element: "water", modality: "cardinal", rulerKo: "달", keyword: "보호·정서적 유대·내면의 안식" },
  { id: "leo", ko: "사자자리", glyph: "♌", element: "fire", modality: "fixed", rulerKo: "태양", keyword: "창조성·자기표현·당당한 온기" },
  { id: "virgo", ko: "처녀자리", glyph: "♍", element: "earth", modality: "mutable", rulerKo: "수성", keyword: "분석·정교함·헌신적 개선" },
  { id: "libra", ko: "천칭자리", glyph: "♎", element: "air", modality: "cardinal", rulerKo: "금성", keyword: "균형·관계의 미학·조율" },
  { id: "scorpio", ko: "전갈자리", glyph: "♏", element: "water", modality: "fixed", rulerKo: "명왕성", keyword: "통찰·깊은 몰입·변용의 힘" },
  { id: "sagittarius", ko: "사수자리", glyph: "♐", element: "fire", modality: "mutable", rulerKo: "목성", keyword: "탐구·이상·자유로운 확장" },
  { id: "capricorn", ko: "염소자리", glyph: "♑", element: "earth", modality: "cardinal", rulerKo: "토성", keyword: "책임·구조화·장기적 성취" },
  { id: "aquarius", ko: "물병자리", glyph: "♒", element: "air", modality: "fixed", rulerKo: "천왕성", keyword: "독창성·연대·미래지향적 시야" },
  { id: "pisces", ko: "물고기자리", glyph: "♓", element: "water", modality: "mutable", rulerKo: "해왕성", keyword: "공감·예술적 직관·포용" },
];

export interface PlanetMeta {
  id: PlanetId;
  ko: string;
  glyph: string;
  role: string;
  weight: number;
}

export const PLANETS: readonly PlanetMeta[] = [
  { id: "sun", ko: "태양", glyph: "☉", role: "핵심 자아와 삶의 방향성", weight: 3 },
  { id: "moon", ko: "달", glyph: "☽", role: "내면 감정과 무의식적 안정감", weight: 3 },
  { id: "mercury", ko: "수성", glyph: "☿", role: "사고 방식과 언어·소통 패턴", weight: 2 },
  { id: "venus", ko: "금성", glyph: "♀", role: "애정 표현과 가치·미적 취향", weight: 2 },
  { id: "mars", ko: "화성", glyph: "♂", role: "행동 에너지와 욕망·추진 방식", weight: 2 },
  { id: "jupiter", ko: "목성", glyph: "♃", role: "확장·행운과 신념의 방향", weight: 1 },
  { id: "saturn", ko: "토성", glyph: "♄", role: "과제·인내와 현실적 골격", weight: 1 },
  { id: "uranus", ko: "천왕성", glyph: "♅", role: "변혁·독립성과 개성의 돌파구", weight: 1 },
  { id: "neptune", ko: "해왕성", glyph: "♆", role: "영감·이상과 경계 없는 감수성", weight: 1 },
  { id: "pluto", ko: "명왕성", glyph: "♇", role: "근본적 재생과 집약된 의지", weight: 1 },
];

export const HOUSE_THEMES: Record<number, string> = {
  1: "자아·첫인상·삶을 여는 태도",
  2: "재물·소유 가치·타고난 자원",
  3: "소통·배움·일상적 교류와 이동",
  4: "가정·뿌리·정서적 안식처",
  5: "연애·창조성·기쁨과 자기표현",
  6: "일상 루틴·업무 역량·건강 관리",
  7: "파트너십·결혼·일대일 관계",
  8: "깊은 유대·공유 자원·내면 변화",
  9: "철학·학문·먼 시야와 정신적 확장",
  10: "사회적 성취·커리어·공적 평판",
  11: "우정·커뮤니티·미래 비전",
  12: "무의식·휴식·내면 성찰과 치유",
};

export const ELEMENT_KO: Record<AstroElement, string> = {
  fire: "불(Fire)",
  earth: "흙(Earth)",
  air: "바람(Air)",
  water: "물(Water)",
};

export const MODALITY_KO: Record<AstroModality, string> = {
  cardinal: "활동궁(Cardinal)",
  fixed: "고정궁(Fixed)",
  mutable: "변통궁(Mutable)",
};

export const ASPECT_DEFS: readonly {
  type: AspectType;
  ko: string;
  symbol: string;
  angle: number;
  orb: number;
  harmony: "harmonious" | "dynamic" | "neutral";
  summary: string;
}[] = [
  { type: "conjunction", ko: "합(Conjunction)", symbol: "☌", angle: 0, orb: 8, harmony: "neutral", summary: "두 에너지가 한 지점에 응집되어 강렬한 시너지와 집중력을 만듭니다." },
  { type: "sextile", ko: "육분(Sextile)", symbol: "⚹", angle: 60, orb: 5, harmony: "harmonious", summary: "자연스러운 협력과 기회의 통로가 열려 유연하게 조화를 이룹니다." },
  { type: "square", ko: "사분(Square)", symbol: "□", angle: 90, orb: 7, harmony: "dynamic", summary: "서로 다른 방향의 긴장이 발생하지만 성장을 이끄는 강한 동력이 됩니다." },
  { type: "trine", ko: "삼분(Trine)", symbol: "△", angle: 120, orb: 7, harmony: "harmonious", summary: "같은 원소 간 막힘없는 흐름으로 재능과 안정감이 자연스럽게 발휘됩니다." },
  { type: "opposition", ko: "충(Opposition)", symbol: "☍", angle: 180, orb: 8, harmony: "dynamic", summary: "마주 보는 두 극점 사이에서 균형과 객관적 시야를 배우게 됩니다." },
];
