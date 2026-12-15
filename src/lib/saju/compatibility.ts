import type { BirthInfo, CompatibilityDimension } from "@/lib/domain/types";
import type { Branch, FiveElement, Pillar, PillarKey, SajuChart, Stem, TenGod } from "./types";

const CYCLE: readonly FiveElement[] = ["wood", "fire", "earth", "metal", "water"];

const EL_KO: Record<FiveElement, string> = {
  wood: "목(木)",
  fire: "화(火)",
  earth: "토(土)",
  metal: "금(金)",
  water: "수(水)",
};

const PILLAR_KO: Record<PillarKey, string> = {
  year: "연주",
  month: "월주",
  day: "일주",
  hour: "시주",
};

const STEM_EL: Record<Stem, FiveElement> = {
  甲: "wood", 乙: "wood",
  丙: "fire", 丁: "fire",
  戊: "earth", 己: "earth",
  庚: "metal", 辛: "metal",
  壬: "water", 癸: "water",
};

const STEM_YANG: Record<Stem, boolean> = {
  甲: true, 乙: false,
  丙: true, 丁: false,
  戊: true, 己: false,
  庚: true, 辛: false,
  壬: true, 癸: false,
};

const BRANCH_EL: Record<Branch, FiveElement> = {
  寅: "wood", 卯: "wood", 辰: "earth",
  巳: "fire", 午: "fire", 未: "earth",
  申: "metal", 酉: "metal", 戌: "earth",
  亥: "water", 子: "water", 丑: "earth",
};

const BRANCH_MAIN_STEM: Record<Branch, Stem> = {
  寅: "甲", 卯: "乙", 辰: "戊",
  巳: "丙", 午: "丁", 未: "己",
  申: "庚", 酉: "辛", 戌: "戊",
  亥: "壬", 子: "癸", 丑: "己",
};

const STEM_HAP: Record<string, string> = {
  甲己: "갑기합토(甲己合土)",
  乙庚: "을경합금(乙庚合金)",
  丙辛: "병신합수(丙辛合水)",
  丁壬: "정임합목(丁壬合木)",
  戊癸: "무계합화(戊癸合火)",
};

const STEM_CHUNG = new Set(["甲庚", "乙辛", "丙壬", "丁癸"]);

const BRANCH_YUKHAP: Record<string, string> = {
  子丑: "자축합토(子丑合土)",
  寅亥: "인해합목(寅亥合木)",
  卯戌: "묘술합화(卯戌合火)",
  辰酉: "진유합금(辰酉合金)",
  巳申: "사신합수(巳申合水)",
  午未: "오미합화토(午未合火土)",
};

const SAMHAP_GROUPS: readonly { branches: readonly [Branch, Branch, Branch]; label: string }[] = [
  { branches: ["申", "子", "辰"], label: "신자진 수국 삼합" },
  { branches: ["亥", "卯", "未"], label: "해묘미 목국 삼합" },
  { branches: ["寅", "午", "戌"], label: "인오술 화국 삼합" },
  { branches: ["巳", "酉", "丑"], label: "사유축 금국 삼합" },
];

const BANGHAP_GROUPS: readonly { branches: readonly [Branch, Branch, Branch]; label: string }[] = [
  { branches: ["寅", "卯", "辰"], label: "인묘진 동방 목합" },
  { branches: ["巳", "午", "未"], label: "사오미 남방 화합" },
  { branches: ["申", "酉", "戌"], label: "신유술 서방 금합" },
  { branches: ["亥", "子", "丑"], label: "해자축 북방 수합" },
];

const BRANCH_CHUNG = new Set(["子午", "丑未", "寅申", "卯酉", "辰戌", "巳亥"]);
const BRANCH_HYEONG = new Set(["寅巳", "巳申", "寅申", "丑戌", "戌未", "丑未", "子卯", "辰辰", "午午", "酉酉", "亥亥"]);
const BRANCH_PA = new Set(["子酉", "丑辰", "寅亥", "卯午", "巳申", "未戌"]);
const BRANCH_HAE = new Set(["子未", "丑午", "寅巳", "卯辰", "申亥", "酉戌"]);
const BRANCH_WONJIN = new Set(["子未", "丑午", "寅酉", "卯申", "辰亥", "巳戌"]);
const BRANCH_GWIMUN = new Set(["子酉", "丑午", "寅未", "卯申", "辰亥", "巳戌"]);

function pairKey(a: string, b: string): string {
  return [a, b].sort().join("");
}

function clamp(n: number, min = 15, max = 98): number {
  return Math.max(min, Math.min(max, Math.round(n)));
}

function generates(a: FiveElement, b: FiveElement): boolean {
  return (CYCLE.indexOf(a) + 1) % 5 === CYCLE.indexOf(b);
}

function controls(a: FiveElement, b: FiveElement): boolean {
  return (CYCLE.indexOf(a) + 2) % 5 === CYCLE.indexOf(b);
}

function tenGodOf(dayStem: Stem, targetStem: Stem): TenGod {
  const dayEl = STEM_EL[dayStem];
  const targetEl = STEM_EL[targetStem];
  const samePol = STEM_YANG[dayStem] === STEM_YANG[targetStem];
  const diff = (CYCLE.indexOf(targetEl) - CYCLE.indexOf(dayEl) + 5) % 5;
  if (diff === 0) return samePol ? "비견" : "겁재";
  if (diff === 1) return samePol ? "식신" : "상관";
  if (diff === 2) return samePol ? "편재" : "정재";
  if (diff === 3) return samePol ? "편관" : "정관";
  return samePol ? "편인" : "정인";
}

interface BranchInteraction {
  yukhap: string | null;
  samhap: string | null;
  banghap: string | null;
  chung: boolean;
  hyeong: boolean;
  pa: boolean;
  hae: boolean;
  wonjin: boolean;
  gwimun: boolean;
  positiveTags: string[];
  cautionTags: string[];
}

function inspectBranchPair(a: Branch, b: Branch): BranchInteraction {
  const k = pairKey(a, b);
  const yukhap = BRANCH_YUKHAP[k] ?? null;
  const samhap =
    a !== b ? (SAMHAP_GROUPS.find((g) => g.branches.includes(a) && g.branches.includes(b))?.label ?? null) : null;
  const banghap =
    a !== b ? (BANGHAP_GROUPS.find((g) => g.branches.includes(a) && g.branches.includes(b))?.label ?? null) : null;
  const chung = BRANCH_CHUNG.has(k);
  const hyeong = BRANCH_HYEONG.has(k);
  const pa = BRANCH_PA.has(k);
  const hae = BRANCH_HAE.has(k);
  const wonjin = BRANCH_WONJIN.has(k);
  const gwimun = BRANCH_GWIMUN.has(k);

  const positiveTags: string[] = [];
  const cautionTags: string[] = [];

  if (a === b) positiveTags.push(`동일 지지(${a}${b})`);
  if (yukhap) positiveTags.push(`육합(${yukhap})`);
  if (samhap) positiveTags.push(`반합(${samhap})`);
  if (banghap) positiveTags.push(`방합(${banghap})`);

  if (chung) cautionTags.push(`육충(${a}${b}충)`);
  if (hyeong) cautionTags.push(`형살(${a}${b}형)`);
  if (pa) cautionTags.push(`파살(${a}${b}파)`);
  if (hae) cautionTags.push(`해살(${a}${b}해)`);
  if (wonjin) cautionTags.push(`원진살(${a}${b}원진)`);
  if (gwimun) cautionTags.push(`귀문관살(${a}${b}귀문)`);

  return { yukhap, samhap, banghap, chung, hyeong, pa, hae, wonjin, gwimun, positiveTags, cautionTags };
}

export interface CompatibilityEvidenceItem {
  label: string;
  finding: string;
  detail: string;
}

export interface DirectionalUsefulGodFit {
  fromName: string;
  toName: string;
  score: number;
  yong: FiveElement | null;
  matchedGood: FiveElement[];
  matchedCaution: FiveElement[];
  note: string;
}

export interface SajuCompatibilityResult {
  score: number;
  grade: string;
  summary: string;
  dimensions: CompatibilityDimension[];
  directionalFit: [DirectionalUsefulGodFit, DirectionalUsefulGodFit];
  highlights: string[];
  cautions: string[];
  details: CompatibilityEvidenceItem[];
  includesHour: { a: boolean; b: boolean };
}

interface ExtractedChart {
  name: string;
  pillars: Partial<Record<PillarKey, Pillar>>;
  day: Pillar;
  month: Pillar;
  year: Pillar;
  hour: Pillar | null;
  counts: Record<FiveElement, number>;
  totalChars: number;
  includesHour: boolean;
  strengthLevel: string | null;
  patternName: string | null;
  usefulGod: {
    resolved: boolean;
    yong: FiveElement | null;
    aux: FiveElement[];
    hee: FiveElement[];
    gi: FiveElement[];
    gu: FiveElement[];
  };
}

function extractChart(info: BirthInfo, chart: SajuChart): ExtractedChart | null {
  if (chart.pillars.day.status !== "computed" || chart.pillars.month.status !== "computed" || chart.pillars.year.status !== "computed") {
    return null;
  }
  const day = chart.pillars.day.value;
  const month = chart.pillars.month.value;
  const year = chart.pillars.year.value;
  const hour = chart.pillars.hour.status === "computed" ? chart.pillars.hour.value : null;

  const pillars: Partial<Record<PillarKey, Pillar>> = { year, month, day };
  if (hour) pillars.hour = hour;

  const counts: Record<FiveElement, number> = { wood: 0, fire: 0, earth: 0, metal: 0, water: 0 };
  if (chart.elements.status === "computed") {
    for (const el of CYCLE) counts[el] = chart.elements.value.counts[el];
  } else {
    for (const p of Object.values(pillars)) {
      if (!p) continue;
      counts[STEM_EL[p.stem]] += 1;
      counts[BRANCH_EL[p.branch]] += 1;
    }
  }
  const totalChars = Object.values(counts).reduce((a, b) => a + b, 0);

  const strengthLevel =
    chart.strength.status === "computed" && chart.strength.value.result.verdict.status === "computed"
      ? chart.strength.value.result.verdict.value
      : null;

  const patternName =
    chart.pattern.status === "computed" && chart.pattern.value.result.primary.status === "computed"
      ? chart.pattern.value.result.primary.value
      : null;

  const ugRes = chart.usefulGod.status === "computed" ? chart.usefulGod.value.result : null;
  const yong = ugRes && ugRes.yong.status === "computed" ? ugRes.yong.value : null;
  const aux = ugRes && ugRes.aux.status === "computed" ? ugRes.aux.value : [];
  const hee = ugRes && ugRes.hee.status === "computed" ? ugRes.hee.value : [];
  const gi = ugRes && ugRes.gi.status === "computed" ? ugRes.gi.value : [];
  const gu = ugRes && ugRes.gu.status === "computed" ? ugRes.gu.value : [];

  return {
    name: info.name,
    pillars,
    day,
    month,
    year,
    hour,
    counts,
    totalChars,
    includesHour: Boolean(hour),
    strengthLevel,
    patternName,
    usefulGod: { resolved: Boolean(yong), yong, aux, hee, gi, gu },
  };
}

function evaluateUsefulGodDirection(receiver: ExtractedChart, provider: ExtractedChart): DirectionalUsefulGodFit {
  const scale = provider.totalChars > 0 ? 8 / provider.totalChars : 1;
  const norm = (el: FiveElement) => provider.counts[el] * scale;
  const pDayEl = STEM_EL[provider.day.stem];
  const pMonthEl = BRANCH_EL[provider.month.branch];

  if (!receiver.usefulGod.resolved || !receiver.usefulGod.yong) {
    // 특수격 판정 유보 시 결핍 오행(0~1자) 보완 기준으로 대체 산출
    let score = 60;
    const matchedGood: FiveElement[] = [];
    const matchedCaution: FiveElement[] = [];
    for (const el of CYCLE) {
      if (receiver.counts[el] <= 1 && norm(el) >= 2) {
        score += 9;
        matchedGood.push(el);
      } else if (receiver.counts[el] >= 3 && norm(el) >= 3) {
        score -= 7;
        matchedCaution.push(el);
      }
    }
    return {
      fromName: provider.name,
      toName: receiver.name,
      score: clamp(score, 30, 90),
      yong: null,
      matchedGood,
      matchedCaution,
      note: `${receiver.name}님의 용신이 특수격 검토로 유보되어 원국 결핍 오행 보완(${matchedGood.map((e) => EL_KO[e]).join("·") || "균형"}) 기준으로 평가했습니다.`,
    };
  }

  const { yong, aux, hee, gi, gu } = receiver.usefulGod;
  let score = 55;
  const matchedGood: FiveElement[] = [];
  const matchedCaution: FiveElement[] = [];

  const yongCount = norm(yong);
  if (yongCount >= 3) {
    score += 24;
    matchedGood.push(yong);
  } else if (yongCount >= 2) {
    score += 18;
    matchedGood.push(yong);
  } else if (yongCount >= 1) {
    score += 11;
    matchedGood.push(yong);
  } else {
    score -= 4;
  }

  const auxOnly = aux.filter((e) => e !== yong);
  const auxSum = auxOnly.reduce((acc, e) => acc + norm(e), 0);
  if (auxOnly.length > 0 && auxSum >= 1) {
    score += auxSum >= 2 ? 10 : 6;
    for (const e of auxOnly) if (norm(e) >= 1) matchedGood.push(e);
  }

  const heeOnly = hee.filter((e) => e !== yong && !auxOnly.includes(e));
  const heeSum = heeOnly.reduce((acc, e) => acc + norm(e), 0);
  if (heeSum >= 3) score += 12;
  else if (heeSum >= 2) score += 9;
  else if (heeSum >= 1) score += 5;
  for (const e of heeOnly) if (norm(e) >= 1) matchedGood.push(e);

  if (pDayEl === yong || pMonthEl === yong) {
    score += 5;
  } else if (hee.includes(pDayEl) || aux.includes(pDayEl)) {
    score += 3;
  }

  const giSum = gi.reduce((acc, e) => acc + norm(e), 0);
  if (giSum >= 4) score -= 16;
  else if (giSum >= 3) score -= 11;
  else if (giSum >= 2) score -= 5;
  for (const e of gi) if (norm(e) >= 2) matchedCaution.push(e);

  const guSum = gu.reduce((acc, e) => acc + norm(e), 0);
  if (guSum >= 3) score -= 9;
  else if (guSum >= 2) score -= 4;
  for (const e of gu) if (norm(e) >= 2) matchedCaution.push(e);

  const uniqueGood = [...new Set(matchedGood)];
  const uniqueCaution = [...new Set(matchedCaution)];
  const goodLabel = uniqueGood.length ? `${uniqueGood.map((e) => EL_KO[e]).join("·")} 보완` : `주용신 ${EL_KO[yong]} 부재`;
  const cautionLabel = uniqueCaution.length ? ` · 기·구신 ${uniqueCaution.map((e) => EL_KO[e]).join("·")} 자극` : "";

  return {
    fromName: provider.name,
    toName: receiver.name,
    score: clamp(score, 20, 98),
    yong,
    matchedGood: uniqueGood,
    matchedCaution: uniqueCaution,
    note: `${provider.name} → ${receiver.name}(주용신 ${EL_KO[yong]}): ${goodLabel}${cautionLabel}`,
  };
}

function classifyGrade(score: number): string {
  if (score >= 85) return "천생배필 · 상호 보완형";
  if (score >= 74) return "조화로운 동반자형";
  if (score >= 62) return "균형·조율 성숙형";
  if (score >= 50) return "자극과 배려 필요형";
  return "신중한 소통·거리 조율형";
}

export function calculateSajuCompatibility(
  subjectA: { info: BirthInfo; saju: SajuChart },
  subjectB: { info: BirthInfo; saju: SajuChart },
): SajuCompatibilityResult | null {
  const a = extractChart(subjectA.info, subjectA.saju);
  const b = extractChart(subjectB.info, subjectB.saju);
  if (!a || !b) return null;

  const highlights: string[] = [];
  const cautions: string[] = [];
  const details: CompatibilityEvidenceItem[] = [];

  // ------------------------------------------------------------------
  // 1. 용신·희신 상호 보완 (가중치 30%)
  // ------------------------------------------------------------------
  const fitBtoA = evaluateUsefulGodDirection(a, b);
  const fitAtoB = evaluateUsefulGodDirection(b, a);
  const ugAvg = (fitBtoA.score + fitAtoB.score) / 2;
  const ugDiff = Math.abs(fitBtoA.score - fitAtoB.score);
  const ugBalanceBonus = fitBtoA.score >= 72 && fitAtoB.score >= 72 ? 4 : ugDiff >= 22 ? -3 : 0;
  const dim1Score = clamp(ugAvg + ugBalanceBonus);

  if (fitBtoA.score >= 72 && fitAtoB.score >= 72) {
    highlights.push("쌍방 용신·희신 보완 — 서로에게 부족한 기운을 주고받는 호혜적 인연");
  } else if (ugDiff >= 22) {
    const giver = fitBtoA.score > fitAtoB.score ? b.name : a.name;
    cautions.push(`용신 보완 비대칭 — ${giver} 쪽이 상대에게 더 많은 에너지를 채워 주는 구조`);
  }

  const dim1Comment =
    dim1Score >= 76
      ? "서로의 용신·희신 오행을 원국에서 안정적으로 채워 주어 함께할수록 기반이 단단해집니다."
      : dim1Score >= 60
        ? "한쪽 또는 양쪽의 보조 기운을 보완하지만, 기신 자극 구간에서는 생활 리듬 조율이 필요합니다."
        : "원국 내 주용신 직접 보완이 약한 편이므로 각자의 강점 영역을 존중하는 태도가 중요합니다.";

  details.push({
    label: "1. 용신·희신 상호 보완 (30%)",
    finding: `${dim1Score}점 · ${b.name}→${a.name} ${fitBtoA.score}점 / ${a.name}→${b.name} ${fitAtoB.score}점`,
    detail: `${fitBtoA.note} / ${fitAtoB.note}`,
  });

  // ------------------------------------------------------------------
  // 2. 일주(일간·일지) 조화 (가중치 25%) — 천간합충 + 일지 합충형파해 + 원진·귀문
  // ------------------------------------------------------------------
  let dim2Raw = 60;
  const stemPair = pairKey(a.day.stem, b.day.stem);
  const stemHapName = STEM_HAP[stemPair] ?? null;
  const stemChung = STEM_CHUNG.has(stemPair);
  const aDayEl = STEM_EL[a.day.stem];
  const bDayEl = STEM_EL[b.day.stem];
  const stemGenerates = generates(aDayEl, bDayEl) || generates(bDayEl, aDayEl);
  const stemControls = controls(aDayEl, bDayEl) || controls(bDayEl, aDayEl);
  const stemSameEl = aDayEl === bDayEl;

  const dayStemNotes: string[] = [];
  if (stemHapName) {
    dim2Raw += 18;
    dayStemNotes.push(`일간 천간합(${stemHapName})`);
  } else if (stemGenerates) {
    const diffPol = STEM_YANG[a.day.stem] !== STEM_YANG[b.day.stem];
    dim2Raw += diffPol ? 12 : 9;
    dayStemNotes.push(`일간 오행 상생(${EL_KO[aDayEl]}↔${EL_KO[bDayEl]})`);
  } else if (stemSameEl) {
    dim2Raw += 6;
    dayStemNotes.push(`일간 비화(${EL_KO[aDayEl]} 동기)`);
  } else if (stemChung) {
    dim2Raw -= 12;
    dayStemNotes.push(`일간 천간충(${a.day.stem}${b.day.stem}충)`);
  } else if (stemControls) {
    dim2Raw -= 5;
    dayStemNotes.push(`일간 오행 상극(${EL_KO[aDayEl]}·${EL_KO[bDayEl]})`);
  }

  const dayBranch = inspectBranchPair(a.day.branch, b.day.branch);
  if (a.day.branch === b.day.branch) dim2Raw += 8;
  if (dayBranch.yukhap) dim2Raw += 16;
  if (dayBranch.samhap) dim2Raw += 12;
  if (dayBranch.banghap) dim2Raw += 8;
  if (dayBranch.chung) dim2Raw -= 16;
  if (dayBranch.hyeong) dim2Raw -= 9;
  if (dayBranch.pa) dim2Raw -= 6;
  if (dayBranch.hae) dim2Raw -= 6;
  if (dayBranch.wonjin) dim2Raw -= 7;
  if (dayBranch.gwimun) dim2Raw -= 6;

  // 천합지충 / 천극지합 복합 패턴 보정
  const hasDayBranchPositive = Boolean(dayBranch.yukhap || dayBranch.samhap || dayBranch.banghap);
  let comboNote = "";
  if (stemHapName && dayBranch.chung) {
    dim2Raw += 4;
    comboNote = "천합지충(天合地冲) — 정신적 끌림은 강렬하나 현실 생활에서 부딪히는 애증 구조";
    cautions.push(comboNote);
  } else if ((stemChung || stemControls) && hasDayBranchPositive) {
    dim2Raw += 6;
    comboNote = "천극지합(天剋地合) — 표현 방식은 달라도 현실 결속력과 속궁합이 강한 구조";
    highlights.push(comboNote);
  }

  if (stemHapName && hasDayBranchPositive) {
    highlights.push(`일주 천지덕합(${stemHapName} + ${dayBranch.positiveTags.join("·")}) — 정서와 일상이 함께 맞물림`);
  } else if (dayBranch.positiveTags.length > 0) {
    highlights.push(`배우자궁(일지) ${dayBranch.positiveTags.join(" · ")} 조화`);
  }

  if (dayBranch.wonjin || dayBranch.gwimun) {
    const salNames = [dayBranch.wonjin ? "원진살" : null, dayBranch.gwimun ? "귀문관살" : null].filter(Boolean).join("·");
    cautions.push(`일지 ${salNames}(${a.day.branch}${b.day.branch}) — 가까워질수록 예민함·서운함이 증폭되기 쉬움`);
  }
  if (dayBranch.chung && !stemHapName) {
    cautions.push(`일지 ${a.day.branch}${b.day.branch}충 — 생활 패턴·현실 기준 차이로 인한 마찰 주의`);
  }

  const dim2Score = clamp(dim2Raw);
  const dim2Comment =
    comboNote ||
    (dim2Score >= 76
      ? "일간과 배우자궁(일지)의 결속력이 뛰어나 함께 있을 때 정서적 친밀감과 안정감이 높습니다."
      : dim2Score >= 58
        ? "기본적인 호감과 교감이 형성되지만, 일지 자극 요소(충·형·원진·귀문)가 있다면 대화 규칙이 필요합니다."
        : "일주 간섭(충·형·원진·귀문 등)이 작동하므로 감정 기복이 올라올 때 한 템포 쉬어 가는 지혜가 필요합니다.");

  details.push({
    label: "2. 일주(일간·일지) 조화 (25%)",
    finding: `${dim2Score}점 · ${a.day.stem}${a.day.branch} × ${b.day.stem}${b.day.branch}`,
    detail: [
      ...dayStemNotes,
      dayBranch.positiveTags.length ? `일지 길신: ${dayBranch.positiveTags.join(", ")}` : null,
      dayBranch.cautionTags.length ? `일지 주의: ${dayBranch.cautionTags.join(", ")}` : null,
      comboNote || null,
    ]
      .filter(Boolean)
      .join(" / "),
  });

  // ------------------------------------------------------------------
  // 3. 오행·조후(한난) 균형 (가중치 20%)
  // ------------------------------------------------------------------
  let dim3Raw = 65;
  const bridgedEls: FiveElement[] = [];
  const mutualZeroEls: FiveElement[] = [];
  const doubleExcessEls: FiveElement[] = [];

  for (const el of CYCLE) {
    if ((a.counts[el] === 0 && b.counts[el] >= 1) || (b.counts[el] === 0 && a.counts[el] >= 1)) {
      dim3Raw += 7;
      bridgedEls.push(el);
    } else if (a.counts[el] === 0 && b.counts[el] === 0) {
      dim3Raw -= 4;
      mutualZeroEls.push(el);
    }
    if (a.counts[el] >= 3 && b.counts[el] >= 3) {
      dim3Raw -= 8;
      doubleExcessEls.push(el);
    }
  }

  const winterSet = new Set<Branch>(["亥", "子", "丑"]);
  const summerSet = new Set<Branch>(["巳", "午", "未"]);
  const johuNotes: string[] = [];

  if (winterSet.has(a.month.branch) && a.counts.fire <= 1 && b.counts.fire >= 2) {
    dim3Raw += 7;
    johuNotes.push(`${b.name}의 화(火) 온기가 ${a.name}(${a.month.branch}월)의 한기를 보완`);
  }
  if (winterSet.has(b.month.branch) && b.counts.fire <= 1 && a.counts.fire >= 2) {
    dim3Raw += 7;
    johuNotes.push(`${a.name}의 화(火) 온기가 ${b.name}(${b.month.branch}월)의 한기를 보완`);
  }
  if (summerSet.has(a.month.branch) && a.counts.water <= 1 && b.counts.water >= 2) {
    dim3Raw += 7;
    johuNotes.push(`${b.name}의 수(水) 윤기가 ${a.name}(${a.month.branch}월)의 조열을 완화`);
  }
  if (summerSet.has(b.month.branch) && b.counts.water <= 1 && a.counts.water >= 2) {
    dim3Raw += 7;
    johuNotes.push(`${a.name}의 수(水) 윤기가 ${b.name}(${b.month.branch}월)의 조열을 완화`);
  }
  if (a.counts.fire >= 3 && b.counts.fire >= 3) {
    dim3Raw -= 6;
    johuNotes.push("양측 모두 화(火) 기운이 강해 감정 열기 과열 주의");
  }
  if (a.counts.water >= 3 && b.counts.water >= 3) {
    dim3Raw -= 6;
    johuNotes.push("양측 모두 수(水) 기운이 강해 내면 침잠·우울감 주의");
  }

  if (bridgedEls.length >= 2) {
    highlights.push(`오행 결핍 상호 충족(${bridgedEls.map((e) => EL_KO[e]).join("·")}) — 각자 없는 기운을 메워 줌`);
  }
  if (doubleExcessEls.length > 0) {
    cautions.push(`중복 과다 오행(${doubleExcessEls.map((e) => EL_KO[e]).join("·")}) — 비슷한 고집과 편중이 겹침`);
  }

  const dim3Score = clamp(dim3Raw);
  const dim3Comment =
    dim3Score >= 76
      ? "두 사람의 오행 분포와 한난(온도·습도) 균형이 서로의 빈칸을 자연스럽게 채워 줍니다."
      : dim3Score >= 60
        ? "전반적인 에너지 순환은 무난하나, 함께 부족하거나 과한 오행을 취미·환경으로 보완하면 좋습니다."
        : "비슷한 오행 편중이 겹치거나 공통 결핍 오행이 있어 생활 환경의 환기가 필요합니다.";

  details.push({
    label: "3. 오행·조후(한난) 균형 (20%)",
    finding: `${dim3Score}점 · 보완 오행 ${bridgedEls.map((e) => EL_KO[e]).join("·") || "없음"}`,
    detail: [
      bridgedEls.length ? `결핍 보완: ${bridgedEls.map((e) => EL_KO[e]).join(", ")}` : null,
      mutualZeroEls.length ? `공통 부재: ${mutualZeroEls.map((e) => EL_KO[e]).join(", ")}` : null,
      doubleExcessEls.length ? `중복 과다: ${doubleExcessEls.map((e) => EL_KO[e]).join(", ")}` : null,
      ...johuNotes,
    ]
      .filter(Boolean)
      .join(" / ") || "오행 및 한난 편차가 크지 않은 안정적 분포입니다.",
  });

  // ------------------------------------------------------------------
  // 4. 십성 상호작용·역학 (가중치 15%)
  // ------------------------------------------------------------------
  let dim4Raw = 62;
  const bOnADay: TenGod = tenGodOf(a.day.stem, b.day.stem);
  const aOnBDay: TenGod = tenGodOf(b.day.stem, a.day.stem);
  const bMonthOnA: TenGod = tenGodOf(a.day.stem, BRANCH_MAIN_STEM[b.month.branch]);
  const aMonthOnB: TenGod = tenGodOf(b.day.stem, BRANCH_MAIN_STEM[a.month.branch]);
  const bDayBranchOnA: TenGod = tenGodOf(a.day.stem, BRANCH_MAIN_STEM[b.day.branch]);
  const aDayBranchOnB: TenGod = tenGodOf(b.day.stem, BRANCH_MAIN_STEM[a.day.branch]);

  const aReceives = [bOnADay, bMonthOnA, bDayBranchOnA];
  const bReceives = [aOnBDay, aMonthOnB, aDayBranchOnB];

  const hasGroup = (gods: TenGod[], list: TenGod[]) => gods.some((g) => list.includes(g));
  const siksang: TenGod[] = ["식신", "상관"];
  const jaeseong: TenGod[] = ["정재", "편재"];
  const gwanseong: TenGod[] = ["정관", "편관"];
  const inseong: TenGod[] = ["정인", "편인"];
  const bigeop: TenGod[] = ["비견", "겁재"];
  const gentleGods: TenGod[] = ["식신", "정재", "정관", "정인"];

  const tenGodNotes: string[] = [
    `${b.name}→${a.name} 작용: 일간 ${bOnADay} · 월지 ${bMonthOnA} · 일지 ${bDayBranchOnA}`,
    `${a.name}→${b.name} 작용: 일간 ${aOnBDay} · 월지 ${aMonthOnB} · 일지 ${aDayBranchOnB}`,
  ];

  // 식상생재 순환
  if ((hasGroup(siksang, aReceives) && hasGroup(jaeseong, bReceives)) || (hasGroup(jaeseong, aReceives) && hasGroup(siksang, bReceives))) {
    dim4Raw += 10;
    tenGodNotes.push("식상·재성 순환(표현과 현실 결실의 유기적 연결)");
  }
  // 관인상생 완충
  if ((hasGroup(gwanseong, aReceives) && hasGroup(inseong, bReceives)) || (hasGroup(inseong, aReceives) && hasGroup(gwanseong, bReceives))) {
    dim4Raw += 10;
    tenGodNotes.push("관성·인성 상생(책임감과 수용·배려의 조화)");
  }

  const gentleCount = [...aReceives, ...bReceives].filter((g) => gentleGods.includes(g)).length;
  dim4Raw += Math.min(12, gentleCount * 2);

  // 강약에 따른 십성 역할 적합성
  if ((a.strengthLevel === "신약" || a.strengthLevel === "태약") && (hasGroup(inseong, aReceives) || hasGroup(bigeop, aReceives))) {
    dim4Raw += 5;
  }
  if ((b.strengthLevel === "신약" || b.strengthLevel === "태약") && (hasGroup(inseong, bReceives) || hasGroup(bigeop, bReceives))) {
    dim4Raw += 5;
  }
  if ((a.strengthLevel === "신강" || a.strengthLevel === "태강") && (hasGroup(siksang, aReceives) || hasGroup(jaeseong, aReceives) || hasGroup(gwanseong, aReceives))) {
    dim4Raw += 5;
  }
  if ((b.strengthLevel === "신강" || b.strengthLevel === "태강") && (hasGroup(siksang, bReceives) || hasGroup(jaeseong, bReceives) || hasGroup(gwanseong, bReceives))) {
    dim4Raw += 5;
  }

  // 쌍방 강한 극설(상관·편관·겁재) 중복 감점
  const sharpGods: TenGod[] = ["상관", "편관", "겁재"];
  const aSharp = aReceives.filter((g) => sharpGods.includes(g)).length;
  const bSharp = bReceives.filter((g) => sharpGods.includes(g)).length;
  if (aSharp >= 2 && bSharp >= 2) {
    dim4Raw -= 8;
    tenGodNotes.push("양측 모두 상관·편관·겁재 자극이 강해 말투·주도권 조율 필요");
  }

  const dim4Score = clamp(dim4Raw);
  const dim4Comment =
    dim4Score >= 76
      ? "상대방에게 표현(식상)·배려(인성)·신뢰(정관·정재)가 자연스럽게 순환하는 건강한 관계 역학입니다."
      : dim4Score >= 60
        ? "서로에게 자극과 도움을 동시에 주며, 역할 분담을 명확히 할수록 안정감이 커집니다."
        : "서로의 기운이 날카롭게 부딪히는 십성 배합이 있어 직설적인 표현을 줄이는 것이 좋습니다.";

  details.push({
    label: "4. 십성 상호작용·역학 (15%)",
    finding: `${dim4Score}점 · 일간 교차 ${bOnADay} / ${aOnBDay}`,
    detail: tenGodNotes.join(" / "),
  });

  // ------------------------------------------------------------------
  // 5. 원국 교차·강약 밸런스 (가중치 10%)
  // ------------------------------------------------------------------
  let dim5Raw = 62;
  const crossNotes: string[] = [];

  const monthRel = inspectBranchPair(a.month.branch, b.month.branch);
  if (a.month.branch === b.month.branch) dim5Raw += 6;
  if (monthRel.yukhap || monthRel.samhap || monthRel.banghap) dim5Raw += 12;
  if (monthRel.chung) dim5Raw -= 12;
  if (monthRel.hyeong || monthRel.pa || monthRel.hae || monthRel.wonjin || monthRel.gwimun) dim5Raw -= 6;
  crossNotes.push(
    `월지(가치관) ${a.month.branch}×${b.month.branch}: ${
      [...monthRel.positiveTags, ...monthRel.cautionTags].join(", ") || "무난"
    }`,
  );

  const yearRel = inspectBranchPair(a.year.branch, b.year.branch);
  if (yearRel.yukhap || yearRel.samhap || yearRel.banghap) dim5Raw += 6;
  if (yearRel.chung) dim5Raw -= 6;
  crossNotes.push(
    `연지(성장배경) ${a.year.branch}×${b.year.branch}: ${
      [...yearRel.positiveTags, ...yearRel.cautionTags].join(", ") || "무난"
    }`,
  );

  if (a.hour && b.hour) {
    const hourRel = inspectBranchPair(a.hour.branch, b.hour.branch);
    if (hourRel.yukhap || hourRel.samhap || hourRel.banghap) dim5Raw += 6;
    if (hourRel.chung) dim5Raw -= 6;
    crossNotes.push(
      `시지(미래·자녀) ${a.hour.branch}×${b.hour.branch}: ${
        [...hourRel.positiveTags, ...hourRel.cautionTags].join(", ") || "무난"
      }`,
    );
  } else {
    crossNotes.push("시지 교차: 한쪽 이상 출생시간 미상으로 연·월·일 6자 기준 산출");
  }

  if (a.strengthLevel && b.strengthLevel) {
    const isStrong = (s: string) => s === "신강" || s === "태강";
    const isWeak = (s: string) => s === "신약" || s === "태약";
    if ((isStrong(a.strengthLevel) && isWeak(b.strengthLevel)) || (isWeak(a.strengthLevel) && isStrong(b.strengthLevel))) {
      dim5Raw += 8;
      crossNotes.push(`강약 조합(${a.strengthLevel} × ${b.strengthLevel}): 추진력과 수용력의 상호 보완`);
    } else if (a.strengthLevel === "중화" || b.strengthLevel === "중화") {
      dim5Raw += 6;
      crossNotes.push(`강약 조합(${a.strengthLevel} × ${b.strengthLevel}): 완충력이 있는 안정 조합`);
    } else {
      dim5Raw += 2;
      crossNotes.push(`강약 조합(${a.strengthLevel} × ${b.strengthLevel}): 비슷한 에너지 강도`);
    }
  }

  const dim5Score = clamp(dim5Raw);
  const dim5Comment =
    dim5Score >= 74
      ? "월지(사회적 가치관)와 연·시지 기반, 신강·신약 강약 균형이 장기 동행에 우호적입니다."
      : dim5Score >= 58
        ? "현실 가치관과 배경의 차이를 대화로 조율하면 무리 없이 발맞출 수 있는 구조입니다."
        : "월지·연지 간섭이나 강약 편차가 있어 생활 방식과 결정권을 미리 합의해 두면 좋습니다.";

  details.push({
    label: "5. 원국 교차·강약 밸런스 (10%)",
    finding: `${dim5Score}점 · 월지 ${a.month.branch}×${b.month.branch}`,
    detail: crossNotes.join(" / "),
  });

  // ------------------------------------------------------------------
  // 가중치 합산 (30% · 25% · 20% · 15% · 10%)
  // ------------------------------------------------------------------
  const totalScore = clamp(
    dim1Score * 0.3 +
      dim2Score * 0.25 +
      dim3Score * 0.2 +
      dim4Score * 0.15 +
      dim5Score * 0.1,
    15,
    98,
  );

  const grade = classifyGrade(totalScore);
  const summary = `${a.name}(${a.day.stem}${a.day.branch})님과 ${b.name}(${b.day.stem}${b.day.branch})님의 사주 궁합은 ${totalScore}점(${grade})입니다. ${
    highlights[0] ?? "서로의 강점을 이해하고 생활 리듬을 맞출수록 안정감이 깊어지는 관계입니다."
  }`;

  const dimensions: CompatibilityDimension[] = [
    { label: "용신·희신 보완", score: dim1Score, comment: dim1Comment },
    { label: "일주·배우자궁 조화", score: dim2Score, comment: dim2Comment },
    { label: "오행·조후 균형", score: dim3Score, comment: dim3Comment },
    { label: "십성 상호작용", score: dim4Score, comment: dim4Comment },
    { label: "원국 교차·강약 밸런스", score: dim5Score, comment: dim5Comment },
  ];

  return {
    score: totalScore,
    grade,
    summary,
    dimensions,
    directionalFit: [fitBtoA, fitAtoB],
    highlights: highlights.length ? highlights : ["특정 기둥에 치우치지 않고 무난하게 어우러지는 배합"],
    cautions: cautions.length ? cautions : ["두드러진 흉살·정면 충돌이 적어 일상 소통만 유지하면 안정적임"],
    details,
    includesHour: { a: a.includesHour, b: b.includesHour },
  };
}
