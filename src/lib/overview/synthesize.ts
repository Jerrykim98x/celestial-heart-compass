import type { AnalysisDetail, AnalysisEvidence, BirthInfo, ReportKind } from "@/lib/domain/types";
import { ELEMENT_KO, MODALITY_KO } from "@/lib/astrology/tables";
import type { AstrologyAnalysisResult } from "@/lib/astrology/types";
import type { FiveElement, SajuChart } from "@/lib/saju";
import type { SajuCompatibilityResult } from "@/lib/saju/compatibility";
import type { DestinyAnalysisResult } from "@/lib/saju/destiny";
import type { SajuFlowResult } from "@/lib/saju/flow";
import type { ReunionAnalysisResult } from "@/lib/saju/reunion";
import type { ZiweiAnalysisResult } from "@/lib/ziwei/types";

const SAJU_EL_KO: Record<FiveElement, string> = {
  wood: "목(木)",
  fire: "화(火)",
  earth: "토(土)",
  metal: "금(金)",
  water: "수(水)",
};

const SAJU_EL_PLAIN: Record<FiveElement, string> = {
  wood: "기획·성장·새로운 시작을 상징하는 나무(木)",
  fire: "표현력·열정·확산을 상징하는 불(火)",
  earth: "신뢰·중재·기반 구축을 상징하는 흙(土)",
  metal: "결단·원칙·실속 있는 결실을 상징하는 쇠(金)",
  water: "지혜·유연함·정보와 흐름을 상징하는 물(水)",
};

export interface SystemSnapshotCard {
  system: "사주팔자" | "자미두수" | "서양 점성술";
  hanja: string;
  badge: string;
  title: string;
  body: string;
}

export interface RichOverviewSection {
  category: string;
  heading: string;
  oneLiner: string;
  body: string;
  checkpoints: string[];
  advice: string;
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
  sections: RichOverviewSection[];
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
  isStrong: boolean;
  patternText: string;
  yongEl: FiveElement | null;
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
  const yongEl = ug && ug.yong.status === "computed" ? ug.yong.value : null;
  const yongText = yongEl ? SAJU_EL_KO[yongEl] : "유보(특수 구조 검토)";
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
    isStrong: strengthText.includes("신강"),
    patternText,
    yongEl,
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
      sd.isStrong ? "주체적 추진력" : "유연한 적응력",
      sd.patternText.split("(")[0] ?? sd.patternText,
    );
    if (!sd.yongText.startsWith("유보")) keywords.push(`행운의 기운 ${sd.yongText}`);
  }
  if (astrology) {
    keywords.push(`${astrology.sunSign.replace(/^.\s/, "")} 본성`);
  }
  if (flow) {
    keywords.push(`향후 10년 상승 ${flow.toneCounts.rise}년`);
  }

  const snapshots: SystemSnapshotCard[] = [
    {
      system: "사주팔자",
      hanja: "四柱",
      badge: sd ? `${sd.dayPillar}일주 · ${sd.strengthText}` : "명식 확인 필요",
      title: sd ? `${sd.patternText} · 용신 ${sd.yongText}` : "사주 데이터 미확정",
      body: sd
        ? `${sd.dayPillar}일주 기반의 ${sd.strengthText} 명식으로, ${sd.yongText}과 ${sd.heeText} 기운이 들어올 때 타고난 역량이 가장 안정적으로 발휘됩니다.`
        : "출생정보를 기준으로 사주 명식을 확정할 수 없습니다.",
    },
    {
      system: "자미두수",
      hanja: "紫微",
      badge: ziwei ? `${ziwei.mingGongBranch}궁 명궁 · ${ziwei.bureauName}` : "출생시간 필요",
      title: ziwei ? `신궁 ${ziwei.shenGongPalaceName} · 명주 ${ziwei.mingZhu}` : "시진 미상으로 명반 생략",
      body: ziwei
        ? ziwei.coreSummary
        : "출생시간 미상 시 임의로 명반을 추정하지 않고 생략합니다.",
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
  const wealthPalace = ziwei?.palaces.find((p) => p.name === "재백궁");
  const careerPalace = ziwei?.palaces.find((p) => p.name === "관록궁");
  const venusPlacement = astrology?.placements.find((p) => p.id === "venus");
  const marsPlacement = astrology?.placements.find((p) => p.id === "mars");
  const currentDaeun = flow?.daeunSummaries[0]?.currentDaeun;

  const sections: RichOverviewSection[] = [
    {
      category: "성격 · 기질",
      heading: "겉으로 보이는 매력과 내면의 진짜 성향",
      oneLiner: sd?.isStrong
        ? "자기 기준이 분명하고 한 번 마음먹은 일은 끝까지 밀어붙이는 주체적인 사람입니다."
        : "주변 상황과 사람의 마음을 세심하게 읽으며 유연하게 해답을 찾아가는 사람입니다.",
      body: [
        sd
          ? `${info.name}님은 사주상 ${sd.dayPillar}일주의 기질을 바탕으로 ${sd.patternText}의 사고방식을 지니고 있습니다. 남들의 말에 쉽게 흔들리기보다 스스로 납득이 되어야 움직이는 편이며, 한 번 신뢰를 준 대상이나 목표에는 깊은 집중력을 발휘합니다.`
          : `${info.name}님은 자신만의 기준과 관찰력을 바탕으로 상황을 차분히 판단하는 기질을 지니고 있습니다.`,
        astrology
          ? `겉으로 드러나는 사회적 태도는 ${astrology.sunSign}의 목표 의식을 닮아 있지만, 혼자 있을 때나 가까운 사람 앞에서는 ${astrology.moonSign} 특유의 섬세한 감수성이 드러납니다. 이 내면과 외면의 균형 덕분에 처음에는 신중해 보여도 알수록 깊이가 느껴진다는 평가를 자주 듣습니다.`
          : "겉으로는 차분하고 이성적으로 보이지만 내면에는 따뜻한 공감 능력과 자존심을 함께 품고 있습니다.",
      ].join(" "),
      checkpoints: [
        sd?.isStrong ? "강점: 주관이 뚜렷해 위기 상황에서도 중심을 잃지 않는 추진력" : "강점: 상황 변화에 빠르게 적응하고 핵심을 짚어내는 관찰력",
        "주의점: 속마음을 쉽게 드러내지 않아 가까운 사람에게도 거리감이 느껴질 수 있음",
        "대인 스타일: 얕고 넓은 인맥보다 가치관이 통하는 소수와 깊게 신뢰를 쌓는 편",
      ],
      advice: sd?.isStrong
        ? "자기 확신이 강한 만큼, 중요한 결정을 내리기 전 신뢰하는 주변인의 반대의견을 한 번만 더 들어보면 시행착오를 크게 줄일 수 있습니다."
        : "타인의 기대를 맞추느라 본인의 에너지를 소진하지 않도록, 우선순위가 높은 일부터 선택과 집중을 하는 습관이 좋습니다.",
    },
    {
      category: "직업 · 적성운",
      heading: "가장 빛을 발하는 일의 방식과 커리어 방향",
      oneLiner: "단순 반복 업무보다 전문성과 판단력이 요구되는 분야에서 독보적인 존재감을 드러냅니다.",
      body: [
        sd
          ? `${sd.patternText}의 강점은 남들이 놓치는 맥락을 읽어내고 해결책을 설계하는 능력에 있습니다. 수동적으로 지시만 따르는 환경보다는 스스로 재량권을 쥐고 기획·분석·운영·전문 기술을 발휘할 수 있는 역할에서 성취감이 훨씬 큽니다.`
          : "스스로의 판단력과 전문성을 발휘할 수 있는 환경에서 업무 몰입도와 성과가 크게 올라갑니다.",
        careerPalace
          ? `자미두수의 직업 영역인 관록궁(${careerPalace.palaceGanZhi})에는 ${careerPalace.stars.join("·") || "유연한 변화의 기운"} 성요가 자리해, 한 우물을 깊게 파서 전문가로 인정받거나 자신만의 브랜드·사업체를 일구는 흐름과 잘 맞습니다.`
          : "경력이 쌓일수록 대체 불가능한 전문 영역을 구축해 독립적인 입지를 다지는 커리어 전략이 유리합니다.",
      ].join(" "),
      checkpoints: [
        "잘 맞는 역할: 기획·전략 수립, 전문 기술직, 프로젝트 총괄, 독립 사업·브랜드 운영",
        "조직 vs 독립: 초년에는 체계적인 조직에서 실력을 쌓고, 중반 이후 자기 권한이 큰 환경이 유리",
        sd ? `커리어 행운 요소: ${sd.yongText}·${sd.heeText}에 해당하는 직무·파트너와 결합할 때 성과 가속` : "커리어 행운 요소: 장기적인 전문성 축적과 신뢰 기반의 협업",
      ],
      advice: sd?.yongEl
        ? `커리어 확장 시 ${SAJU_EL_PLAIN[sd.yongEl]}에 해당하는 직무나 환경을 가까이 두면 귀인과 좋은 기회가 훨씬 빠르게 연결됩니다.`
        : "단기 성과에 일희일비하기보다 2~3년 단위로 전문 포트폴리오를 축적하는 방향이 가장 큰 보상으로 돌아옵니다.",
    },
    {
      category: "재물 · 사업운",
      heading: "돈이 모이는 구조와 현실적인 자산 관리법",
      oneLiner: "일확천금식 투기보다 실력·신용·시스템을 통해 단단하게 자산을 불리는 구조입니다.",
      body: [
        sd
          ? `${info.name}님의 재물 흐름은 요행을 노릴 때보다 본인의 전문성과 신용이 쌓일 때 본격적으로 열립니다. 사주 균형상 ${sd.yongText}과 ${sd.heeText} 기운이 뒷받침되는 시기에는 수익 파이프라인이 안정적으로 자리 잡지만, 반대로 ${sd.giText} 기운이 과열될 때는 충동적인 지출이나 무리한 확장을 경계해야 합니다.`
          : "본인의 전문성과 꾸준한 현금 흐름을 기반으로 자산을 축적할 때 가장 안정적인 부를 이룹니다.",
        wealthPalace
          ? `재물 창고를 뜻하는 재백궁(${wealthPalace.palaceGanZhi})의 흐름상, 돈의 출입을 명확히 기록하고 장기 보유형 자산과 현금 비중을 나누어 관리할수록 재물이 새지 않고 차곡차곡 쌓입니다.`
          : "수입이 늘어나는 시기에 고정 지출을 통제하고 안전 자산과 투자 자산을 분리해 두면 큰 기복 없이 자산을 키울 수 있습니다.",
      ].join(" "),
      checkpoints: [
        "수익 구조: 전문 역량·사업 시스템·장기 계약을 통한 꾸준한 현금 흐름 창출형",
        "주의할 손실: 주변의 단기 테마성 권유나 감정적인 과소비·보증 성격의 금전 거래",
        "자산 배분: 현금성 안전 자산으로 심리적 방어선을 먼저 확보한 뒤 분할 투자 유리",
      ],
      advice: "남들의 말에 휩쓸린 단기 투자보다, 본인이 직접 구조를 이해하고 통제할 수 있는 분야에 자본과 시간을 집중하세요.",
    },
    {
      category: "연애 · 인연운",
      heading: "마음이 끌리는 상대와 오래가는 관계의 조건",
      oneLiner: "가벼운 설렘보다 대화가 통하고 서로의 삶의 태도를 존중할 수 있는 인연과 깊이 맺어집니다.",
      body: [
        venusPlacement && marsPlacement
          ? `서양 점성술에서 애정관을 나타내는 금성(${venusPlacement.sign})과 끌림의 방식을 보여주는 화성(${marsPlacement.sign})의 조화를 보면, 겉치레보다 진정성과 정서적 안정감을 중시하는 연애 성향이 뚜렷합니다. 마음이 열리기까지는 시간이 다소 걸릴 수 있지만, 한 번 내 사람이라고 느끼면 책임감 있게 관계를 지켜냅니다.`
          : "겉으로 화려한 관계보다 서로의 일상을 편안하게 공유하고 신뢰를 쌓아가는 연애에서 가장 큰 행복을 느낍니다.",
        spousePalace
          ? `자미두수 배우자궁(${spousePalace.palaceGanZhi})에는 ${spousePalace.stars.join("·") || "자유롭고 유연한 인연의 기운"} 성요가 배치되어 있어, 서로의 독립적인 영역을 인정해 주면서도 핵심 가치관이 닮은 파트너를 만날 때 관계가 가장 평온합니다.`
          : "서로의 개인 시간과 방식을 존중해 주는 성숙한 파트너와 만날 때 연애와 결혼 생활 모두 안정감이 높아집니다.",
      ].join(" "),
      checkpoints: [
        "끌리는 이상형: 자기 일에 성실하고 대화가 논리적이면서도 정서적으로 안정된 사람",
        "연애 패턴: 시작은 신중하지만 신뢰가 쌓이면 헌신적이고 책임감 있게 관계를 지킴",
        "관계 핵심: 서로의 개인 시간과 자존심을 존중하되 서운함은 제때 대화로 풀기",
      ],
      advice: "서운함이나 고민을 혼자 속으로 삭이다 한 번에 터뜨리기보다, 감정이 커지기 전에 차분한 일상 대화로 먼저 표현해 보세요.",
    },
    {
      category: "건강 · 개운법",
      heading: "에너지 균형을 지키는 생활 습관과 행운 처방",
      oneLiner: "머리와 신경을 많이 쓰는 편이므로, 주기적인 긴장 이완과 수면 리듬 관리가 최고의 개운법입니다.",
      body: [
        sd
          ? `사주 오행의 균형상 과열되기 쉬운 ${sd.giText}의 에너지를 식혀 주고, 부족한 ${sd.yongText}과 ${sd.heeText}의 기운을 보충해 주는 생활 습관이 컨디션과 운의 흐름을 동시에 끌어올립니다. 생각이 많아질수록 몸이 쉽게 피로해질 수 있으므로 일정한 수면 시간과 가벼운 유산소 운동이 큰 도움이 됩니다.`
          : "집중력이 높은 만큼 신경계 피로가 누적되기 쉬우므로, 의식적인 휴식 루틴을 만드는 것이 중요합니다.",
        astrology
          ? `점성술의 ${ELEMENT_KO[astrology.dominantElement]} 에너지가 강하게 작용하므로, 답답할 때는 환경을 환기하거나 새로운 배움·산책으로 기분을 전환하면 막혔던 일의 실마리가 의외로 쉽게 풀립니다.`
          : "주변 공간을 정돈하고 규칙적인 생활 리듬을 유지하는 것만으로도 불필요한 소모를 줄이고 좋은 운을 불러들일 수 있습니다.",
      ].join(" "),
      checkpoints: [
        "컨디션 관리: 늦은 밤 과도한 생각·디지털 기기 사용을 줄이고 수면 골든타임 확보",
        sd ? `오행 보완 습관: ${sd.yongText}·${sd.heeText} 기운을 돕는 규칙적인 운동과 정돈된 업무 공간 유지` : "일상 개운 습관: 주 3회 이상 가벼운 땀을 내는 유산소 운동과 공간 정리",
        "스트레스 해소: 혼자 끌어안기보다 산책·독서·취미 활동으로 머릿속 긴장 비우기",
      ],
      advice: sd?.yongEl
        ? `일상에서 ${SAJU_EL_PLAIN[sd.yongEl]}과 관련된 취미·색상·공간을 가까이하면 심리적 안정과 운의 순환에 도움이 됩니다.`
        : "하루 20분이라도 스마트폰과 업무에서 완전히 벗어나는 온전한 휴식 시간을 확보해 보세요.",
    },
    {
      category: "시기 · 10년 흐름",
      heading: "현재 대운의 위치와 향후 10년 핵심 전략",
      oneLiner: currentDaeun
        ? `현재 ${currentDaeun.pillarLabel} 대운(${currentDaeun.startAge}–${currentDaeun.endAge}세)의 흐름 위에서 내실을 다지며 도약을 준비하는 시기입니다.`
        : "단기적인 조급함을 내려놓고 상승의 파도가 오는 시기에 맞춰 힘을 싣는 전략이 필요합니다.",
      body: flow
        ? `${
            currentDaeun
              ? `지금 지나고 있는 ${currentDaeun.pillarLabel} 대운은 인생의 큰 무대와 방향성을 결정짓는 중요한 10년 구간입니다. `
              : ""
          }${flow.summary} 향후 10년간 상승 기운이 강한 ${flow.toneCounts.rise}년 동안에는 새로운 도전과 확장에 적극적으로 나서고, 주의가 필요한 ${flow.toneCounts.caution}년 동안에는 무리한 확장 대신 기존 성과를 지키며 실력을 비축하는 완급 조절이 핵심입니다.`
        : "매년 바뀌는 세운의 흐름에 맞춰 확장할 시기와 내실을 다질 시기를 구분해 움직이면 큰 기복 없이 목표에 도달할 수 있습니다.",
      checkpoints: [
        currentDaeun ? `현재 대운 환경: ${currentDaeun.pillarLabel} 대운 (${currentDaeun.startAge}–${currentDaeun.endAge}세)` : "대운 흐름: 장기적인 실력 축적과 기반 확장의 시기",
        flow ? `향후 10년 리듬: 상승 ${flow.toneCounts.rise}년 · 안정 ${flow.toneCounts.steady}년 · 주의 ${flow.toneCounts.caution}년` : "10년 리듬: 상승기에 확장하고 주의기에 내실을 다지는 전략",
        "핵심 타이밍 원칙: 상승기에는 신규 프로젝트·이직·투자를 추진하고, 주의기에는 계약·지출 점검 우선",
      ],
      advice: flow?.highlights[0]
        ? `특히 ${flow.highlights[0]} 흐름을 염두에 두고, 중요한 계약이나 진로 결정은 컨디션과 운이 상승하는 해에 집중 배치하세요.`
        : "지금 당장 모든 결과를 내려고 서두르기보다, 1~2년 뒤 찾아올 결정적 기회를 잡을 준비를 차근차근 해두세요.",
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
    ? `${info.name}님의 인생 총평 — ${sd.isStrong ? "자기 확신으로 길을 여는 전략가형" : "상황을 읽고 기회를 잡는 통찰가형"}`
    : `${info.name}님의 동서양 통합 인생 풀이`;

  const summary = [
    `${info.name}님은 타고난 판단력과 자신만의 기준을 바탕으로 삶의 방향을 스스로 개척해 나가는 에너지를 지녔습니다.`,
    sd
      ? `사주의 ${sd.dayPillar}일주·${sd.patternText} 기질이 현실적인 실행력을 뒷받침하고, ${sd.yongText}과 ${sd.heeText}의 기운이 더해질 때 직업과 재물 모두에서 안정적인 결실을 거둡니다.`
      : null,
    astrology
      ? `내면의 섬세한 감수성(${astrology.moonSign})과 목표 의식(${astrology.sunSign})이 조화를 이루며, 시간이 흐를수록 깊은 신뢰와 전문성을 쌓아가는 대기만성형 흐름을 보입니다.`
      : null,
  ]
    .filter(Boolean)
    .join(" ");

  return {
    kind: "personal",
    sourceMode: "rule",
    title,
    summary,
    keywords: [...new Set(keywords)].slice(0, 5),
    snapshots,
    sections,
    details: sections.map((s) => ({ heading: s.heading, body: s.body })),
    evidence,
  };
}

function buildDestinyOverview(
  subject: SynthesisSubjectInput,
  destiny: DestinyAnalysisResult | null,
): OverviewSynthesisResult {
  const { info, saju, ziwei, astrology } = subject;
  const sd = digestSaju(saju);
  const topWin = destiny?.topGoldenWindows[0];
  const topPlace = destiny?.meetingChannels[0];
  const secondPlace = destiny?.meetingChannels[1];

  const keywords: string[] = [];
  if (destiny) {
    keywords.push(`인연 지수 ${destiny.entryScore}점`);
    if (topWin) keywords.push(`최우선 시기 ${topWin.label}`);
    if (topPlace) keywords.push(topPlace.title.split("·")[0]?.trim() ?? topPlace.title);
  }
  if (sd) keywords.push(`${sd.dayPillar}일주`);
  if (astrology) keywords.push(`${astrology.moonSign.replace(/^.\s/, "")} 감성`);

  const snapshots: SystemSnapshotCard[] = [
    {
      system: "사주팔자",
      hanja: "四柱",
      badge: destiny ? `인연 ${destiny.entryScore}점 · ${destiny.spouseStarLabel}` : "인연 분석",
      title: sd ? `${sd.dayPillar}일주 · 배우자성 ${destiny?.spouseStarElementKo ?? ""}` : "사주 인연 구조",
      body: destiny?.summary ?? "배우자궁 합동과 배우자성 유입 시기를 기준으로 인연 진입 확률을 계산했습니다.",
    },
    {
      system: "자미두수",
      hanja: "紫微",
      badge: destiny?.ziweiIncluded ? "부처궁 · 천이궁 반영" : "출생시간 필요",
      title: ziwei ? `${ziwei.mingGongBranch}궁 명궁 · 부처궁 교차` : "시진 미상으로 생략",
      body: ziwei
        ? "부처궁과 대외 활동을 뜻하는 천이궁 성요를 교차해 새로운 인연이 닿는 환경과 분위기를 진단했습니다."
        : "출생시간 미상 시 자미두수 명반은 추측 없이 생략하고 사주·점성술 확정치로 산출했습니다.",
    },
    {
      system: "서양 점성술",
      hanja: "星",
      badge: astrology ? `${astrology.sunSign} · ${astrology.moonSign}` : "천궁도 분석",
      title: astrology ? `${ELEMENT_KO[astrology.dominantElement]} 원소 기반 애정 코드` : "천궁도 미확정",
      body: astrology
        ? "금성과 화성, 달 별자리 배치를 분석해 매력이 가장 잘 드러나는 공간과 끌리는 상대 유형을 도출했습니다."
        : "천궁도 확정치를 바탕으로 호감이 형성되는 환경을 분석합니다.",
    },
  ];

  const sections: RichOverviewSection[] = [
    {
      category: "인연 · 총평",
      heading: "앞으로 1년, 솔로 탈출과 새로운 인연이 들어올 전체 흐름",
      oneLiner: destiny
        ? `${info.name}님의 향후 1년 인연 진입 지수는 ${destiny.entryScore}점(${destiny.grade})입니다.`
        : "새로운 인연이 자연스럽게 들어오는 시기와 공간을 정확히 겨냥하는 전략이 핵심입니다.",
      body: [
        destiny?.summary ?? `${info.name}님은 앞으로 새로운 인연 접점이 열리며 관계의 전환점을 맞이할 흐름에 놓여 있습니다.`,
        sd
          ? `사주상 ${sd.dayPillar}일주의 기질과 배우자성(${destiny?.spouseStarElementKo ?? ""})의 순환을 보면, 우연한 만남을 막연히 기다리기보다 운이 열리는 시기에 내 매력이 드러나는 공간으로 움직일 때 성사 속도가 배로 빨라집니다.`
          : "본인의 매력이 가장 자연스럽게 드러나는 환경에 발을 들일수록 좋은 인연이 빠르게 연결됩니다.",
      ].join(" "),
      checkpoints: [
        destiny ? `종합 인연 지수: ${destiny.entryScore}점 (${destiny.grade})` : "종합 인연 지수: 상승 흐름 진입",
        topWin ? `최우선 진입 시기: ${topWin.label} (${topWin.monthPillar})` : "최우선 진입 시기: 배우자궁 합동 월운",
        topPlace ? `최우선 만남 장소: ${topPlace.title} (${topPlace.probability}%)` : "최우선 만남 장소: 일상·취향 기반 접점",
      ],
      advice: topWin
        ? `${topWin.label} 전후를 핵심 타깃 시기로 잡고, 그 1~2개월 전부터 외모·일상 컨디션과 모임 일정을 미리 열어두세요.`
        : "지금부터 생활 동선에 새로운 사람과 자연스럽게 마주칠 수 있는 루틴을 최소 1개 이상 추가해 보세요.",
    },
    {
      category: "시기 · 골든타임",
      heading: "언제 인연이 들어올 확률이 가장 높을까? (12개월 · 3년 타이밍)",
      oneLiner: topWin
        ? `가장 확률이 높은 인연 골든타임은 ${topWin.label}(${topWin.monthPillar}, ${topWin.score}점)입니다.`
        : "배우자궁이 합으로 열리고 도화 기운이 들어오는 달이 최고의 만남 타이밍입니다.",
      body: [
        destiny
          ? `향후 12개월 월운을 정밀 스캔한 결과 ${destiny.topGoldenWindows
              .map((w) => `${w.label}(${w.monthPillar}, ${w.score}점)`)
              .join(", ")} 세 구간에 배우자궁 합동·배우자성 유입·도화 기운이 집중됩니다.`
          : "다가오는 상승 월운에 소개팅과 외부 모임을 집중 배치하면 호감이 연애로 이어질 가능성이 크게 높아집니다.",
        destiny?.yearlyOutlook.length
          ? `중장기 3년 흐름으로 보면 ${destiny.yearlyOutlook
              .map((y) => `${y.year}년(${y.yearPillar}, ${y.score}점)`)
              .join(" → ")} 순으로 인연의 문이 열리므로, 상승 연도와 골든타임 월이 겹치는 시기를 놓치지 않는 것이 중요합니다.`
          : "연도별 세운의 리듬과 월운이 맞물리는 구간에 적극적으로 움직이면 오래가는 인연을 만날 수 있습니다.",
      ].join(" "),
      checkpoints: [
        topWin ? `1순위 골든타임: ${topWin.label} (${topWin.monthPillar}) — ${topWin.reasons[0]}` : "1순위 시기: 배우자궁 합동 월운",
        destiny?.topGoldenWindows[1]
          ? `2순위 유력 시기: ${destiny.topGoldenWindows[1].label} (${destiny.topGoldenWindows[1].monthPillar}) — ${destiny.topGoldenWindows[1].score}점`
          : "2순위 시기: 배우자성 유입 월운",
        destiny?.cautionWindows[0]
          ? `신중 검증 시기: ${destiny.cautionWindows.map((w) => w.label).join(", ")} (충·형 파동 주의)`
          : "타이밍 원칙: 상승기에 만남 일정을 집중 배치하고 평온기에는 친밀도 다지기",
      ],
      advice: "골든타임 달에는 귀찮더라도 들어오는 소개팅·모임 초대를 거절하지 말고 최소 2~3번 이상 새로운 자리에 얼굴을 비추세요.",
    },
    {
      category: "장소 · 만남 경로",
      heading: "어디서 만날 확률이 가장 높을까? (공간 · 경로 집중 분석)",
      oneLiner: topPlace
        ? `'${topPlace.title}'(${topPlace.probability}%)과 '${secondPlace?.title ?? "취향 기반 접점"}'에서 만날 확률이 가장 높습니다.`
        : "본인의 생활 방식과 오행 기운이 자연스럽게 살아나는 공간에서 인연이 시작됩니다.",
      body: [
        topPlace
          ? `사주의 배우자성 위치·오행과 점성술 배치를 교차해 보면 1순위 경로는 '${topPlace.title}'(${topPlace.probability}%)입니다. 구체적으로는 ${topPlace.places.join(", ")} 같은 공간에서 자연스럽게 대화가 트일 확률이 매우 높습니다. ${topPlace.basis}`
          : "일상 속에서 자연스럽게 공통 관심사를 나눌 수 있는 공간이 가장 좋은 만남의 무대가 됩니다.",
        secondPlace
          ? `2순위로는 '${secondPlace.title}'(${secondPlace.probability}%) 경로가 강하게 열려 있으며(${secondPlace.places.join(", ")}), 두 경로를 병행하면 집-직장 반복 패턴을 깨고 훨씬 빠르게 결이 맞는 상대를 만날 수 있습니다.`
          : "한 가지 방식만 고집하기보다 지인 소개와 관심사 모임을 병행할 때 인연 유입 속도가 빨라집니다.",
      ].join(" "),
      checkpoints: [
        topPlace ? `1순위 경로(${topPlace.probability}%): ${topPlace.title} — ${topPlace.places.join(", ")}` : "1순위 경로: 일상·전문 네트워크",
        secondPlace ? `2순위 경로(${secondPlace.probability}%): ${secondPlace.title} — ${secondPlace.places.join(", ")}` : "2순위 경로: 지인 소개·모임",
        destiny?.meetingChannels[2]
          ? `3순위 경로(${destiny.meetingChannels[2].probability}%): ${destiny.meetingChannels[2].title}`
          : "확장 전략: 일회성 자리보다 2회 이상 자연스럽게 마주치는 공간 유리",
      ],
      advice: topPlace?.actionTip ?? "이번 달 안에 1순위 추천 경로에 해당하는 모임이나 소개 일정을 딱 하나만 먼저 잡아보세요.",
    },
    {
      category: "상대 · 인연 유형",
      heading: "앞으로 다가올 가능성이 높은 인연의 성격과 분위기",
      oneLiner: destiny?.partnerProfile.headline ?? "대화가 편안하게 통하고 서로의 삶의 태도를 존중해 주는 성숙한 인연입니다.",
      body: [
        destiny?.partnerProfile.vibeSummary ??
          "처음부터 과하게 꾸미기보다 진정성 있는 태도로 다가오는 사람과 깊은 신뢰를 쌓게 됩니다.",
        destiny?.partnerProfile.traits.join(" ") ??
          "서로의 개인 영역을 인정해 주면서도 중요한 순간에는 든든하게 곁을 지켜주는 파트너와 인연이 깊습니다.",
      ].join(" "),
      checkpoints: [
        destiny?.partnerProfile.traits[0] ?? "성향: 자기 일과 일상에 성실하며 대화가 통하는 타입",
        destiny?.partnerProfile.traits[1] ?? "관계 방식: 가벼운 썸보다 진지하고 오래가는 연애 선호",
        destiny?.partnerProfile.traits[2] ?? "어울리는 분야: 본인의 부족한 오행을 자연스럽게 채워주는 직군·기질",
      ],
      advice: "첫눈에 강렬하게 자극적인 사람보다, 두 번째 만났을 때 마음이 한결 편안해지고 대화가 술술 풀리는 상대에게 기회를 주세요.",
    },
    {
      category: "매력 · 어필 포인트",
      heading: "이성이 나에게 반하는 결정적 매력과 첫인상 관리법",
      oneLiner: sd?.isStrong
        ? "자기 일에 몰입할 때 나오는 단단한 자신감과 차분한 여유가 가장 큰 매력 포인트입니다."
        : "상대의 말을 섬세하게 경청하고 분위기를 부드럽게 만드는 따뜻한 센스가 가장 큰 매력입니다.",
      body: [
        astrology
          ? `${info.name}님은 ${astrology.sunSign}의 선명한 개성과 ${astrology.moonSign}의 섬세한 감수성을 함께 지니고 있어, 억지로 분위기를 띄우려 애쓰지 않아도 진솔한 대화를 나눌 때 상대가 자연스럽게 호감을 느낍니다.`
          : "과장된 어필보다 본인의 취향과 생각을 차분하게 풀어낼 때 상대방이 깊은 매력을 느낍니다.",
        sd?.yongEl
          ? `특히 스타일링이나 데이트 장소 선택 시 ${SAJU_EL_PLAIN[sd.yongEl]} 이미지를 살짝 살려주면 첫인상의 호감도와 신뢰감이 한층 높아집니다.`
          : "단정하면서도 본인의 취향이 느껴지는 깔끔한 스타일링과 여유 있는 대화 속도가 좋은 인상을 남깁니다.",
      ].join(" "),
      checkpoints: [
        "결정적 매력: 진심 어린 경청과 자기만의 취향·기준이 느껴지는 안정된 태도",
        "피해야 할 실수: 첫 만남에서 방어적으로 선을 긋거나 반대로 지나치게 빠르게 미래를 재촉하는 태도",
        "호감 상승 팁: 상대방의 이야기 중 인상 깊었던 디테일을 기억해 다음 대화에서 자연스럽게 언급하기",
      ],
      advice: "새로운 사람을 만날 때는 '이 사람이 내 이상형일까?' 평가하기보다, 2시간 동안 즐거운 대화를 나눈다는 가벼운 마음으로 임해 보세요.",
    },
    {
      category: "행동 · 인연 전략",
      heading: "좋은 인연을 실제 연애로 연결하는 현실 실천 플랜",
      oneLiner: "타이밍(언제)과 공간(어디서)이 맞물릴 때 작은 호감 표현 하나가 연애의 시작점이 됩니다.",
      body: [
        "아무리 강한 인연운이 들어와도 집과 직장만 오가며 새로운 접점을 차단하거나, 호감이 생겼는데도 상대가 먼저 다가오기만을 기다리면 좋은 기회가 스쳐 지나가기 쉽습니다.",
        "다가오는 골든타임에 맞춰 추천 만남 경로 1~2곳에 발을 들이고, 괜찮은 사람이 나타났을 때는 '오늘 대화 즐거웠다, 다음에 커피 한잔 더 하자'처럼 부담 없는 애프터 신호를 먼저 건네는 것만으로도 연애 성사율이 크게 달라집니다.",
      ].join(" "),
      checkpoints: [
        "1단계 (준비): 상승 월운 전 프로필·일상 루틴 정돈 및 지인에게 솔로 의사 가볍게 공유",
        "2단계 (노출): 1·2순위 추천 경로에 월 2회 이상 참여해 자연스러운 접점 확보",
        "3단계 (연결): 대화가 편한 상대에게는 3일 이내 가벼운 후속 연락으로 호감 신호 전달",
      ],
      advice: "완벽한 조건의 사람을 한 번에 찾으려 하기보다, 편안하게 웃을 수 있는 사람과 3번은 만나본 뒤 마음을 결정해 보세요.",
    },
  ];

  const evidence: AnalysisEvidence[] = [
    ...(destiny
      ? [
          {
            label: "향후 1년 인연 진입 지수",
            value: `${destiny.entryScore}점 / 100점`,
            note: destiny.grade,
          },
          {
            label: "최우선 인연 골든타임",
            value: topWin ? `${topWin.label} (${topWin.monthPillar})` : "월운 흐름 참고",
            note: topWin?.tags.join(" · ") || topWin?.reasons[0],
          },
          {
            label: "확률 1위 만남 경로",
            value: topPlace ? `${topPlace.title} (${topPlace.probability}%)` : "일상 접점 확장",
            note: topPlace?.places.slice(0, 2).join(" · "),
          },
        ]
      : []),
    ...(sd
      ? [
          { label: "사주 일주 · 배우자성", value: `${sd.dayPillar}일주 · ${destiny?.spouseStarLabel ?? ""}`, note: `오행 ${destiny?.spouseStarElementKo ?? ""}` },
        ]
      : []),
    ...(astrology
      ? [
          {
            label: "애정 · 정서 별자리",
            value: `태양 ${astrology.sunSign} · 달 ${astrology.moonSign}`,
            note: astrology.placements.find((p) => p.id === "venus")
              ? `금성 ${astrology.placements.find((p) => p.id === "venus")?.sign}`
              : undefined,
          },
        ]
      : []),
  ];

  const title = destiny
    ? `${info.name}님의 솔로 인연운 리포트 — ${destiny.grade} (${destiny.entryScore}점)`
    : `${info.name}님의 솔로 인연운 심층 리포트`;

  const summary =
    destiny?.summary ??
    `${info.name}님에게 새로운 인연이 들어올 유력 시기와 확률 높은 만남 장소·경로, 다가올 상대의 특징을 종합 분석한 솔로 전용 인연 리포트입니다.`;

  return {
    kind: "destiny",
    sourceMode: "rule",
    title,
    summary,
    keywords: [...new Set(keywords)].slice(0, 5),
    snapshots,
    sections,
    details: sections.map((s) => ({ heading: s.heading, body: s.body })),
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
    keywords.push(`종합 궁합 ${compatibility.score}점`, compatibility.grade.split("·")[0]?.trim() ?? compatibility.grade);
  }
  if (sdA && sdB) keywords.push(`${sdA.dayPillar} × ${sdB.dayPillar}`);
  if (flow) keywords.push(`공동 상승기 ${flow.toneCounts.rise}년`);

  const snapshots: SystemSnapshotCard[] = [
    {
      system: "사주팔자",
      hanja: "四柱",
      badge: compatibility ? `종합 ${compatibility.score}점 · ${compatibility.grade}` : "명식 비교",
      title: sdA && sdB ? `${sdA.dayPillar}일주 × ${sdB.dayPillar}일주` : "사주 교차 분석",
      body: compatibility
        ? compatibility.summary
        : "두 사람의 일주와 오행 보완 관계를 기준으로 관계 구조를 분석합니다.",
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
          : "출생시간 미상 포함",
      body:
        first.ziwei && second.ziwei
          ? `${first.info.name}님과 ${second.info.name}님의 명궁과 부처궁 성요가 서로의 배우자상과 가치관에 어떤 영향을 주는지 보여줍니다.`
          : "두 분 모두 출생시간이 입력되었을 때 자미두수 쌍방 명반 비교가 제공됩니다.",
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
          ? `두 사람의 달 별자리(${first.astrology.moonSign} · ${second.astrology.moonSign})와 금성 배치가 정서적 교감의 온도를 결정합니다.`
          : "출생 천궁도를 기준으로 두 사람의 정서 리듬을 비교합니다.",
    },
  ];

  const sections: RichOverviewSection[] = [
    {
      category: "인연 · 총평",
      heading: "두 사람이 만났을 때 만들어지는 전체 시너지",
      oneLiner: compatibility
        ? `종합 궁합 ${compatibility.score}점(${compatibility.grade})으로, 서로의 부족한 면을 채워주며 성장하는 인연입니다.`
        : "서로 다른 매력이 자연스럽게 어우러지며 깊은 유대감을 형성하는 관계입니다.",
      body: [
        compatibility
          ? `${compatibility.summary} 처음 만났을 때 느끼는 호감뿐 아니라 시간이 지날수록 서로의 생활 리듬과 가치관이 맞물리는 힘이 큽니다.`
          : `${first.info.name}님과 ${second.info.name}님은 각자의 개성을 유지하면서도 함께 있을 때 안정감을 느끼는 조합입니다.`,
        sdA && sdB
          ? `특히 ${first.info.name}님에게 필요한 ${sdA.yongText} 기운과 ${second.info.name}님에게 필요한 ${sdB.yongText} 기운이 서로의 일상과 태도 속에서 자연스럽게 보완될 때 관계의 만족도가 한층 높아집니다.`
          : "서로의 강점을 인정하고 응원해 줄수록 두 사람 모두 개인적인 성취와 관계의 안정을 동시에 얻을 수 있습니다.",
      ].join(" "),
      checkpoints: [
        compatibility ? `종합 시너지: ${compatibility.score}점 (${compatibility.grade})` : "종합 시너지: 상호 보완적 동반자 구조",
        "관계의 핵심 동력: 시간이 지날수록 신뢰와 생활 호흡이 단단해지는 장기 안정형",
        "주의할 점: 익숙해질수록 고마움과 애정 표현을 생략하지 않도록 의식적인 표현 유지",
      ],
      advice: "상대를 내 방식대로 바꾸려 하기보다, 서로 다른 기질이 우리 관계의 균형을 잡아주는 장점이라고 바라보세요.",
    },
    {
      category: "성격 · 가치관",
      heading: "일상에서 잘 맞는 호흡과 서로 다르게 느끼는 지점",
      oneLiner: "핵심 목표와 신뢰 기준은 닮아 있지만, 문제를 풀어나가는 속도에서 차이가 나타날 수 있습니다.",
      body: [
        sdA && sdB
          ? `${first.info.name}님(${sdA.strengthText})과 ${second.info.name}님(${sdB.strengthText})은 각자 세상을 바라보는 시선과 결단 방식에 고유한 색깔이 있습니다. 중요한 인생의 방향에서는 의기투합이 잘 되지만, 사소한 일상 습관이나 우선순위에서는 서로 다른 템포를 보일 수 있습니다.`
          : "큰 방향성에서는 공감대가 잘 형성되지만, 표현 방식과 처리 속도에서 미세한 온도 차가 생길 수 있습니다.",
        first.astrology && second.astrology
          ? `점성술의 정서 코드(${first.astrology.moonSign} × ${second.astrology.moonSign})를 보면, 감정을 표현하고 위로받는 방식만 서로 이해해 주면 불필요한 오해 없이 편안한 동반자 관계를 이어갈 수 있습니다.`
          : "상대의 말투나 침묵을 오해하기보다 그 이면의 배려를 먼저 읽어주면 훨씬 부드러운 소통이 가능합니다.",
      ].join(" "),
      checkpoints: [
        "공통 분모: 신의와 책임을 중시하며 가벼운 관계보다 진지한 미래를 함께 그리는 태도",
        "속도 차이: 한쪽이 결론을 빠르게 내릴 때 다른 한쪽은 충분히 생각할 시간이 필요할 수 있음",
        "소통 팁: 결론만 통보하기보다 그 결정을 내리기까지의 과정과 마음을 함께 공유하기",
      ],
      advice: "중요한 약속이나 생활 규칙은 당연하게 여기지 말고, 편안한 분위기에서 미리 대화로 기준을 맞춰 두세요.",
    },
    {
      category: "연애 · 애정운",
      heading: "두 사람의 연애 온도와 설렘을 지키는 비결",
      oneLiner: "시간이 흐를수록 신뢰와 정이 깊어지는 진국형 연애 궁합입니다.",
      body: [
        compatibility?.highlights[0]
          ? `두 사람 연애의 가장 큰 강점은 '${compatibility.highlights[0]}'에 있습니다. 화려한 이벤트보다 함께 맛있는 식사를 나누고 소소한 일상을 공유할 때 애정이 가장 단단해집니다.`
          : "서로에게 진심을 다하는 태도가 바탕이 되어, 만날수록 마음의 안정감이 커지는 연애를 이어갑니다.",
        "연애 기간이 길어질수록 익숙함에 기대어 고마움이나 애정 표현을 줄이기 쉬우므로, 의식적으로 칭찬과 스킨십, 둘만의 데이트 시간을 유지하는 것이 관계의 설렘을 오래 지켜줍니다.",
      ].join(" "),
      checkpoints: [
        "애정 충전 방식: 소소한 일상 공유, 함께하는 식사와 여행, 진심 어린 격려 한마디",
        "설렘 유지법: 바쁜 시기일수록 휴대폰을 내려놓고 온전히 서로에게 집중하는 시간 확보",
        "주의 패턴: 서운함을 혼자 추측하며 쌓아두다가 한꺼번에 감정을 터뜨리는 상황 경계",
      ],
      advice: "바쁜 일상 속에서도 주 1회 이상은 서로에게만 온전히 집중하는 대화 시간을 만들어 보세요.",
    },
    {
      category: "재물 · 미래설계",
      heading: "현실적인 생활 궁합과 함께 그리는 미래",
      oneLiner: "현실 감각과 책임감이 조화를 이루어 결혼이나 공동 목표를 추진할 때 시너지가 납니다.",
      body: [
        "두 사람이 함께 미래를 계획할 때는 한쪽이 큰 그림과 추진력을 맡고, 다른 한쪽이 세밀한 점검과 안정을 뒷받침하는 역할 분담이 자연스럽게 이루어집니다.",
        "재정 관리나 주거·진로 같은 현실적인 문제에서도 각자의 강점을 살려 역할을 나누면 시행착오를 줄이고 안정적인 기반을 다질 수 있습니다.",
      ].join(" "),
      checkpoints: [
        "역할 분담: 추진력과 실행력, 그리고 세밀한 리스크 점검이 자연스럽게 조화를 이루는 구조",
        "공동 재정: 각자의 자율 소비 영역은 존중하되 공동 저축·투자 목표는 투명하게 공유",
        "장기 전망: 결혼·주거·사업 등 현실적인 기반을 함께 다질수록 결속력이 더욱 강해짐",
      ],
      advice: "공동의 목표(여행, 저축, 결혼, 사업 등)를 구체적인 숫자와 일정으로 함께 세워 보면 결속력이 훨씬 강해집니다.",
    },
    {
      category: "갈등 · 조율법",
      heading: "다툼이 생기는 결정적 이유와 현명한 화해 코드",
      oneLiner: compatibility?.cautions[0]
        ? `함께 조율해야 할 핵심 포인트는 '${compatibility.cautions[0]}'입니다.`
        : "서운함을 쌓아두지 않고 감정이 격해지기 전에 차분히 대화하는 것이 핵심입니다.",
      body: [
        "갈등의 대부분은 악의가 있어서가 아니라, '내가 이만큼 배려했으니 상대도 알아주겠지'라고 기대하는 지점이 서로 다르기 때문에 발생합니다.",
        "의견이 부딪힐 때 누가 옳고 그른지를 따지기보다, 지금 상대가 어떤 감정 때문에 예민해졌는지를 먼저 인정해 주면 대화가 훨씬 빠르게 풀립니다.",
      ].join(" "),
      checkpoints: [
        "갈등 원인: 배려의 방식과 표현 온도가 달라서 생기는 사소한 오해의 누적",
        "금기 행동: 감정이 격앙된 상태에서 과거의 서운함까지 한꺼번에 꺼내어 따지는 태도",
        "빠른 화해 공식: 15분 호흡 정리 → 사실이 아닌 내 감정 먼저 전달 → 다음 약속 정하기",
      ],
      advice: "감정이 올라올 때는 15분 정도 숨을 고른 뒤, '네가 ~해서 서운했어' 대신 '나는 ~할 때 조금 속상했어'라고 말해 보세요.",
    },
    {
      category: "시기 · 10년 흐름",
      heading: "향후 10년 두 사람의 공동 관계 운세 흐름",
      oneLiner: flow
        ? `향후 10년 중 상승 기운이 강한 ${flow.toneCounts.rise}년을 잘 활용하면 관계가 한 단계 도약합니다.`
        : "서로의 대운과 세운 흐름을 살피며 중요한 결정을 함께 조율해 나가는 시기입니다.",
      body: flow
        ? `${flow.summary} 두 사람의 운세 리듬이 함께 올라가는 시기에는 결혼·이사·새로운 도전을 추진하기 좋으며, 한쪽의 운이 잠시 숨을 고르는 시기에는 다른 한쪽이 든든한 버팀목이 되어줄 때 인연이 더욱 단단해집니다.`
        : "각자의 개인 운세가 바쁘게 움직이는 시기에도 서로의 변화를 응원해 주면 위기가 오히려 관계를 깊게 만드는 계기가 됩니다.",
      checkpoints: [
        flow ? `공동 10년 리듬: 상승 ${flow.toneCounts.rise}년 · 안정 ${flow.toneCounts.steady}년 · 주의 ${flow.toneCounts.caution}년` : "10년 흐름: 서로의 운세 주기가 교차하며 상호 보완하는 구조",
        "도약 시기 활용: 두 사람의 상승기가 겹치는 해에 결혼·이사·공동 프로젝트 적극 추진",
        "주의 시기 대처: 한쪽이 바쁘거나 예민한 해에는 무리한 요구보다 정서적 지지 우선",
      ],
      advice: flow?.highlights[0]
        ? `${flow.highlights[0]} 흐름을 참고해, 두 사람의 중요한 기념일이나 진로·결혼 계획을 상승기에 맞춰 준비해 보세요.`
        : "매년 초 두 사람이 함께 이루고 싶은 버킷리스트 3가지를 정해 공유해 보세요.",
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
    ? `${first.info.name} × ${second.info.name} 인연 리포트 — ${compatibility.grade} (${compatibility.score}점)`
    : `${first.info.name} × ${second.info.name} 두 사람의 통합 인연 리포트`;

  const summary =
    compatibility?.summary ??
    `${first.info.name}님과 ${second.info.name}님의 타고난 기질, 연애 온도, 현실적인 미래 설계와 향후 10년 관계 흐름을 알기 쉽게 정리한 종합 인연 풀이입니다.`;

  return {
    kind: "couple",
    sourceMode: "rule",
    title,
    summary,
    keywords: [...new Set(keywords)].slice(0, 5),
    snapshots,
    sections,
    details: sections.map((s) => ({ heading: s.heading, body: s.body })),
    evidence,
  };
}

function buildReunionOverview(
  first: SynthesisSubjectInput,
  second: SynthesisSubjectInput,
  compatibility: SajuCompatibilityResult | null,
  flow: SajuFlowResult | null,
  reunion: ReunionAnalysisResult | null,
): OverviewSynthesisResult {
  const sdA = digestSaju(first.saju);
  const sdB = digestSaju(second.saju);
  const topWin = reunion?.topGoldenWindows[0];
  const init = reunion?.partnerInitiation;

  const keywords: string[] = [];
  if (reunion) {
    keywords.push(`재회 지수 ${reunion.reunionScore}점`);
    if (init) keywords.push(`상대 선연락 ${init.probability}%`);
    keywords.push(`현재 ${reunion.contactStatusLabel}`);
    if (topWin) keywords.push(`골든타임 ${topWin.label}`);
  }
  if (sdA && sdB) keywords.push(`${sdA.dayPillar} × ${sdB.dayPillar}`);

  const snapshots: SystemSnapshotCard[] = [
    {
      system: "사주팔자",
      hanja: "四柱",
      badge: reunion ? `재회 ${reunion.reunionScore}점 · 선연락 ${init?.probability ?? 0}%` : "재회 분석",
      title: sdA && sdB ? `${sdA.dayPillar}일주 × ${sdB.dayPillar}일주` : "사주 재회 교차",
      body: reunion?.summary ?? "두 사람의 원국 결속력과 향후 월운·세운 흐름을 종합했습니다.",
    },
    {
      system: "자미두수",
      hanja: "紫微",
      badge: reunion?.ziweiIncluded ? "부처궁 쌍방 교차 반영" : "출생시간 미상 포함",
      title:
        first.ziwei && second.ziwei
          ? `${first.ziwei.mingGongBranch}궁 × ${second.ziwei.mingGongBranch}궁 명궁`
          : "명반 비교 생략",
      body:
        first.ziwei && second.ziwei
          ? "두 사람의 부처궁과 복덕궁 성요를 교차해 이별 후 정서적 미련과 재결합 시 심리 온도를 살폈습니다."
          : "출생시간 미상이 포함되어 자미두수 쌍방 비교는 추측 없이 생략했습니다.",
    },
    {
      system: "서양 점성술",
      hanja: "星",
      badge:
        first.astrology && second.astrology
          ? `${first.astrology.moonSign} × ${second.astrology.moonSign}`
          : "정서 리듬 비교",
      title:
        first.astrology && second.astrology
          ? `${ELEMENT_KO[first.astrology.dominantElement]} × ${ELEMENT_KO[second.astrology.dominantElement]}`
          : "원소 조합",
      body:
        first.astrology && second.astrology
          ? "두 사람의 달 별자리와 금성 배치를 통해 이별 후 상대방이 감정을 정리하고 다시 마음을 여는 방식을 분석했습니다."
          : "천궁도 확정치를 바탕으로 두 사람의 정서적 회복 속도를 살펴봅니다.",
    },
  ];

  const sections: RichOverviewSection[] = [
    {
      category: "재회 · 총평",
      heading: "두 사람 사이에 남아 있는 인연의 힘과 재회 가능성",
      oneLiner: reunion
        ? `종합 재회 지수는 ${reunion.reunionScore}점(${reunion.grade})이며, ${second.info.name}님 쪽 선연락 가능성은 ${init?.probability ?? 0}%입니다.`
        : "두 사람의 원국 결속력과 향후 운의 흐름을 기준으로 재회 가능성을 진단합니다.",
      body: [
        reunion?.summary ??
          `${first.info.name}님과 ${second.info.name}님의 인연은 단순한 호감을 넘어 생활과 정서 깊숙이 연결된 구조입니다.`,
        sdA && sdB
          ? `사주상 ${first.info.name}님(${sdA.dayPillar}일주)과 ${second.info.name}님(${sdB.dayPillar}일주)은 각자 부족한 오행 균형과 심리적 안정감을 서로에게서 느꼈던 만큼, 헤어진 뒤에도 쉽게 지워지지 않는 정서적 잔향이 남습니다.`
          : "서로의 빈자리가 일상 속에서 불현듯 떠오르는 구조이므로, 감정 정리 기간 이후 재평가 여지가 생깁니다.",
      ].join(" "),
      checkpoints: [
        reunion ? `재회 종합 판정: ${reunion.reunionScore}점 (${reunion.grade})` : "재회 종합 판정: 인연 결속력 기반 진단",
        init ? `상대 선연락 가능성: ${init.probability}% (${init.level} · ${init.whoMovesFirst})` : "상대 발신 성향: 타이밍 조율형",
        reunion?.cautions[0] ?? "주의 지점: 성급한 감정 확인보다 냉각기와 타이밍 조율이 우선",
      ],
      advice: reunion?.contactGuidance ?? "조급함을 내려놓고 두 사람 사이의 감정 온도가 안정되는 시점을 기다려 움직이세요.",
    },
    {
      category: "상대방 · 심리",
      heading: "상대방의 내면 온도와 먼저 연락 올 가능성",
      oneLiner: init?.headline ?? `${second.info.name}님은 혼자 있는 시간에 지난 기억을 되짚는 성향이 있습니다.`,
      body: [
        init?.summary ??
          `${second.info.name}님은 이별 직후 감정적 부담을 피하기 위해 일단 거리를 두고 마음을 추스르는 방식을 택합니다.`,
        sdB
          ? `${second.info.name}님은 ${sdB.dayPillar}일주의 ${sdB.strengthText} 기질을 바탕으로 감정 기복을 겉으로 쉽게 드러내기보다 스스로 정리하려는 방어기제가 먼저 작동합니다.`
          : "상대의 자존심과 감정을 존중하며 여유를 줄수록 경계심이 풀리고 대화를 받아들일 여지가 생깁니다.",
      ].join(" "),
      checkpoints: [
        init ? `상대 선연락 확률: ${init.probability}% (${init.tendencyLabel})` : "상대 발신 성향: 신중형",
        init?.drivers[0] ? `먼저 움직일 요인: ${init.drivers[0]}` : "먼저 움직일 요인: 정서적 빈자리와 미련",
        init?.blockers[0] ? `망설이는 요인: ${init.blockers[0]}` : "망설이는 요인: 자존심과 거절에 대한 부담",
      ],
      advice: "상대의 침묵이나 차가운 반응을 곧장 완전한 무관심으로 단정 짓지 말고, 감정을 소화할 시간을 충분히 허락해 주세요.",
    },
    {
      category: "이별 · 원인",
      heading: "이별을 앞당긴 핵심 구조와 시기적 변수",
      oneLiner: reunion?.breakupDiagnosis.headline ?? "서로의 표현 방식과 감정 속도 차이가 누적되며 오해가 커졌습니다.",
      body: [
        reunion?.breakupDiagnosis.detail ??
          "이별 당시 두 사람은 서로를 향한 마음이 완전히 식어서라기보다, 반복되는 소통 피로와 기대치의 어긋남을 견디기 어려워졌을 가능성이 높습니다.",
        compatibility?.cautions[0]
          ? `특히 두 사람 원국에서 조율이 필요한 '${compatibility.cautions[0]}' 요소가 스트레스 상황에서 예민하게 반응하며 관계의 균열을 키웠을 수 있습니다.`
          : "사소한 서운함이 제때 풀리지 않고 쌓이면서 결국 감정적 소진으로 이어진 패턴을 점검해야 합니다.",
      ].join(" "),
      checkpoints: [
        reunion?.breakupDiagnosis.provided
          ? `이별 시점 진단: ${reunion.breakupDiagnosis.yearMonthLabel} (${reunion.breakupDiagnosis.pillarLabel})`
          : "이별 시점 진단: 원국 관계 패턴 중심 분석",
        "갈등 방아쇠: 각자 배려한다고 생각한 방식이 상대에게는 서운함이나 압박으로 전달된 지점",
        "핵심 과제: 누가 더 잘못했는지 따지기보다, 반복된 갈등 회로를 끊을 구체적 변화 설정",
      ],
      advice: "재회를 원한다면 '다시 잘해보자'는 약속보다, 과거에 상대를 가장 힘들게 했던 지점 한 가지를 명확히 짚고 바꿀 준비를 하세요.",
    },
    {
      category: "시기 · 골든타임",
      heading: "향후 1년·3년 재접촉 유력 시기와 주의 구간",
      oneLiner: topWin
        ? `향후 12개월 중 가장 강한 재접촉 골든타임은 ${topWin.label}(${topWin.monthPillar}, ${topWin.score}점)입니다.`
        : "운세 흐름이 부드러워지는 상승 월운에 맞춰 단계적으로 거리를 좁히는 전략이 유리합니다.",
      body: [
        reunion
          ? `향후 12개월 월운을 스캔한 결과 ${reunion.topGoldenWindows
              .map((w) => `${w.label}(${w.monthPillar})`)
              .join(", ")} 구간에 양측 배우자궁 합동과 용신 지원 기운이 집중됩니다.`
          : "양측 배우자궁이 합으로 열리는 시기에 자연스러운 연락이나 재회 계기가 만들어질 가능성이 높습니다.",
        init?.likelyMonths[0]
          ? `특히 ${second.info.name}님 쪽에서 먼저 안부를 떠올리거나 신호를 보내기 쉬운 시기는 ${init.likelyMonths
              .map((m) => `${m.label}(${m.monthPillar})`)
              .join(", ")}입니다.`
          : null,
        reunion?.cautionWindows.length
          ? `반면 ${reunion.cautionWindows.map((w) => w.label).join(", ")}처럼 충·형 기운이 스치는 달에는 감정 오해가 커지기 쉬우므로 무리한 결판이나 감정적 연락을 피하는 것이 안전합니다.`
          : "상승 월운 전까지는 조급하게 결과를 내려 하지 말고 컨디션과 일상을 단단히 다져두는 것이 유리합니다.",
      ]
        .filter(Boolean)
        .join(" "),
      checkpoints: [
        topWin ? `공동 골든타임: ${topWin.label} (${topWin.monthPillar}) — ${topWin.reasons[0]}` : "공동 골든타임: 배우자궁 합동 월운",
        init?.likelyMonths[0]
          ? `상대 발신 유력 시기: ${init.likelyMonths[0].label} (${init.likelyMonths[0].monthPillar}) — ${init.likelyMonths[0].reason}`
          : "상대 발신 유력 시기: 표현 기운 유입 월운",
        reunion?.yearlyOutlook[0]
          ? `3년 장기 흐름: ${reunion.yearlyOutlook.map((y) => `${y.year}년(${y.score}점)`).join(" → ")}`
          : "중장기 흐름: 향후 3년 세운 리듬에 맞춘 단계적 회복",
      ],
      advice: topWin
        ? `${topWin.label} 전후를 목표로 감정 정리와 자기 관리 루틴을 완성해 두면, 재접촉 시 훨씬 매력적이고 안정된 인상을 줄 수 있습니다.`
        : "좋은 타이밍이 왔을 때 바로 다가갈 수 있도록 지금부터 내 일상의 균형을 먼저 회복해 두세요.",
    },
    {
      category: "연락 · 전략",
      heading: `현재 '${reunion?.contactStatusLabel ?? "관계"}' 상태 맞춤 연락·주도권 전략`,
      oneLiner: init
        ? `${init.whoMovesFirst} 전략 — ${reunion?.contactStrategyHeadline ?? "담백한 온도 유지가 핵심입니다."}`
        : reunion?.contactStrategyHeadline ?? "상대에게 부담을 주지 않는 담백한 온도 유지가 재접촉의 핵심입니다.",
      body: [
        reunion?.contactGuidance ??
          "재접촉의 성패는 얼마나 길고 절절한 메시지를 보내느냐가 아니라, 상대가 답장할 때 심리적 압박을 느끼지 않도록 얼마나 가볍고 성숙하게 문을 여느냐에 달려 있습니다.",
        "장문의 사과문이나 '나를 아직 생각하느냐' 같은 확인성 질문은 상대의 방어기제를 즉시 자극합니다. 안부를 물을 때는 공통 관심사나 가벼운 일상 소재로 짧게 건네고, 답장 속도와 톤에 맞춰 한 박자 여유 있게 대화 온도를 높여가세요.",
      ].join(" "),
      checkpoints: [
        `주도권 판정: ${init?.whoMovesFirst ?? "쌍방 타이밍 조율형"} (상대 선연락 가능성 ${init?.probability ?? 50}%)`,
        "피해야 할 행동: 새벽 감정적 장문 연락, SNS 간접 저격, 지인을 통한 떠보기 및 우회 접촉",
        "통하는 접근법: 담백하고 짧은 안부 → 상대 반응 온도 확인 → 부담 없는 짧은 만남 제안 순",
      ],
      advice: "연락을 보내기 전 '이 메시지를 받았을 때 상대가 편하게 답장할 수 있을까?'를 한 번만 점검하고 전송하세요.",
    },
    {
      category: "재회 · 유지법",
      heading: "다시 만났을 때 같은 이별을 막는 관계 규칙",
      oneLiner: "재회는 끝이 아니라 '새로운 연애의 시작'으로 접근할 때 비로소 오래 이어집니다.",
      body: [
        "다시 만나게 되었을 때 가장 흔한 실패 원인은 과거의 서운함이나 이별 과정을 반복해서 들추거나, 예전 관계의 습관으로 곧장 돌아가는 것입니다.",
        "두 사람의 원국 구조상 서로의 자존심과 개인 영역을 존중해 주면서도, 서운함이 쌓이기 전에 짧고 솔직하게 감정을 공유하는 새로운 대화 약속을 세워 두면 이전보다 훨씬 단단한 동반자 관계로 발전할 수 있습니다.",
      ].join(" "),
      checkpoints: [
        "금기 규칙: 재회 후 다툴 때 '그래서 예전에도 헤어졌잖아'처럼 과거 이별을 무기로 꺼내지 않기",
        "소통 합의: 감정이 올라올 때 15분 휴식 후 대화하는 쿨다운 규칙 미리 정해두기",
        "장기 비전: 단순한 감정 회복을 넘어 함께 성장하는 일상 루틴과 공동 목표 만들기",
      ],
      advice: "재회에 성공한다면 첫 한 달 동안은 과거 문제를 캐묻기보다, 함께 웃고 편안한 새 기억을 쌓는 데 에너지를 집중하세요.",
    },
  ];

  const evidence: AnalysisEvidence[] = [
    ...(reunion
      ? [
          {
            label: "종합 재회 지수",
            value: `${reunion.reunionScore}점 / 100점`,
            note: `잠재력 ${reunion.bondPotentialScore}점 · 현재 ${reunion.contactStatusLabel}(${
              reunion.contactAdjustment >= 0 ? `+${reunion.contactAdjustment}` : reunion.contactAdjustment
            }점)`,
          },
          {
            label: "상대방 선연락 가능성",
            value: `${reunion.partnerInitiation.probability}% (${reunion.partnerInitiation.level})`,
            note: `${reunion.partnerInitiation.whoMovesFirst}${
              reunion.partnerInitiation.likelyMonths[0]
                ? ` · 유력 ${reunion.partnerInitiation.likelyMonths[0].label}`
                : ""
            }`,
          },
          {
            label: "최우선 재접촉 골든타임",
            value: topWin ? `${topWin.label} (${topWin.monthPillar})` : "월운 흐름 참고",
            note: topWin?.reasons[0],
          },
        ]
      : []),
    ...(reunion?.breakupDiagnosis.provided
      ? [
          {
            label: "이별 시점 운세 진단",
            value: `${reunion.breakupDiagnosis.yearMonthLabel} (${reunion.breakupDiagnosis.pillarLabel ?? ""})`,
            note: reunion.breakupDiagnosis.headline,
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
            label: "정서 별자리 조합",
            value: `달 ${first.astrology.moonSign} × ${second.astrology.moonSign}`,
            note: `태양 ${first.astrology.sunSign} × ${second.astrology.sunSign}`,
          },
        ]
      : []),
  ];

  const title = reunion
    ? `${first.info.name} × ${second.info.name} 재회 심층 리포트 — ${reunion.grade} (${reunion.reunionScore}점)`
    : `${first.info.name} × ${second.info.name} 두 사람의 재회운 통합 리포트`;

  const summary =
    reunion?.summary ??
    `${first.info.name}님과 ${second.info.name}님의 남은 인연 결속력, 이별 이후 상대의 내면 온도, 향후 12개월 재접촉 타이밍과 현실적인 재회 전략을 정리한 통합 풀이입니다.`;

  return {
    kind: "reunion",
    sourceMode: "rule",
    title,
    summary,
    keywords: [...new Set(keywords)].slice(0, 5),
    snapshots,
    sections,
    details: sections.map((s) => ({ heading: s.heading, body: s.body })),
    evidence,
  };
}

export function synthesizeOverview(
  kind: ReportKind,
  subjects: SynthesisSubjectInput[],
  compatibility: SajuCompatibilityResult | null,
  flow: SajuFlowResult | null,
  reunion: ReunionAnalysisResult | null = null,
  destiny: DestinyAnalysisResult | null = null,
): OverviewSynthesisResult | null {
  const first = subjects[0];
  if (!first) return null;

  if (kind === "destiny") {
    return buildDestinyOverview(first, destiny);
  }
  if (kind === "reunion" && subjects[1]) {
    return buildReunionOverview(first, subjects[1], compatibility, flow, reunion);
  }
  if (kind === "couple" && subjects[1]) {
    return buildCoupleOverview(first, subjects[1], compatibility, flow);
  }
  return buildPersonalOverview(first, flow);
}
