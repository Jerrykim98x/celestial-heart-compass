import { createServerFn } from "@tanstack/react-start";
import type { OverviewSynthesisResult, RichOverviewSection } from "@/lib/overview/synthesize";

export interface GenerateAiOverviewInput {
  baseOverview: OverviewSynthesisResult;
  facts: Record<string, unknown>;
}

interface AiStructuredResponse {
  title: string;
  summary: string;
  keywords: string[];
  sections: {
    category: string;
    heading: string;
    oneLiner: string;
    body: string;
    checkpoints: string[];
    advice: string;
  }[];
}

const SYSTEM_PROMPT = `당신은 동서양 명리·점성 통합 아카이브 '운명서고'의 수석 상담가입니다.
입력된 결정론적 계산 엔진 JSON만을 근거로, 전문 지식이 전혀 없는 일반 방문자도 깊이 공감하고 고개를 끄덕일 만큼 구체적이고 상세한 한국어 심층 인생 리포트를 작성하세요.

[작성 원칙]
1. 근거 엄수: 간지(사주팔자), 오행 분포, 신강신약, 격국, 용신·희신·기신, 자미두수 12궁·사화, 서양 점성술 별자리·하우스·각도, 궁합 점수, 대운·세운 흐름을 절대 임의로 바꾸거나 없는 정보를 지어내지 마세요.
2. 쉬운 일상 언어 + 입체적 통합: '편인격', '용신 금(金)', '명주 염정', '관록궁' 같은 전문 용어만 던지지 말고, 그것이 실제 성격·일하는 방식·돈 버는 구조·연애 패턴·건강 습관에서 어떤 모습으로 나타나는지 구체적인 상황과 예시를 들어 쉬운 한국어로 풀어 설명하세요. 근거가 되는 체계는 자연스럽게 괄호나 문장 맥락으로 녹여 주세요.
3. 6대 영역 필수 구성:
   - 개인 리포트(kind: "personal")는 반드시 다음 6개 카테고리를 순서대로 작성하세요:
     1) "성격 · 기질" (겉으로 보이는 사회적 페르소나, 혼자 있을 때의 내면 성향, 자존심과 감정 처리 방식, 대인관계 거리감)
     2) "직업 · 적성운" (가장 몰입하고 성과를 내는 업무 방식, 구체적으로 어울리는 직무·산업군, 조직 생활 vs 사업·프리랜서 적성, 커리어 성패의 분기점)
     3) "재물 · 사업운" (돈이 모이는 핵심 메커니즘, 소득 파이프라인 형태, 투자·자산 관리 성향, 재물 손실을 부르는 주의 패턴)
     4) "연애 · 인연운" (본능적으로 끌리는 이성상, 연애 초기와 장기 연애에서의 태도 변화, 갈등이 생기는 포인트, 좋은 인연을 만나는 조건)
     5) "건강 · 개운법" (체질적으로 피로가 쌓이기 쉬운 부위와 에너지 소모 패턴, 오행·별자리 균형을 맞추는 생활 루틴·공간·습관 처방)
     6) "시기 · 10년 흐름" (현재 지나고 있는 대운의 의미와 인생 무대 변화, 향후 10년 상승기·안정기·주의기의 구체적 행동 전략)
   - 커플 리포트(kind: "couple")는 반드시 다음 6개 카테고리를 순서대로 작성하세요:
     1) "인연 · 총평" (두 사람이 만났을 때 형성되는 전체 에너지 시너지, 오행·궁성 보완 구조, 관계의 장기적 잠재력)
     2) "성격 · 가치관" (일상에서 자연스럽게 호흡이 맞는 부분과 의사결정 속도·표현 방식에서 차이가 나는 지점)
     3) "연애 · 애정운" (서로에게 끌리는 매력 포인트, 정서적 유대감과 설렘을 오래 유지하는 비결)
     4) "재물 · 미래설계" (결혼·동거·공동 목표 추진 시 현실적인 역할 분담과 경제관 조율법)
     5) "갈등 · 조율법" (다툼이 발생하는 결정적 방아쇠와 감정이 상했을 때 가장 빠르게 풀리는 화해 공식)
     6) "시기 · 10년 흐름" (향후 10년 두 사람의 공동 운세 흐름과 결혼·이사·도약에 유리한 시기 전략)
4. 압도적 깊이와 분량:
   - summary: 5~6문장(약 400~500자)으로 전체 인생/인연의 핵심 흐름을 품격 있게 정리하세요.
   - 각 섹션의 body: 반드시 8~10문장(약 750~950자)으로, 표면적인 덕담이 아니라 "왜 이런 성향과 결과가 나타나는지" 원리와 현실 사례를 짚어가며 매우 상세하게 서술하세요.
   - 각 섹션의 checkpoints: 해당 영역의 핵심 요약 3가지를 각각 명확한 제목과 한 문장 설명("강점 포인트: ...", "주의할 함정: ...", "실천 전략: ...") 형태로 작성하세요.
   - 각 섹션의 advice: 당장 오늘부터 실행할 수 있는 구체적인 현실 조언 2~3문장을 작성하세요.
5. 아래 키 구조의 순수 JSON 객체만 출력하세요:
{
  "title": "직관적이고 품격 있는 한 줄 리포트 제목",
  "summary": "5~6문장의 종합 총평",
  "keywords": ["키워드1", "키워드2", "키워드3", "키워드4", "키워드5"],
  "sections": [
    {
      "category": "카테고리명",
      "heading": "공감되는 소제목",
      "oneLiner": "한 줄 핵심 결론",
      "body": "8~10문장의 초정밀 심층 풀이",
      "checkpoints": [
        "강점 포인트: 구체적 설명",
        "주의할 함정: 구체적 설명",
        "실천 전략: 구체적 설명"
      ],
      "advice": "2~3문장의 구체적 현실 처방"
    }
  ]
}`;

function readServerEnv(name: string): string | undefined {
  if (typeof process !== "undefined" && process.env && process.env[name]) {
    return process.env[name];
  }
  const metaEnv = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
  if (metaEnv && metaEnv[name]) {
    return metaEnv[name];
  }
  return undefined;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

type CallSuccess = { ok: true; model: string; data: AiStructuredResponse };
type CallFailure = { ok: false; reason: string };
type CallResult = CallSuccess | CallFailure;

async function callGeminiOnce(
  apiKey: string,
  model: string,
  payloadText: string,
  timeoutMs: number,
): Promise<CallResult> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const generationConfig: Record<string, unknown> = {
    maxOutputTokens: 8192,
    responseMimeType: "application/json",
    thinkingConfig: {
      thinkingLevel: model.startsWith("gemini-4") ? "low" : "minimal",
    },
  };

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-goog-api-key": apiKey,
        },
        signal: controller.signal,
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: SYSTEM_PROMPT }],
          },
          contents: [
            {
              role: "user",
              parts: [
                {
                  text: `다음 계산 엔진 데이터를 바탕으로 6대 영역 초정밀 심층 리포트를 JSON으로 작성해 주세요. 각 영역의 body는 8~10문장 이상으로 충분히 깊고 상세하게 풀어주세요.\n\n${payloadText}`,
                },
              ],
            },
          ],
          generationConfig,
        }),
      },
    );

    if (!res.ok) {
      let apiMsg = "";
      try {
        const errJson = (await res.json()) as { error?: { message?: string } };
        apiMsg = errJson.error?.message ? ` (${errJson.error.message.slice(0, 60)})` : "";
      } catch {
        // ignore body parse failure
      }
      return { ok: false, reason: `${model} HTTP ${res.status}${apiMsg}` };
    }

    const data = (await res.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      return { ok: false, reason: `${model} 빈 응답 반환` };
    }

    const cleaned = rawText.replace(/^```json\s*/i, "").replace(/```\s*$/i, "").trim();
    const parsed = JSON.parse(cleaned) as AiStructuredResponse;

    if (
      !parsed ||
      typeof parsed.title !== "string" ||
      typeof parsed.summary !== "string" ||
      !Array.isArray(parsed.sections) ||
      parsed.sections.length === 0
    ) {
      return { ok: false, reason: `${model} JSON 구조 불일치` };
    }

    return { ok: true, model, data: parsed };
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      return { ok: false, reason: `${model} 응답 시간 초과` };
    }
    return {
      ok: false,
      reason: `${model} 호출 오류: ${err instanceof Error ? err.message : "알 수 없는 오류"}`,
    };
  } finally {
    clearTimeout(timer);
  }
}

async function raceWave(
  tasks: Promise<CallResult>[],
): Promise<{ success: CallSuccess | null; errors: string[] }> {
  return new Promise((resolve) => {
    const errors: string[] = [];
    let settled = 0;
    let resolved = false;

    if (tasks.length === 0) {
      resolve({ success: null, errors });
      return;
    }

    for (const task of tasks) {
      task.then((res) => {
        if (resolved) return;
        if (res.ok) {
          resolved = true;
          resolve({ success: res, errors });
          return;
        }
        errors.push(res.reason);
        settled += 1;
        if (settled === tasks.length) {
          resolve({ success: null, errors });
        }
      });
    }
  });
}

function applyAiResponse(
  baseOverview: OverviewSynthesisResult,
  model: string,
  ai: AiStructuredResponse,
): OverviewSynthesisResult {
  const validSections: RichOverviewSection[] = ai.sections
    .filter(
      (s) =>
        typeof s.heading === "string" &&
        typeof s.body === "string" &&
        s.body.trim().length > 0,
    )
    .slice(0, 6)
    .map((s, idx) => {
      const fallback = baseOverview.sections[idx];
      const validCheckpoints = Array.isArray(s.checkpoints)
        ? s.checkpoints.filter((c): c is string => typeof c === "string" && c.trim().length > 0).slice(0, 4)
        : [];
      return {
        category: (typeof s.category === "string" && s.category.trim()) || fallback?.category || `영역 ${idx + 1}`,
        heading: s.heading.trim(),
        oneLiner: (typeof s.oneLiner === "string" && s.oneLiner.trim()) || fallback?.oneLiner || "",
        body: s.body.trim(),
        checkpoints: validCheckpoints.length > 0 ? validCheckpoints : (fallback?.checkpoints ?? []),
        advice: (typeof s.advice === "string" && s.advice.trim()) || fallback?.advice || "",
      };
    });

  const finalSections = validSections.length > 0 ? validSections : baseOverview.sections;

  const validKeywords = Array.isArray(ai.keywords)
    ? ai.keywords.filter((k): k is string => typeof k === "string" && k.trim().length > 0).slice(0, 5)
    : baseOverview.keywords;

  return {
    ...baseOverview,
    sourceMode: "ai",
    aiModel: model,
    fallbackReason: undefined,
    title: ai.title.trim() || baseOverview.title,
    summary: ai.summary.trim() || baseOverview.summary,
    keywords: validKeywords.length > 0 ? validKeywords : baseOverview.keywords,
    sections: finalSections,
    details: finalSections.map((s) => ({ heading: s.heading, body: s.body })),
  };
}

export const generateAiOverview = createServerFn({ method: "POST" })
  .inputValidator((data: GenerateAiOverviewInput) => {
    if (!data || typeof data !== "object" || !data.baseOverview) {
      throw new Error("Invalid overview payload");
    }
    return data;
  })
  .handler(async ({ data }): Promise<OverviewSynthesisResult> => {
    const { baseOverview, facts } = data;
    const apiKey = readServerEnv("GEMINI_API_KEY")?.trim();
    if (!apiKey) {
      return {
        ...baseOverview,
        sourceMode: "rule",
        fallbackReason: "서버에서 GEMINI_API_KEY 환경변수를 찾지 못했습니다. Vercel 환경변수 등록 후 Redeploy해 주세요.",
      };
    }

    const customModel = readServerEnv("GEMINI_MODEL")?.trim();
    const payloadText = JSON.stringify({
      kind: baseOverview.kind,
      targetCategories: baseOverview.sections.map((s) => s.category),
      evidence: baseOverview.evidence,
      computedFacts: facts,
    });

    const wave1Models = customModel
      ? [...new Set([customModel, "gemini-3.8-flash", "gemini-3.5-flash-lite"])]
      : ["gemini-3.8-flash", "gemini-3.5-flash-lite"];

    const wave1 = await raceWave(
      wave1Models.map((m) => callGeminiOnce(apiKey, m, payloadText, 35_000)),
    );
    if (wave1.success) {
      return applyAiResponse(baseOverview, wave1.success.model, wave1.success.data);
    }

    await sleep(1_000);

    const wave2Models = ["gemini-4-hydrogen", "gemini-3.1-flash-lite", "gemini-3.6-flash"];
    const wave2 = await raceWave(
      wave2Models.map((m) => callGeminiOnce(apiKey, m, payloadText, 35_000)),
    );
    if (wave2.success) {
      return applyAiResponse(baseOverview, wave2.success.model, wave2.success.data);
    }

    const allErrors = [...wave1.errors, ...wave2.errors];
    return {
      ...baseOverview,
      sourceMode: "rule",
      fallbackReason: allErrors.join(" / ") || "Gemini API 서버 혼잡으로 규칙 기반 통합 결과를 표시합니다.",
    };
  });
