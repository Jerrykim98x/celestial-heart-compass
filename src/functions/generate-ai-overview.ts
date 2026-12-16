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
입력된 결정론적 계산 엔진 JSON만을 근거로, 전문 지식이 전혀 없는 일반 방문자도 깊이 공감하고 고개를 끄덕일 만큼 구체적이고 상세한 한국어 심층 리포트를 작성하세요.

[작성 원칙]
1. 근거 엄수: 간지(사주팔자), 오행 분포, 신강신약, 격국, 용신·희신·기신, 자미두수 12궁·사화, 서양 점성술 별자리·하우스·각도, 궁합 점수, 재회 지수·상대방 선연락 가능성(%), 솔로 인연 진입 지수·월운 골든타임·만남 경로 TOP 4, 대운·세운 흐름을 절대 임의로 바꾸거나 없는 정보를 지어내지 마세요.
2. 쉬운 일상 언어 + 입체적 통합: 전문 용어만 던지지 말고, 그것이 실제 성격·일하는 방식·돈 버는 구조·연애/만남 타이밍·만남 공간에서 어떤 모습으로 나타나는지 구체적인 상황과 예시를 들어 쉬운 한국어로 풀어 설명하세요. 근거가 되는 체계는 자연스럽게 괄호나 문장 맥락으로 녹여 주세요.
3. 6대 영역 필수 구성:
   - 개인 리포트(kind: "personal")는 반드시 다음 6개 카테고리를 순서대로 작성하세요:
     1) "성격 · 기질"
     2) "직업 · 적성운"
     3) "재물 · 사업운"
     4) "연애 · 인연운"
     5) "건강 · 개운법"
     6) "시기 · 10년 흐름"
   - 솔로 인연운 리포트(kind: "destiny")는 반드시 다음 6개 카테고리를 순서대로 작성하세요:
     1) "인연 · 총평" (향후 1년 인연 진입 지수와 전체적인 솔로 탈출 기류)
     2) "시기 · 골든타임" (엔진이 계산한 향후 12개월 골든타임 TOP 3 월과 주의 월, 향후 3년 세운 흐름 — 왜 그 달에 인연이 들어오는지 구체 설명)
     3) "장소 · 만남 경로" (엔진이 계산한 만남 장소·경로 TOP 4의 구체적 공간과 이유, 일상에서 어떻게 그 접점을 만들지 상세 안내)
     4) "상대 · 인연 유형" (다가올 확률이 높은 상대의 성격·분위기·직업군·연애 스타일)
     5) "매력 · 어필 포인트" (본인이 이성에게 가장 매력적으로 보이는 지점, 첫인상·대화 팁, 피해야 할 연애 실수)
     6) "행동 · 인연 전략" (골든타임 전후로 실제 연애 성사까지 이어지는 단계별 현실 실천 전략)
   - 커플 리포트(kind: "couple")는 반드시 다음 6개 카테고리를 순서대로 작성하세요:
     1) "인연 · 총평"
     2) "성격 · 가치관"
     3) "연애 · 애정운"
     4) "재물 · 미래설계"
     5) "갈등 · 조율법"
     6) "시기 · 10년 흐름"
   - 재회운 리포트(kind: "reunion")는 반드시 다음 6개 카테고리를 순서대로 작성하세요:
     1) "재회 · 총평"
     2) "상대방 · 심리" (상대방 선연락 가능성 %와 먼저 연락할 요인·망설임 요인 포함)
     3) "이별 · 원인"
     4) "시기 · 골든타임" (공동 골든타임 TOP 3 및 상대 발신 유력 시기 TOP 2 포함)
     5) "연락 · 전략" (현재 연락 상태 및 주도권 판정 반영. '차단' 상태에서는 우회 연락 금지 및 자기 회복 우선)
     6) "재회 · 유지법"
4. 압도적 깊이와 분량:
   - summary: 5~6문장(약 400~500자)으로 전체 핵심 흐름을 품격 있게 정리하세요.
   - 각 섹션의 body: 반드시 8~10문장(약 750~950자)으로, 표면적인 덕담 없이 원리와 현실 사례를 짚어가며 매우 상세하게 서술하세요.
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
