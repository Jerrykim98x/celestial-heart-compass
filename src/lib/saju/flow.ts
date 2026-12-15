import type { BirthInfo, FlowPeriod, ReportKind } from "@/lib/domain/types";
import type { Branch, FiveElement, Pillar, SajuChart, Stem, TenGod } from "./types";

const CYCLE: readonly FiveElement[] = ["wood", "fire", "earth", "metal", "water"];

const EL_KO: Record<FiveElement, string> = {
  wood: "목(木)",
  fire: "화(火)",
  earth: "토(土)",
  metal: "금(金)",
  water: "수(水)",
};

const STEM_KO: Record<Stem, string> = {
  甲: "갑", 乙: "을", 丙: "병", 丁: "정", 戊: "무",
  己: "기", 庚: "경", 辛: "신", 壬: "임", 癸: "계",
};

const BRANCH_KO: Record<Branch, string> = {
  寅: "인", 卯: "묘", 辰: "진", 巳: "사", 午: "오", 未: "미",
  申: "신", 酉: "유", 戌: "술", 亥: "해", 子: "자", 丑: "축",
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
  甲己: "갑기합토",
  乙庚: "을경합금",
  丙辛: "병신합수",
  丁壬: "정임합목",
  戊癸: "무계합화",
};

const STEM_CHUNG = new Set(["甲庚", "乙辛", "丙壬", "丁癸"]);

const BRANCH_YUKHAP: Record<string, string> = {
  子丑: "자축합토",
  寅亥: "인해합목",
  卯戌: "묘술합화",
  辰酉: "진유합금",
  巳申: "사신합수",
  午未: "오미합화토",
};

const BRANCH_CHUNG = new Set(["子午", "丑未", "寅申", "卯酉", "辰戌", "巳亥"]);
const BRANCH_HYEONG = new Set(["寅巳", "巳申", "寅申", "丑戌", "戌未", "丑未", "子卯", "辰辰", "午午", "酉酉", "亥亥"]);
const BRANCH_WONJIN = new Set(["子未", "丑午", "寅酉", "卯申", "辰亥", "巳戌"]);
const BRANCH_GWIMUN = new Set(["子酉", "丑午", "寅未", "卯申", "辰亥", "巳戌"]);

function pairKey(a: string, b: string): string {
  return [a, b].sort().join("");
}

function clamp(n: number, min = 12, max = 96): number {
  return Math.max(min, Math.min(max, Math.round(n)));
}

function formatPillar(p: Pillar): string {
  return `${STEM_KO[p.stem]}${BRANCH_KO[p.branch]}(${p.stem}${p.branch})`;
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

function classifyTone(score: number): FlowPeriod["tone"] {
  if (score >= 63) return "rise";
  if (score >= 44) return "steady";
  return "caution";
}

const TONE_TITLE: Record<FlowPeriod["tone"], string> = {
  rise: "상승기",
  steady: "안정·조율기",
  caution: "주의·내실기",
};

interface ExtractedPerson {
  name: string;
  day: Pillar;
  month: Pillar;
  year: Pillar;
  hour: Pillar | null;
  koreanAge: number | null;
  counts: Record<FiveElement, number>;
  usefulGod: {
    resolved: boolean;
    yong: FiveElement | null;
    aux: FiveElement[];
    hee: FiveElement[];
    gi: FiveElement[];
    gu: FiveElement[];
  };
  daeunDirection: string | null;
  daeunPeriods: { startAge: number; pillar: Pillar }[];
  seunList: { year: number; pillar: Pillar }[];
}

function extractPerson(info: BirthInfo, chart: SajuChart, baseYear: number): ExtractedPerson | null {
  if (
    chart.pillars.day.status !== "computed" ||
    chart.pillars.month.status !== "computed" ||
    chart.pillars.year.status !== "computed"
  ) {
    return null;
  }

  const day = chart.pillars.day.value;
  const month = chart.pillars.month.value;
  const year = chart.pillars.year.value;
  const hour = chart.pillars.hour.status === "computed" ? chart.pillars.hour.value : null;

  const counts: Record<FiveElement, number> = { wood: 0, fire: 0, earth: 0, metal: 0, water: 0 };
  if (chart.elements.status === "computed") {
    for (const el of CYCLE) counts[el] = chart.elements.value.counts[el];
  } else {
    for (const p of [year, month, day, hour]) {
      if (!p) continue;
      counts[STEM_EL[p.stem]] += 1;
      counts[BRANCH_EL[p.branch]] += 1;
    }
  }

  const ugRes = chart.usefulGod.status === "computed" ? chart.usefulGod.value.result : null;
  const yong = ugRes && ugRes.yong.status === "computed" ? ugRes.yong.value : null;
  const aux = ugRes && ugRes.aux.status === "computed" ? ugRes.aux.value : [];
  const hee = ugRes && ugRes.hee.status === "computed" ? ugRes.hee.value : [];
  const gi = ugRes && ugRes.gi.status === "computed" ? ugRes.gi.value : [];
  const gu = ugRes && ugRes.gu.status === "computed" ? ugRes.gu.value : [];

  const solarYear =
    chart.normalized.status === "computed"
      ? chart.normalized.value.solarDate.year
      : Number.parseInt(info.birthDate.slice(0, 4), 10) || null;
  const koreanAge = solarYear ? baseYear - solarYear + 1 : null;

  const daeunDirection = chart.daeun.status === "computed" ? chart.daeun.value.direction : null;
  const daeunPeriods = chart.daeun.status === "computed" ? chart.daeun.value.periods : [];
  const seunList = chart.seun.status === "computed" ? chart.seun.value : [];

  return {
    name: info.name,
    day,
    month,
    year,
    hour,
    koreanAge,
    counts,
    usefulGod: { resolved: Boolean(yong), yong, aux, hee, gi, gu },
    daeunDirection,
    daeunPeriods,
    seunList,
  };
}

interface PillarEval {
  score: number;
  tone: FlowPeriod["tone"];
  stemGod: TenGod;
  branchGod: TenGod;
  roleTags: string[];
  interactionTags: string[];
  hasDayChung: boolean;
  hasDayHap: boolean;
  summaryLine: string;
}

function evaluatePillarForPerson(person: ExtractedPerson, pillar: Pillar): PillarEval {
  const sEl = STEM_EL[pillar.stem];
  const bEl = BRANCH_EL[pillar.branch];
  const stemGod = tenGodOf(person.day.stem, pillar.stem);
  const branchGod = tenGodOf(person.day.stem, BRANCH_MAIN_STEM[pillar.branch]);

  let score = 50;
  const roleTags: string[] = [];
  const interactionTags: string[] = [];

  const classifyEl = (el: FiveElement, weight: number, posLabel: string) => {
    const { resolved, yong, aux, hee, gi, gu } = person.usefulGod;
    if (!resolved || !yong) {
      // 특수격 유보 시 결핍 오행(0자) 보완 여부로 완만하게 판별
      if (person.counts[el] === 0) {
        score += Math.round(10 * weight);
        roleTags.push(`${posLabel} ${EL_KO[el]}(결핍 보완)`);
      } else if (person.counts[el] >= 4) {
        score -= Math.round(10 * weight);
        roleTags.push(`${posLabel} ${EL_KO[el]}(과다 중첩)`);
      }
      return;
    }

    if (el === yong) {
      score += Math.round(24 * weight);
      roleTags.push(`${posLabel} ${EL_KO[el]}(주용신)`);
    } else if (aux.includes(el)) {
      score += Math.round(18 * weight);
      roleTags.push(`${posLabel} ${EL_KO[el]}(보조용신)`);
    } else if (hee.includes(el)) {
      score += Math.round(15 * weight);
      roleTags.push(`${posLabel} ${EL_KO[el]}(희신)`);
    } else if (gi.includes(el)) {
      score -= Math.round(20 * weight);
      roleTags.push(`${posLabel} ${EL_KO[el]}(기신)`);
    } else if (gu.includes(el)) {
      score -= Math.round(13 * weight);
      roleTags.push(`${posLabel} ${EL_KO[el]}(구신)`);
    } else {
      roleTags.push(`${posLabel} ${EL_KO[el]}(중립)`);
    }
  };

  // 천간 42% · 지지 58% 비중으로 용·희·기·구 작용 반영
  classifyEl(sEl, 0.85, "천간");
  classifyEl(bEl, 1.15, "지지");

  // 일간(Day Stem) 합·충
  const stemKey = pairKey(person.day.stem, pillar.stem);
  if (STEM_HAP[stemKey]) {
    score += 7;
    interactionTags.push(`일간 ${STEM_HAP[stemKey]}`);
  } else if (STEM_CHUNG.has(stemKey)) {
    score -= 7;
    interactionTags.push(`일간 ${person.day.stem}${pillar.stem}충`);
  }

  // 일지(배우자궁, Day Branch) 합·충·형·원진·귀문
  const dayBrKey = pairKey(person.day.branch, pillar.branch);
  let hasDayChung = false;
  let hasDayHap = false;

  if (BRANCH_YUKHAP[dayBrKey]) {
    score += 11;
    hasDayHap = true;
    interactionTags.push(`일지 ${BRANCH_YUKHAP[dayBrKey]}`);
  }
  if (BRANCH_CHUNG.has(dayBrKey)) {
    score -= 13;
    hasDayChung = true;
    interactionTags.push(`일지 ${person.day.branch}${pillar.branch}충`);
  }
  if (BRANCH_HYEONG.has(dayBrKey)) {
    score -= 6;
    interactionTags.push(`일지 ${person.day.branch}${pillar.branch}형`);
  }
  if (BRANCH_WONJIN.has(dayBrKey)) {
    score -= 5;
    interactionTags.push(`일지 원진(${person.day.branch}${pillar.branch})`);
  }
  if (BRANCH_GWIMUN.has(dayBrKey)) {
    score -= 5;
    interactionTags.push(`일지 귀문(${person.day.branch}${pillar.branch})`);
  }

  // 월지(사회·직업궁, Month Branch) 합·충
  const monthBrKey = pairKey(person.month.branch, pillar.branch);
  if (BRANCH_YUKHAP[monthBrKey]) {
    score += 5;
    interactionTags.push(`월지 ${BRANCH_YUKHAP[monthBrKey]}`);
  } else if (BRANCH_CHUNG.has(monthBrKey)) {
    score -= 6;
    interactionTags.push(`월지 ${person.month.branch}${pillar.branch}충`);
  }

  const finalScore = clamp(score);
  const tone = classifyTone(finalScore);
  const interText = interactionTags.length ? ` · ${interactionTags.join(", ")}` : "";
  const summaryLine = `${person.name}: ${stemGod}·${branchGod}운 (${roleTags.join(", ")}${interText})`;

  return {
    score: finalScore,
    tone,
    stemGod,
    branchGod,
    roleTags,
    interactionTags,
    hasDayChung,
    hasDayHap,
    summaryLine,
  };
}

function tenGodTheme(stemGod: TenGod, branchGod: TenGod): string {
  const gods = [stemGod, branchGod];
  if (gods.includes("정재") || gods.includes("편재")) return "현실 결실·재물·인연 확장";
  if (gods.includes("정관") || gods.includes("편관")) return "책임·사회적 도약·관계 정립";
  if (gods.includes("식신") || gods.includes("상관")) return "표현·감정 교류·활동성 증가";
  if (gods.includes("정인") || gods.includes("편인")) return "내실·배움·정서적 성찰";
  return "주체성 확립·변화·선택의 시기";
}

export interface DaeunFlowItem {
  startAge: number;
  endAge: number;
  pillarLabel: string;
  stemGod: TenGod;
  branchGod: TenGod;
  score: number;
  tone: FlowPeriod["tone"];
  isCurrent: boolean;
  note: string;
}

export interface PersonDaeunSummary {
  name: string;
  direction: string;
  currentAge: number | null;
  currentDaeun: DaeunFlowItem | null;
  periods: DaeunFlowItem[];
}

export interface FlowYearDetail {
  year: number;
  pillarLabel: string;
  tone: FlowPeriod["tone"];
  score: number;
  title: string;
  description: string;
  breakdown: string[];
}

export interface SajuFlowResult {
  kind: ReportKind;
  baseYear: number;
  headline: string;
  summary: string;
  toneCounts: { rise: number; steady: number; caution: number };
  daeunSummaries: PersonDaeunSummary[];
  timeline: FlowPeriod[];
  yearDetails: FlowYearDetail[];
  highlights: string[];
  cautions: string[];
}

function buildDaeunSummary(person: ExtractedPerson): PersonDaeunSummary {
  const items: DaeunFlowItem[] = person.daeunPeriods.map((p, idx) => {
    const next = person.daeunPeriods[idx + 1];
    const endAge = next ? next.startAge - 1 : p.startAge + 9;
    const ev = evaluatePillarForPerson(person, p.pillar);
    const isCurrent =
      person.koreanAge !== null && person.koreanAge >= p.startAge && person.koreanAge <= endAge;

    return {
      startAge: p.startAge,
      endAge,
      pillarLabel: formatPillar(p.pillar),
      stemGod: ev.stemGod,
      branchGod: ev.branchGod,
      score: ev.score,
      tone: ev.tone,
      isCurrent,
      note: `${ev.stemGod}·${ev.branchGod} 대운 — ${ev.roleTags.join(", ")}${ev.interactionTags.length ? ` (${ev.interactionTags.join(", ")})` : ""}`,
    };
  });

  const currentDaeun = items.find((i) => i.isCurrent) ?? null;

  return {
    name: person.name,
    direction: person.daeunDirection ?? "대운 방향 미확정",
    currentAge: person.koreanAge,
    currentDaeun,
    periods: items,
  };
}

export function calculateSajuFlow(
  kind: ReportKind,
  subjects: { info: BirthInfo; saju: SajuChart }[],
  baseYear = new Date().getFullYear(),
): SajuFlowResult | null {
  const people = subjects
    .map((s) => extractPerson(s.info, s.saju, baseYear))
    .filter((p): p is ExtractedPerson => p !== null);

  if (people.length === 0) return null;

  const daeunSummaries = people.map(buildDaeunSummary);
  const first = people[0];
  if (!first) return null;

  const targetYears = first.seunList
    .filter((y) => y.year >= baseYear && y.year < baseYear + 10)
    .slice(0, 10);

  if (targetYears.length === 0) return null;

  const timeline: FlowPeriod[] = [];
  const yearDetails: FlowYearDetail[] = [];
  const toneCounts = { rise: 0, steady: 0, caution: 0 };
  const riseYears: string[] = [];
  const cautionYears: string[] = [];

  if (kind === "couple" && people.length >= 2) {
    const second = people[1];
    if (!second) return null;

    for (const seunItem of targetYears) {
      const evA = evaluatePillarForPerson(first, seunItem.pillar);
      const evB = evaluatePillarForPerson(second, seunItem.pillar);

      let coupleBonus = 0;
      const synergyNotes: string[] = [];

      if (evA.hasDayHap || evB.hasDayHap) {
        coupleBonus += 6;
        synergyNotes.push("배우자궁(일지) 합 작용으로 관계 진전·결속 유리");
      }
      if (evA.hasDayChung && evB.hasDayChung) {
        coupleBonus -= 9;
        synergyNotes.push("두 사람 모두 일지 충이 겹쳐 환경 변동·거리 조율 필요");
      } else if (evA.hasDayChung || evB.hasDayChung) {
        coupleBonus -= 3;
        synergyNotes.push("한쪽의 생활 변화수가 커서 상대의 완충 역할이 중요");
      }

      const combinedScore = clamp((evA.score + evB.score) / 2 + coupleBonus);
      const tone = classifyTone(combinedScore);
      toneCounts[tone] += 1;

      const pLabel = formatPillar(seunItem.pillar);
      const period = `${seunItem.year}년 · ${pLabel}`;

      let title = "";
      if (evA.tone === "rise" && evB.tone === "rise") {
        title = `공동 상승기 · ${first.name}(상승) × ${second.name}(상승)`;
        riseYears.push(`${seunItem.year}년(${pLabel})`);
      } else if (evA.tone === "caution" && evB.tone === "caution") {
        title = `공동 주의기 · ${first.name}(주의) × ${second.name}(주의)`;
        cautionYears.push(`${seunItem.year}년(${pLabel})`);
      } else if (tone === "rise") {
        title = `관계 도약기 · ${first.name}(${TONE_TITLE[evA.tone]}) × ${second.name}(${TONE_TITLE[evB.tone]})`;
        riseYears.push(`${seunItem.year}년(${pLabel})`);
      } else if (tone === "caution") {
        title = `소통 조율기 · ${first.name}(${TONE_TITLE[evA.tone]}) × ${second.name}(${TONE_TITLE[evB.tone]})`;
        cautionYears.push(`${seunItem.year}년(${pLabel})`);
      } else {
        title = `균형·보완기 · ${first.name}(${TONE_TITLE[evA.tone]}) × ${second.name}(${TONE_TITLE[evB.tone]})`;
      }

      const description = `${evA.summaryLine}. ${evB.summaryLine}.${
        synergyNotes.length ? ` ${synergyNotes.join(". ")}.` : ""
      }`;

      timeline.push({ period, title, description, tone });
      yearDetails.push({
        year: seunItem.year,
        pillarLabel: pLabel,
        tone,
        score: combinedScore,
        title,
        description,
        breakdown: [evA.summaryLine, evB.summaryLine, ...synergyNotes],
      });
    }

    const headline = `${first.name} × ${second.name} 향후 10년(${baseYear}–${baseYear + 9}) 관계 흐름`;
    const summary = `두 사람의 용·희·기·구와 원국 합충을 대조한 결과, 향후 10년 중 상승기 ${toneCounts.rise}년 · 안정기 ${toneCounts.steady}년 · 주의기 ${toneCounts.caution}년으로 나타납니다.`;

    return {
      kind: "couple",
      baseYear,
      headline,
      summary,
      toneCounts,
      daeunSummaries,
      timeline,
      yearDetails,
      highlights: riseYears.length
        ? [`관계 상승·결실이 기대되는 주요 해: ${riseYears.join(", ")}`]
        : ["급격한 기복보다 꾸준한 대화와 보완으로 깊어지는 10년 흐름"],
      cautions: cautionYears.length
        ? [`감정 기복·환경 변화를 함께 조율할 해: ${cautionYears.join(", ")}`]
        : ["양측이 동시에 크게 흔들리는 흉운 중첩 연도가 적어 안정적임"],
    };
  }

  // 개인 모드 (kind === "personal")
  for (const seunItem of targetYears) {
    const ev = evaluatePillarForPerson(first, seunItem.pillar);
    toneCounts[ev.tone] += 1;

    const pLabel = formatPillar(seunItem.pillar);
    const period = `${seunItem.year}년 · ${pLabel}`;
    const theme = tenGodTheme(ev.stemGod, ev.branchGod);
    const title = `${TONE_TITLE[ev.tone]} · ${ev.stemGod}·${ev.branchGod} (${theme})`;

    if (ev.tone === "rise") riseYears.push(`${seunItem.year}년(${pLabel})`);
    if (ev.tone === "caution") cautionYears.push(`${seunItem.year}년(${pLabel})`);

    const actionHint =
      ev.tone === "rise"
        ? "용·희신 기운이 받쳐 주므로 확장·도전·새로운 인연과 성취를 적극 추진하기 좋은 시기입니다."
        : ev.tone === "steady"
          ? "큰 충돌 없이 일상의 균형을 다지며 실력을 축적하고 관계를 안정화하기 좋은 시기입니다."
          : "기·구신 자극이나 원국 충·형이 겹치므로 무리한 확장보다 현상 유지와 감정·건강 관리에 집중하는 것이 유리합니다.";

    const description = `${ev.roleTags.join(", ")} 작용이며, 십성으로는 ${ev.stemGod}(천간)·${ev.branchGod}(지지) 운입니다.${
      ev.interactionTags.length ? ` 원국과 ${ev.interactionTags.join(", ")} 관계가 형성됩니다.` : ""
    } ${actionHint}`;

    timeline.push({ period, title, description, tone: ev.tone });
    yearDetails.push({
      year: seunItem.year,
      pillarLabel: pLabel,
      tone: ev.tone,
      score: ev.score,
      title,
      description,
      breakdown: [
        `오행 판정: ${ev.roleTags.join(" / ")}`,
        `십성 작용: 천간 ${ev.stemGod} · 지지 ${ev.branchGod} (${theme})`,
        `원국 교차: ${ev.interactionTags.join(" / ") || "특이 합충 없음"}`,
      ],
    });
  }

  const currentDaeun = daeunSummaries[0]?.currentDaeun;
  const headline = `${first.name}님 향후 10년(${baseYear}–${baseYear + 9}) 대운·세운 흐름`;
  const summary = `${
    currentDaeun
      ? `현재 ${currentDaeun.pillarLabel} 대운(${currentDaeun.startAge}–${currentDaeun.endAge}세) 속에서, `
      : ""
  }향후 10년간 상승기 ${toneCounts.rise}년 · 안정기 ${toneCounts.steady}년 · 주의기 ${toneCounts.caution}년의 리듬으로 전개됩니다.`;

  return {
    kind: "personal",
    baseYear,
    headline,
    summary,
    toneCounts,
    daeunSummaries,
    timeline,
    yearDetails,
    highlights: riseYears.length
      ? [`용·희신이 힘 있게 작용하는 상승 연도: ${riseYears.join(", ")}`]
      : ["급격한 부침 없이 완만하게 이어지는 10년 흐름"],
    cautions: cautionYears.length
      ? [`기·구신 및 합충 변동을 살필 주의 연도: ${cautionYears.join(", ")}`]
      : ["두드러진 흉운 편중 없이 안정적으로 관리 가능한 10년"],
  };
}
