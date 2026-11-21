import type { BirthInfo, FortuneReport } from "@/lib/domain/types";

/**
 * FICTIONAL design-preview content. It is not a calculation result and must only be shown on the
 * clearly labelled sample preview (no submitted request). Never merge it into a user's report.
 */

export const sampleSubjects: [BirthInfo, BirthInfo] = [
  {
    name: "서연",
    gender: "female",
    birthDate: "1994-03-17",
    calendar: "solar",
    isLeapMonth: false,
    birthTime: "07:30",
    timeUnknown: false,
    birthPlaceId: "seoul",
  },
  {
    name: "도윤",
    gender: "male",
    birthDate: "1992-10-05",
    calendar: "solar",
    isLeapMonth: false,
    birthTime: "",
    timeUnknown: true,
    birthPlaceId: "busan",
  },
];

export const sampleReport: FortuneReport = {
  id: "sample-001",
  kind: "couple",
  createdAt: "2026-11-20",
  subjects: sampleSubjects,
  headline: "고요한 물이 단단한 나무를 키우듯, 서로를 성장시키는 인연",
  saju: {
    pillars: [
      { position: "시주", stem: "壬", branch: "辰", stemElement: "water", branchElement: "earth", tenGod: "정인" },
      { position: "일주", stem: "甲", branch: "子", stemElement: "wood", branchElement: "water", tenGod: "일원" },
      { position: "월주", stem: "丁", branch: "卯", stemElement: "fire", branchElement: "wood", tenGod: "상관" },
      { position: "연주", stem: "甲", branch: "戌", stemElement: "wood", branchElement: "earth", tenGod: "비견" },
    ],
    elements: { wood: 3, fire: 1, earth: 2, metal: 0, water: 2 },
  },
  ziwei: {
    palaces: [
      { name: "명궁", branch: "寅", stars: ["자미", "천부"], highlight: true },
      { name: "형제궁", branch: "丑", stars: ["태음"] },
      { name: "부처궁", branch: "子", stars: ["천동", "홍란"], highlight: true },
      { name: "자녀궁", branch: "亥", stars: ["무곡"] },
      { name: "재백궁", branch: "戌", stars: ["태양"] },
      { name: "질액궁", branch: "酉", stars: ["천기"] },
      { name: "천이궁", branch: "申", stars: ["칠살"] },
      { name: "노복궁", branch: "未", stars: ["천량"] },
      { name: "관록궁", branch: "午", stars: ["염정", "천상"] },
      { name: "전택궁", branch: "巳", stars: ["거문"] },
      { name: "복덕궁", branch: "辰", stars: ["탐랑", "천희"], highlight: true },
      { name: "부모궁", branch: "卯", stars: ["파군"] },
    ],
  },
  astrology: {
    placements: [
      { body: "태양", glyph: "☉", sign: "물고기자리", house: "12하우스", meaning: "섬세한 공감력과 내면의 직관" },
      { body: "달", glyph: "☽", sign: "게자리", house: "4하우스", meaning: "안정과 정서적 유대를 갈망" },
      { body: "금성", glyph: "♀", sign: "황소자리", house: "2하우스", meaning: "느리지만 깊고 오래가는 사랑" },
      { body: "화성", glyph: "♂", sign: "물병자리", house: "11하우스", meaning: "우정에서 시작되는 연애 패턴" },
      { body: "상승궁", glyph: "AC", sign: "양자리", house: "1하우스", meaning: "첫인상은 솔직하고 활기참" },
    ],
  },
  compatibility: {
    score: 87,
    dimensions: [
      { label: "정서적 교감", score: 92, comment: "말하지 않아도 감정의 결을 읽어내는 관계" },
      { label: "가치관", score: 84, comment: "삶의 우선순위가 비슷해 큰 갈등이 적음" },
      { label: "소통 방식", score: 76, comment: "표현 속도의 차이를 이해하면 더 깊어짐" },
      { label: "끌림", score: 89, comment: "서로에게 없는 기운을 채워주는 끌림" },
      { label: "장기 안정성", score: 90, comment: "시간이 지날수록 단단해지는 구조" },
    ],
  },
  flow: [
    { period: "2026 겨울", title: "마음을 확인하는 시기", description: "관계의 방향을 대화로 정리하기 좋은 때. 서두르기보다 진심을 천천히 전하세요.", tone: "steady" },
    { period: "2027 봄", title: "인연이 깊어지는 흐름", description: "목(木)의 기운이 살아나며 함께하는 계획이 구체화됩니다. 여행·가족 소개에 길한 시기.", tone: "rise" },
    { period: "2027 여름", title: "작은 오해에 주의", description: "화(火) 기운이 강해져 감정 표현이 앞설 수 있습니다. 결론보다 경청을 우선하세요.", tone: "caution" },
    { period: "2027 가을", title: "약속과 결실", description: "금성 순행과 대운의 흐름이 맞물려 결혼·동거 등 중요한 결정을 내리기 좋습니다.", tone: "rise" },
  ],
  sections: [
    {
      id: "overview",
      label: "종합 분석",
      hanja: "總",
      title: "세 가지 언어가 한목소리로 말하는 인연",
      summary:
        "사주팔자, 자미두수, 서양 점성술 모두 두 사람이 서로의 부족한 기운을 채우는 보완형 관계임을 가리킵니다. 감정의 깊이는 충분하며, 표현 방식의 차이만 이해하면 장기적으로 안정적인 관계로 발전할 가능성이 높습니다.",
      keywords: ["보완형 인연", "정서적 깊이", "장기 안정"],
      details: [
        { heading: "공통된 메시지", body: "세 체계 모두 '물이 나무를 키우는' 구조를 보여줍니다. 한 사람이 감정적 안식처가 되고, 다른 한 사람이 방향을 제시하는 관계입니다." },
        { heading: "관계의 강점", body: "신뢰와 정서적 교감이 매우 높게 나타납니다. 위기 상황에서 오히려 서로를 더 의지하게 되는 유형입니다." },
        { heading: "함께 다듬을 점", body: "한쪽은 빠르게 표현하고 다른 한쪽은 천천히 소화합니다. 대화의 속도를 맞추는 연습이 관계를 한 단계 성장시킵니다." },
      ],
      evidence: [
        { label: "사주", value: "갑목 일간 × 임수 일간", note: "수생목(水生木) 상생 관계" },
        { label: "자미두수", value: "부처궁 천동·홍란", note: "온화하고 낭만적인 배우자 인연" },
        { label: "점성술", value: "금성 트라인", note: "흙 원소 간 조화로운 각도" },
      ],
    },
    {
      id: "saju",
      label: "사주팔자",
      hanja: "四柱",
      title: "봄날의 큰 나무, 갑목(甲木) 일간",
      summary:
        "곧고 성장 지향적인 갑목 일간으로, 목(木)의 기운이 강하고 금(金)이 부족한 사주입니다. 자기 신념이 뚜렷하며 사람을 품는 그릇이 넓습니다.",
      keywords: ["갑목 일간", "목 과다", "금 부족"],
      details: [
        { heading: "타고난 성향", body: "새로운 일을 시작하는 힘과 추진력이 좋습니다. 다만 고집으로 비칠 수 있어 유연함을 기르면 대인관계가 한층 부드러워집니다." },
        { heading: "연애 성향", body: "한번 마음을 정하면 깊이 뿌리내리는 타입입니다. 상대에게 정서적 안정을 주는 수(水) 기운의 사람과 잘 맞습니다." },
        { heading: "보완할 기운", body: "금(金)의 기운을 보완하면 결단력과 절제가 생깁니다. 흰색·은색 계열, 서쪽 방향의 활동이 도움이 됩니다." },
      ],
      evidence: [
        { label: "일주", value: "甲子", note: "물 위에 선 나무 — 지혜와 감수성" },
        { label: "월령", value: "卯月", note: "목 기운이 가장 왕성한 계절" },
        { label: "용신", value: "金 · 火", note: "균형을 위해 필요한 기운" },
      ],
    },
    {
      id: "ziwei",
      label: "자미두수",
      hanja: "紫微",
      title: "명궁에 자미성이 좌한 제왕의 명반",
      summary:
        "명궁에 자미·천부가 함께 있어 품위와 책임감을 지닌 구조입니다. 부처궁의 천동·홍란은 다정하고 낭만적인 배우자 인연을 시사합니다.",
      keywords: ["자미·천부 명궁", "부처궁 홍란", "복덕궁 탐랑"],
      details: [
        { heading: "명궁 해석", body: "리더십과 포용력이 함께 있어 주변의 신뢰를 얻습니다. 스스로에게 높은 기준을 두는 편입니다." },
        { heading: "부처궁 해석", body: "천동성은 편안함과 다정함을, 홍란성은 연애의 설렘을 뜻합니다. 결혼 후에도 연인 같은 관계를 유지하기 좋은 배치입니다." },
        { heading: "복덕궁 해석", body: "탐랑과 천희가 있어 취미와 즐거움을 함께 나눌 때 관계의 행복도가 크게 올라갑니다." },
      ],
      evidence: [
        { label: "명궁", value: "寅 · 자미 천부", note: "귀인의 도움이 많은 구조" },
        { label: "부처궁", value: "子 · 천동 홍란", note: "온화한 배우자상" },
        { label: "사화", value: "화록 — 태음", note: "감정적 풍요" },
      ],
    },
    {
      id: "astrology",
      label: "서양 점성술",
      hanja: "星",
      title: "물고기자리 태양, 게자리 달의 감성 차트",
      summary:
        "물 원소가 강한 차트로 공감 능력과 직관이 뛰어납니다. 황소자리 금성은 천천히, 그러나 오래도록 사랑하는 성향을 보여줍니다.",
      keywords: ["물 원소 우세", "황소자리 금성", "양자리 상승"],
      details: [
        { heading: "자아와 감정", body: "태양과 달이 모두 물 원소에 있어 감정의 깊이가 큽니다. 혼자만의 회복 시간이 필요한 타입입니다." },
        { heading: "사랑의 언어", body: "금성이 황소자리에 있어 말보다 꾸준한 행동과 감각적인 배려에서 사랑을 느낍니다." },
        { heading: "첫인상과 실제", body: "양자리 상승궁 덕분에 밝고 적극적으로 보이지만, 가까워질수록 섬세한 내면이 드러납니다." },
      ],
      evidence: [
        { label: "태양", value: "물고기자리 26°", note: "12하우스" },
        { label: "금성", value: "황소자리 8°", note: "본궁 — 강한 배치" },
        { label: "주요 각", value: "달 △ 금성", note: "정서와 애정의 조화" },
      ],
    },
    {
      id: "compatibility",
      label: "연애 궁합",
      hanja: "緣",
      title: "서로의 빈자리를 채우는 상생 궁합",
      summary:
        "종합 궁합 87점. 정서적 교감과 장기 안정성이 특히 높습니다. 소통 속도의 차이만 이해한다면 결혼까지 이어지기 좋은 인연입니다.",
      keywords: ["상생 궁합", "87점", "결혼 길연"],
      details: [
        { heading: "끌림의 이유", body: "상대의 차분한 수(水) 기운이 당신의 목(木) 기운을 키워줍니다. 함께 있으면 자연스럽게 편안함을 느끼는 관계입니다." },
        { heading: "갈등 포인트", body: "감정을 즉시 표현하는 쪽과 정리 후 말하는 쪽의 차이가 있습니다. 답장이 늦는 것을 무관심으로 해석하지 않는 것이 중요합니다." },
        { heading: "재회·결혼 관점", body: "일시적인 거리두기가 있더라도 다시 이어지는 힘이 강한 궁합입니다. 결혼 후 안정감이 오히려 더 커지는 유형입니다." },
      ],
      evidence: [
        { label: "일간 관계", value: "甲 ↔ 壬", note: "수생목 상생" },
        { label: "지지 관계", value: "子 ↔ 辰", note: "반합(半合) — 결속" },
        { label: "시너스트리", value: "금성 △ 금성", note: "애정 표현 방식의 조화" },
      ],
    },
    {
      id: "flow",
      label: "미래의 관계 흐름",
      hanja: "運",
      title: "앞으로 1년, 두 사람의 흐름",
      summary:
        "다가오는 봄부터 관계가 깊어지는 흐름이 시작되며, 2027년 가을은 중요한 약속을 하기에 길한 시기입니다. 여름의 감정 기복만 잘 넘기면 됩니다.",
      keywords: ["봄 상승기", "여름 주의", "가을 결실"],
      details: [
        { heading: "가까운 흐름", body: "겨울은 서로의 마음을 확인하는 시기입니다. 미래에 대한 대화를 가볍게라도 나눠보세요." },
        { heading: "주의할 시기", body: "여름에는 감정이 앞서기 쉽습니다. 중요한 결정은 잠시 미루고 충분히 대화한 뒤 내리는 것이 좋습니다." },
        { heading: "결실의 시기", body: "가을에는 대운과 세운, 금성의 흐름이 함께 좋아져 관계를 공식화하기 좋은 때입니다." },
      ],
      evidence: [
        { label: "세운", value: "2027 丁未년", note: "화·토 기운 강화" },
        { label: "대운", value: "辛巳 대운 진입", note: "관계의 안정 국면" },
        { label: "트랜짓", value: "목성 → 7하우스", note: "파트너십 확장" },
      ],
    },
  ],
};
