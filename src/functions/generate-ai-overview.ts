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
    advice: string;
  }[];
}

const SYSTEM_PROMPT = `당신은 동서양 명리·점성 통합 아카이브 '운명서고'의 수석 상담가입니다.
입력된 결정론적 계산 엔진 JSON만을 근거로, 전문 지식이 전혀 없는 일반 방문자도 술술 읽고 깊이 공감할 수 있는 한국어 인생 총평 리포트를 작성하세요.

[작성 원칙]
1. 근거 엄수: 간지(사주팔자), 신강신약, 격국, 용신·희신·기신, 자미두수 12궁·사화, 서양 점성술 별자리·하우스, 궁합 점수, 대운·세운 흐름을 절대 임의로 바꾸거나 없는 정보를 지어내지 마세요.
2. 쉬운 일상 한국어 번역: '편인격', '용신 금(金)', '명주 염정', '3하우스' 같은 전문 용어만 던지지 말고, 그것이 실제 성격·돈 버는 방식·직업 적성·연애 스타일에서 어떤 모습으로 나타나는지 구체적이고 직관적인 일상 언어로 풀어 설명하세요. (필요할 때만 괄호로 근거를 가볍게 언급)
3. 6대 영역 필수 구성:
   - 개인 리포트(kind: "personal")는 반드시 다음 6개 카테고리를 순서대로 작성하세요:
     1) "성격 · 기질" (겉으로 보이는 모습과 내면의 진짜 성향)
     2) "직업 · 적성운" (빛을 발하는 일의 방식, 어울리는 업종/포지션, 조직 vs 독립 적성)
     3) "재물 · 사업운" (돈이 모이는 구조, 투자·자산 관리 성향, 주의할 손실 패턴)
     4) "연애 · 인연운" (끌리는 상대의 특징, 연애 스타일, 관계를 오래 지키는 비결)
     5) "건강 · 개운법" (체질상 주의할 점과 운을 트이게 하는 생활 습관)
     6) "시기 · 10년 흐름" (현재 대운의 의미와 향후 10년 핵심 전략)
   - 커플 리포트(kind: "couple")는 반드시 다음 6개 카테고리를 순서대로 작성하세요:
     1) "인연 · 총평" (두 사람이 만났을 때 만들어지는 전체 시너지)
     2) "성격 · 가치관" (일상에서 잘 맞는 호흡과 서로 다르게 느끼는 지점)
     3) "연애 · 애정운" (두 사람의 연애 온도와 설렘을 지키는 비결)
     4) "재물 · 미래설계" (현실적인 생활 궁합과 함께 그리는 미래)
     5) "갈등 · 조율법" (다툼이 생기는 결정적 이유와 현명한 화해 코드)
     6) "시기 · 10년 흐름" (향후 10년 두 사람의 공동 관계 운세 흐름)
4. 분량과 가독성: 각 섹션의 'body'는 5~6문장(약 300~420자)으로 구체적이고 깊이 있게 작성하되, 문장이 꼬이지 않고 명확하게 읽히도록 쓰세요.
5. 아래 키 구조의 순수 JSON 객체만 출력하세요:
{
  "title": "직관적이고 품격 있는 한 줄 리포트 제목",
  "summary": "성격·직업·재물·인연의 큰 그림을 쉬운 한국어로 풀어낸 4~5문장의 종합 총평",
  "keywords": ["키워드1", "키워드2", "키워드3", "키워드4", "키워드5"],
  "sections": [
    {
      "category": "카테고리명",
      "heading": "공감되는 소제목",
      "oneLiner": "한 줄 핵심 결론",
      "body": "5~6문장의 상세 풀이",
      "advice": "현실에서 바로 활용할 수 있는 실천 조언 1~2문장"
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
    maxOutputTokens: 4096,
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
                  text: `다음 계산 엔진 데이터를 바탕으로 일반인도 이해하기 쉬운 6대 영역 심층 리포트를 JSON으로 작성해 주세요.\n\n${payloadText}`,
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
      return {
        category: (typeof s.category === "string" && s.category.trim()) || fallback?.category || `영역 ${idx + 1}`,
        heading: s.heading.trim(),
        oneLiner: (typeof s.oneLiner === "string" && s.oneLiner.trim()) || fallback?.oneLiner || "",
        body: s.body.trim(),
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
      wave1Models.map((m) => callGeminiOnce(apiKey, m, payloadText, 22_000)),
    );
    if (wave1.success) {
      return applyAiResponse(baseOverview, wave1.success.model, wave1.success.data);
    }

    await sleep(1_000);

    const wave2Models = ["gemini-4-hydrogen", "gemini-3.1-flash-lite", "gemini-3.6-flash"];
    const wave2 = await raceWave(
      wave2Models.map((m) => callGeminiOnce(apiKey, m, payloadText, 22_000)),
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
