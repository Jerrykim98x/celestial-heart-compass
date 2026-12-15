import type { AnalysisDetail, AnalysisEvidence, BirthInfo, ReportKind } from "@/lib/domain/types";
import { ELEMENT_KO, MODALITY_KO } from "@/lib/astrology/tables";
import type { AstrologyAnalysisResult } from "@/lib/astrology/types";
import type { FiveElement, SajuChart } from "@/lib/saju";
import type { SajuCompatibilityResult } from "@/lib/saju/compatibility";
import type { SajuFlowResult } from "@/lib/saju/flow";
import type { ZiweiAnalysisResult } from "@/lib/ziwei/types";

const SAJU_EL_KO: Record<FiveElement, string> = {
  wood: "목(木)",
  fire: "화(火)",
  earth: "토(土)",
  metal: "금(金)",
  water: "수(水)",
};

export interface SystemSnapshotCard {
  system: "사주팔자" | "자미두수" | "서양 점성술";
  hanja: string;
  badge: string;
  title: string;
  body: string;
}

export interface OverviewSynthesisResult {
  kind: ReportKind;
  sourceMode: "ai" | "rule";
  aiModel?: string;
  fallbackReason?: string;
  title: string;
  summary: string;
  keywords: string[];
  snapshots: SystemSnapshotCard[];
  details: AnalysisDetail[];
  evidence: AnalysisEvidence[];
}

export interface SynthesisSubjectInput {
  info: BirthInfo;
  saju: SajuChart | null;
  ziwei: ZiweiAnalysisResult | null;
  astrology: AstrologyAnalysisResult | null;
}

interface SajuDigest {
  dayPillar: string;
  monthBranch: string;
  strengthText: string;
  patternText: string;
  yongText: string;
  heeText: string;
  giText: string;
}

function digestSaju(saju: SajuChart | null): SajuDigest | null {
  if (!saju || saju.pillars.day.status !== "computed" || saju.pillars.month.status !== "computed") {
    return null;
  }
  const day = saju.pillars.day.value;
  const month = saju.pillars.month.value;

  const strengthFactor =
    saju.strength.status === "computed"
      ? saju.strength.value.factors.find((f) => f.label === "신강신약 판정")?.finding
      : undefined;
  const strengthText =
    strengthFactor ??
    (saju.strength.status === "computed" && saju.strength.value.result.verdict.status === "computed"
      ? saju.strength.value.result.verdict.value
      : "판정 보류");

  const patternText =
    saju.pattern.status === "computed" && saju.pattern.value.result.primary.status === "computed"
      ? `${saju.pattern.value.result.primary.value}(${saju.pattern.value.result.status})`
      : "격국 검토";

  const ug = saju.usefulGod.status === "computed" ? saju.usefulGod.value.result : null;
  const yongText =
    ug && ug.yong.status === "computed" ? SAJU_EL_KO[ug.yong.value] : "유보(특수 구조 검토)";
  const heeText =
    ug && ug.hee.status === "computed" && ug.hee.value.length > 0
      ? ug.hee.value.map((e) => SAJU_EL_KO[e]).join("·")
      : "해당 없음";
  const giText =
    ug && ug.gi.status === "computed" && ug.gi.value.length > 0
      ? ug.gi.value.map((e) => SAJU_EL_KO[e]).join("·")
      : "해당 없음";

  return {
    dayPillar: `${day.stem}${day.branch}`,
    monthBranch: month.branch,
    strengthText,
    patternText,
    yongText,
    heeText,
    giText,
  };
}

function buildPersonalOverview(
  subject: SynthesisSubjectInput,
  flow: SajuFlowResult | null,
): OverviewSynthesisResult {
  const { info, saju, ziwei, astrology } = subject;
  const sd = digestSaju(saju);

  const keywords: string[] = [];
  if (sd) {
    keywords.push(
      `${sd.dayPillar}일주`,
      sd.strengthText.split(" ")[0] ?? sd.strengthText,
      sd.patternText.split("(")[0] ?? sd.patternText,
    );
    if (!sd.yongText.startsWith("유보")) keywords.push(`주용신 ${sd.yongText}`);
  }
  if (ziwei) {
    const mingMajors = ziwei.palaces
      .find((p) => p.isMingGong)
      ?.placedStars.filter((s) => s.category === "주성")
      .map((s) => s.name);
    keywords.push(
      mingMajors && mingMajors.length > 0 ? `명궁 ${mingMajors.join("·")}` : `${ziwei.mingGongBranch}궁 명무정요`,
    );
  }
  if (astrology) {
    keywords.push(`태양 ${astrology.sunSign.replace(/^.\s/, "")}`, `달 ${astrology.moonSign.replace(/^.\s/, "")}`);
    if (astrology.ascendant) keywords.push(`상승 ${astrology.ascendant.signKo}`);
  }

  const snapshots: SystemSnapshotCard[] = [
    {
      system: "사주팔자",
      hanja: "四柱",
      badge: sd ? `${sd.dayPillar}일주 · ${sd.strengthText}` : "명식 확인 필요",
      title: sd ? `${sd.patternText} · 주용신 ${sd.yongText}` : "사주 데이터 미확정",
      body: sd
        ? `${sd.monthBranch}월령의 ${sd.dayPillar}일주로 ${sd.strengthText} 구조이며, ${sd.patternText}을 중심으로 주용신 ${sd.yongText}과 희신 ${sd.heeText}을 활용할 때 삶의 균형과 성취력이 극대화됩니다.`
        : "출생정보를 기준으로 사주 명식을 확정할 수 없습니다.",
    },
    {
      system: "자미두수",
      hanja: "紫微",
      badge: ziwei ? `${ziwei.mingGongBranch}궁 명궁 · ${ziwei.bureauName}` : "출생시간 필요",
      title: ziwei ? `신궁 ${ziwei.shenGongPalaceName} · 명주 ${ziwei.mingZhu}` : "시진 미상으로 명반 생략",
      body: ziwei
        ? ziwei.coreSummary
        : "자미두수는 출생 시진에 따라 12궁이 결정되므로 출생시간 미상 시 임의로 명반을 추정하지 않습니다.",
    },
    {
      system: "서양 점성술",
      hanja: "星",
      badge: astrology ? `${astrology.sunSign} · ${astrology.moonSign}` : "천궁도 확인 필요",
      title: astrology
        ? `${ELEMENT_KO[astrology.dominantElement]} · ${MODALITY_KO[astrology.dominantModality]} 주도`
        : "천궁도 데이터 미확정",
      body: astrology
        ? astrology.coreSummary
        : "출생 날짜 및 위치 좌표를 기준으로 천궁도를 산출할 수 없습니다.",
    },
  ];

  const spousePalace = ziwei?.palaces.find((p) => p.name === "부처궁");
  const venusPlacement = astrology?.placements.find((p) => p.id === "venus");
  const marsPlacement = astrology?.placements.find((p) => p.id === "mars");
  const currentDaeun = flow?.daeunSummaries[0]?.currentDaeun;

  const details: AnalysisDetail[] = [
    {
      heading: "핵심 기질과 자아 축",
      body: [
        sd ? `사주에서는 ${sd.dayPillar}일주와 ${sd.patternText}의 기질이 기본 골격을 이룹니다.` : null,
        ziwei
          ? `자미두수 명궁(${ziwei.mingGongBranch}궁)과 신궁(${ziwei.shenGongPalaceName}) 배치는 내면의 주체성과 중년 이후 삶의 무게중심이 어디로 향하는지 보여줍니다.`
          : null,
        astrology
          ? `서양 점성술에서는 태양(${astrology.sunSign})의 의식적 목표와 달(${astrology.moonSign})의 정서적 욕구가 만나 ${ELEMENT_KO[astrology.dominantElement]} 원소 중심의 행동 양식을 만듭니다.`
          : null,
      ]
        .filter(Boolean)
        .join(" "),
    },
    {
      heading: "강점 발현과 보완 전략",
      body: [
        sd
          ? `사주 균형상 주용신인 ${sd.yongText}과 희신 ${sd.heeText}에 해당하는 환경·역할·습관을 가까이하고, 기신(${sd.giText})의 과열을 경계하는 것이 유리합니다.`
          : null,
        ziwei && ziwei.fourTransforms[0] && ziwei.fourTransforms[3]
          ? `자미두수 사화에서는 ${ziwei.fourTransforms[0].star}[化祿]가 위치한 ${ziwei.fourTransforms[0].palace} 영역에서 기회가 열리며, ${ziwei.fourTransforms[3].star}[化忌]가 자리한 ${ziwei.fourTransforms[3].palace} 영역은 세심한 관리가 필요한 과제 지점입니다.`
          : null,
        astrology
          ? `점성술의 ${MODALITY_KO[astrology.dominantModality]} 성향을 살려 자신의 강점 하우스 영역에 에너지를 집중하면 실질적인 성과가 빨라집니다.`
          : null,
      ]
        .filter(Boolean)
        .join(" "),
    },
    {
      heading: "인연과 관계의 패턴",
      body: [
        sd ? `일지 배우자궁과 ${sd.dayPillar}일주의 성정이 관계에서의 기본 거리감과 신뢰 방식을 결정합니다.` : null,
        spousePalace
          ? `자미두수 부처궁(${spousePalace.palaceGanZhi})에는 ${spousePalace.stars.join("·") || "별도 주성 없음(대궁 관록궁 참조)"} 성요가 배치되어 배우자상과 연애 스타일의 결을 드러냅니다.`
          : null,
        venusPlacement && marsPlacement
          ? `점성술에서는 금성(${venusPlacement.sign})이 애정 표현과 가치관을, 화성(${marsPlacement.sign})이 이끌림과 추진 방식을 주도합니다.`
          : null,
      ]
        .filter(Boolean)
        .join(" "),
    },
    {
      heading: "향후 10년 흐름과 방향",
      body: flow
        ? `${
            currentDaeun
              ? `현재 ${currentDaeun.pillarLabel} 대운(${currentDaeun.startAge}–${currentDaeun.endAge}세, ${currentDaeun.stemGod}·${currentDaeun.branchGod})의 큰 물줄기 위에서, `
              : ""
          }${flow.summary} ${flow.highlights[0] ?? ""}`
        : "대운·세운 계산 정보를 바탕으로 시기별 흐름을 조율해 나가는 것이 좋습니다.",
    },
  ];

  const evidence: AnalysisEvidence[] = [
    ...(sd
      ? [
          { label: "사주 일주 · 강약", value: `${sd.dayPillar}일주 · ${sd.strengthText}`, note: sd.patternText },
          { label: "사주 용신 · 희신", value: `용신 ${sd.yongText} · 희신 ${sd.heeText}`, note: `기신 ${sd.giText}` },
        ]
      : []),
    ...(ziwei
      ? [
          {
            label: "자미두수 명궁 · 국수",
            value: `${ziwei.mingGongBranch}궁 · ${ziwei.bureauName}`,
            note: `신궁 ${ziwei.shenGongPalaceName}(${ziwei.shenGongBranch}) · 명주 ${ziwei.mingZhu}`,
          },
        ]
      : []),
    ...(astrology
      ? [
          {
            label: "점성술 핵심 3축",
            value: `태양 ${astrology.sunSign} · 달 ${astrology.moonSign}`,
            note: astrology.ascendant
              ? `상승점 ${astrology.ascendant.signGlyph} ${astrology.ascendant.signKo}`
              : "출생시간 미상(상승점 생략)",
          },
        ]
      : []),
    ...(flow
      ? [
          {
            label: `향후 10년 운세 리듬 (${flow.baseYear}–${flow.baseYear + 9})`,
            value: `상승 ${flow.toneCounts.rise}년 · 안정 ${flow.toneCounts.steady}년 · 주의 ${flow.toneCounts.caution}년`,
            note: currentDaeun ? `현재 대운 ${currentDaeun.pillarLabel}` : undefined,
          },
        ]
      : []),
  ];

  const title = sd
    ? `${info.name}님의 통합 명반 — ${sd.dayPillar}일주 · ${sd.patternText}`
    : `${info.name}님의 동서양 통합 리포트`;

  const summary = [
    sd ? `사주팔자의 ${sd.strengthText}·${sd.patternText}(주용신 ${sd.yongText}) 구조,` : null,
    ziwei ? `자미두수의 ${ziwei.mingGongBranch}궁 명궁(${ziwei.bureauName}),` : null,
    astrology ? `서양 점성술의 ${astrology.sunSign}·${astrology.moonSign} 배치를 한데 모아 정리한 종합 해석입니다.` : null,
  ]
    .filter(Boolean)
    .join(" ");

  return {
    kind: "personal",
    sourceMode: "rule",
    title,
    summary,
    keywords: [...new Set(keywords)].slice(0, 6),
    snapshots,
    details,
    evidence,
  };
}

function buildCoupleOverview(
  first: SynthesisSubjectInput,
  second: SynthesisSubjectInput,
  compatibility: SajuCompatibilityResult | null,
  flow: SajuFlowResult | null,
): OverviewSynthesisResult {
  const sdA = digestSaju(first.saju);
  const sdB = digestSaju(second.saju);

  const keywords: string[] = [];
  if (compatibility) {
    keywords.push(`궁합 ${compatibility.score}점`, compatibility.grade.split("·")[0]?.trim() ?? compatibility.grade);
  }
  if (sdA && sdB) keywords.push(`${sdA.dayPillar} × ${sdB.dayPillar}`);
  if (first.astrology && second.astrology) {
    keywords.push(
      `${first.astrology.sunSign.replace(/^.\s/, "")} × ${second.astrology.sunSign.replace(/^.\s/, "")}`,
    );
  }
  if (flow) keywords.push(`10년 상승기 ${flow.toneCounts.rise}년`);

  const snapshots: SystemSnapshotCard[] = [
    {
      system: "사주팔자",
      hanja: "四柱",
      badge: compatibility ? `종합 ${compatibility.score}점 · ${compatibility.grade}` : "명식 비교",
      title: sdA && sdB ? `${sdA.dayPillar}일주 × ${sdB.dayPillar}일주` : "사주 교차 분석",
      body: compatibility
        ? compatibility.summary
        : "두 사람의 일주와 용·희·기·구 오행 보완 관계를 기준으로 관계 구조를 분석합니다.",
    },
    {
      system: "자미두수",
      hanja: "紫微",
      badge:
        first.ziwei && second.ziwei
          ? `${first.ziwei.mingGongBranch}궁 × ${second.ziwei.mingGongBranch}궁 명궁`
          : "시진 확인 필요",
      title:
        first.ziwei && second.ziwei
          ? `부처궁 ${first.ziwei.palaces.find((p) => p.name === "부처궁")?.palaceGanZhi ?? ""} × ${
              second.ziwei.palaces.find((p) => p.name === "부처궁")?.palaceGanZhi ?? ""
            }`
          : "한쪽 이상 출생시간 미상",
      body:
        first.ziwei && second.ziwei
          ? `${first.info.name}님의 명궁(${first.ziwei.mingGongBranch}궁·${first.ziwei.bureauName})과 ${second.info.name}님의 명궁(${second.ziwei.mingGongBranch}궁·${second.ziwei.bureauName})이 만나 각자의 부처궁 성요와 사화 흐름을 주고받습니다.`
          : "자미두수 쌍방 명반 비교는 두 분 모두 출생시간이 입력되었을 때 제공됩니다.",
    },
    {
      system: "서양 점성술",
      hanja: "星",
      badge:
        first.astrology && second.astrology
          ? `${first.astrology.sunSign} × ${second.astrology.sunSign}`
          : "천궁도 비교",
      title:
        first.astrology && second.astrology
          ? `${ELEMENT_KO[first.astrology.dominantElement]} × ${ELEMENT_KO[second.astrology.dominantElement]}`
          : "원소 시너지",
      body:
        first.astrology && second.astrology
          ? `${first.info.name}님(달 ${first.astrology.moonSign})과 ${second.info.name}님(달 ${second.astrology.moonSign})의 정서 리듬과 금성·화성 배치가 연애의 온도와 표현 방식을 형성합니다.`
          : "두 사람의 출생 천궁도를 기준으로 원소와 행성 배치를 비교합니다.",
    },
  ];

  const venusA = first.astrology?.placements.find((p) => p.id === "venus");
  const venusB = second.astrology?.placements.find((p) => p.id === "venus");

  const details: AnalysisDetail[] = [
    {
      heading: "두 사람의 3대 체계 시너지",
      body: [
        compatibility ? `${compatibility.summary}` : null,
        sdA && sdB
          ? `${first.info.name}님(주용신 ${sdA.yongText})과 ${second.info.name}님(주용신 ${sdB.yongText})의 오행 보완이 장기 관계의 안정도를 좌우합니다.`
          : null,
      ]
        .filter(Boolean)
        .join(" "),
    },
    {
      heading: "정서적 끌림과 소통 코드",
      body: [
        first.astrology && second.astrology
          ? `점성술에서 ${first.info.name}님의 달(${first.astrology.moonSign})·금성(${venusA?.sign ?? ""})과 ${second.info.name}님의 달(${second.astrology.moonSign})·금성(${venusB?.sign ?? ""})은 두 사람이 편안함을 느끼는 애정 표현 방식을 보여줍니다.`
          : null,
        first.ziwei && second.ziwei
          ? `자미두수에서는 ${first.info.name}님의 ${first.ziwei.mingGongBranch}궁 명궁과 ${second.info.name}님의 ${second.ziwei.mingGongBranch}궁 명궁이 각자의 대인관과 가치관 기준을 드러냅니다.`
          : null,
      ]
        .filter(Boolean)
        .join(" "),
    },
    {
      heading: "관계의 강점과 조율 포인트",
      body: compatibility
        ? `핵심 강점은 '${compatibility.highlights[0] ?? "안정적 조화"}'이며, 함께 신경 쓰면 좋은 부분은 '${compatibility.cautions[0] ?? "일상적인 소통 리듬 유지"}'입니다.`
        : "서로의 기질 차이를 이해하고 대화의 기준을 맞춰 갈수록 신뢰가 깊어집니다.",
    },
    {
      heading: "향후 10년 공동 관계 흐름",
      body: flow
        ? `${flow.summary} ${flow.highlights[0] ?? ""} ${flow.cautions[0] ?? ""}`
        : "두 사람의 대운과 세운 흐름을 함께 살피며 중요한 결정 시기를 조율하는 것이 좋습니다.",
    },
  ];

  const evidence: AnalysisEvidence[] = [
    ...(compatibility
      ? [
          {
            label: "사주 연애 궁합 총점",
            value: `${compatibility.score}점 / 100점`,
            note: compatibility.grade,
          },
        ]
      : []),
    ...(sdA && sdB
      ? [
          {
            label: "양측 일주 · 용신",
            value: `${sdA.dayPillar}(${sdA.yongText}) × ${sdB.dayPillar}(${sdB.yongText})`,
            note: `${sdA.strengthText} / ${sdB.strengthText}`,
          },
        ]
      : []),
    ...(first.astrology && second.astrology
      ? [
          {
            label: "태양 · 달 별자리 조합",
            value: `${first.astrology.sunSign} · ${first.astrology.moonSign}`,
            note: `상대방: ${second.astrology.sunSign} · ${second.astrology.moonSign}`,
          },
        ]
      : []),
    ...(flow
      ? [
          {
            label: `공동 10년 운세 (${flow.baseYear}–${flow.baseYear + 9})`,
            value: `상승 ${flow.toneCounts.rise}년 · 안정 ${flow.toneCounts.steady}년 · 주의 ${flow.toneCounts.caution}년`,
          },
        ]
      : []),
  ];

  const title = compatibility
    ? `${first.info.name} × ${second.info.name} 인연 종합 — ${compatibility.grade} (${compatibility.score}점)`
    : `${first.info.name} × ${second.info.name} 두 사람의 통합 인연 리포트`;

  const summary =
    compatibility?.summary ??
    `${first.info.name}님과 ${second.info.name}님의 사주팔자·자미두수·서양 점성술 계산 결과를 한데 모아 두 사람의 인연 구조를 정리한 종합 분석입니다.`;

  return {
    kind: "couple",
    sourceMode: "rule",
    title,
    summary,
    keywords: [...new Set(keywords)].slice(0, 6),
    snapshots,
    details,
    evidence,
  };
}

export function synthesizeOverview(
  kind: ReportKind,
  subjects: SynthesisSubjectInput[],
  compatibility: SajuCompatibilityResult | null,
  flow: SajuFlowResult | null,
): OverviewSynthesisResult | null {
  const first = subjects[0];
  if (!first) return null;

  if (kind === "couple" && subjects[1]) {
    return buildCoupleOverview(first, subjects[1], compatibility, flow);
  }
  return buildPersonalOverview(first, flow);
}
