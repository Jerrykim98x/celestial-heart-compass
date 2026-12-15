import { createServerFn } from "@tanstack/react-start";
import type { OverviewSynthesisResult } from "@/lib/overview/synthesize";

export interface GenerateAiOverviewInput {
  baseOverview: OverviewSynthesisResult;
  facts: Record<string, unknown>;
}

interface AiStructuredResponse {
  title: string;
  summary: string;
  keywords: string[];
  snapshots: {
    sajuBody: string;
    ziweiBody: string;
    astrologyBody: string;
  };
  details: {
    heading: string;
    body: string;
  }[];
}

const SYSTEM_PROMPT = `당신은 동서양 명리·점성 통합 아카이브 '운명서고'의 수석 해석가입니다.
아래 원칙을 지키며, 입력된 계산 엔진 JSON만을 근거로 명확하고 통찰력 있는 한국어 종합 리포트를 작성하세요.

[원칙]
1. 간지(사주팔자), 오행 개수, 신강신약 점수, 격국, 용신, 자미두수 12궁·사화, 서양 점성술 별자리·하우스·각도, 궁합 점수를 새로 계산하거나 임의로 변경하지 마세요.
2. 입력 데이터에 없는 정보(예: 출생시간 미상으로 생략된 시주·자미두수 명반·상승점)는 추측하지 말고 생략된 상태를 존중하세요.
3. 세 체계(사주팔자·자미두수·서양 점성술)를 따로 나열하지 말고, 겉으로 드러나는 행동 방식과 내면의 정서·관계 패턴이 어떻게 맞물리거나 대비되는지 연결해 설명하세요.
4. 단정적 예언이나 공포 조장 대신, 현실에서 바로 활용할 수 있는 차분하고 설득력 있는 조언으로 마무리하세요.
5. 아래 키 구조의 순수 JSON 객체만 출력하세요:
{
  "title": "종합 리포트 제목",
  "summary": "2~3문장의 핵심 요약",
  "keywords": ["키워드1", "키워드2", "키워드3", "키워드4", "키워드5"],
  "snapshots": {
    "sajuBody": "사주팔자 핵심 요약 2문장",
    "ziweiBody": "자미두수 핵심 요약 2문장",
    "astrologyBody": "서양 점성술 핵심 요약 2문장"
  },
  "details": [
    { "heading": "소제목1", "body": "상세 해석 2~3문장" },
    { "heading": "소제목2", "body": "상세 해석 2~3문장" },
    { "heading": "소제목3", "body": "상세 해석 2~3문장" },
    { "heading": "소제목4", "body": "상세 해석 2~3문장" }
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
    maxOutputTokens: 2048,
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
                  text: `다음 계산 엔진 데이터를 바탕으로 종합 리포트를 JSON으로 작성해 주세요.\n\n${payloadText}`,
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
      !Array.isArray(parsed.details) ||
      parsed.details.length === 0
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
  const updatedSnapshots = baseOverview.snapshots.map((snap) => {
    if (snap.system === "사주팔자" && ai.snapshots?.sajuBody) {
      return { ...snap, body: ai.snapshots.sajuBody };
    }
    if (snap.system === "자미두수" && ai.snapshots?.ziweiBody) {
      return { ...snap, body: ai.snapshots.ziweiBody };
    }
    if (snap.system === "서양 점성술" && ai.snapshots?.astrologyBody) {
      return { ...snap, body: ai.snapshots.astrologyBody };
    }
    return snap;
  });

  const validDetails = ai.details
    .filter((d) => typeof d.heading === "string" && typeof d.body === "string" && d.body.trim().length > 0)
    .slice(0, 5);

  const validKeywords = Array.isArray(ai.keywords)
    ? ai.keywords.filter((k): k is string => typeof k === "string" && k.trim().length > 0).slice(0, 6)
    : baseOverview.keywords;

  return {
    ...baseOverview,
    sourceMode: "ai",
    aiModel: model,
    fallbackReason: undefined,
    title: ai.title.trim() || baseOverview.title,
    summary: ai.summary.trim() || baseOverview.summary,
    keywords: validKeywords.length > 0 ? validKeywords : baseOverview.keywords,
    snapshots: updatedSnapshots,
    details: validDetails.length > 0 ? validDetails : baseOverview.details,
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
      baselineStructure: {
        title: baseOverview.title,
        keywords: baseOverview.keywords,
        detailHeadings: baseOverview.details.map((d) => d.heading),
        evidence: baseOverview.evidence,
      },
      computedFacts: facts,
    });

    const wave1Models = customModel
      ? [...new Set([customModel, "gemini-3.8-flash", "gemini-3.5-flash-lite"])]
      : ["gemini-3.8-flash", "gemini-3.5-flash-lite"];

    const wave1 = await raceWave(
      wave1Models.map((m) => callGeminiOnce(apiKey, m, payloadText, 11_000)),
    );
    if (wave1.success) {
      return applyAiResponse(baseOverview, wave1.success.model, wave1.success.data);
    }

    await sleep(1_200);

    const wave2Models = ["gemini-4-hydrogen", "gemini-3.1-flash-lite", "gemini-3.6-flash"];
    const wave2 = await raceWave(
      wave2Models.map((m) => callGeminiOnce(apiKey, m, payloadText, 11_000)),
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
