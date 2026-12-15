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
아래 원칙을 지키며, 입력된 결정론적 계산 엔진 JSON만을 근거로 품격 있고 통찰력 있는 한국어 종합 리포트를 작성하세요.

[원칙]
1. 간지(사주팔자), 오행 개수, 신강신약 점수, 격국, 용신, 자미두수 12궁·사화, 서양 점성술 별자리·하우스·각도, 궁합 점수를 새로 계산하거나 임의로 변경하지 마세요.
2. 입력 데이터에 없는 정보(예: 출생시간 미상으로 생략된 시주·자미두수 명반·상승점)는 추측하지 말고 생략된 상태를 존중하세요.
3. 세 체계(사주팔자·자미두수·서양 점성술)를 따로 나열하지 말고, 겉으로 드러나는 행동 방식과 내면의 정서·관계 패턴이 어떻게 맞물리거나 대비되는지 입체적으로 연결해 설명하세요.
4. 단정적 예언이나 공포 조장 대신, 현실에서 바로 활용할 수 있는 차분하고 설득력 있는 조언으로 마무리하세요.
5. 아래 키 구조의 순수 JSON 객체만 출력하세요:
{
  "title": "종합 리포트 제목",
  "summary": "3~4문장의 핵심 요약",
  "keywords": ["키워드1", "키워드2", "키워드3", "키워드4", "키워드5"],
  "snapshots": {
    "sajuBody": "사주팔자 핵심 요약 2~3문장",
    "ziweiBody": "자미두수 핵심 요약 2~3문장",
    "astrologyBody": "서양 점성술 핵심 요약 2~3문장"
  },
  "details": [
    { "heading": "소제목1", "body": "상세 해석 3~4문장" },
    { "heading": "소제목2", "body": "상세 해석 3~4문장" },
    { "heading": "소제목3", "body": "상세 해석 3~4문장" },
    { "heading": "소제목4", "body": "상세 해석 3~4문장" }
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

type CallResult =
  | { ok: true; data: AiStructuredResponse }
  | { ok: false; status?: number; reason: string };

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
  };

  if (model.startsWith("gemini-4")) {
    generationConfig.thinkingConfig = { thinkingLevel: "low" };
  }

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
        apiMsg = errJson.error?.message ? ` (${errJson.error.message.slice(0, 70)})` : "";
      } catch {
        // ignore body parse failure
      }
      return { ok: false, status: res.status, reason: `${model} HTTP ${res.status}${apiMsg}` };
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

    return { ok: true, data: parsed };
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
    const candidateModels = customModel
      ? [customModel, "gemini-3.8-flash", "gemini-3.5-flash-lite", "gemini-4-hydrogen", "gemini-3.6-flash"]
      : ["gemini-3.8-flash", "gemini-3.5-flash-lite", "gemini-4-hydrogen", "gemini-3.6-flash", "gemini-3.1-flash-lite"];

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

    const failureReasons: string[] = [];
    const deadline = Date.now() + 24_000;

    for (const model of [...new Set(candidateModels)]) {
      const remaining = deadline - Date.now();
      if (remaining < 3_000) break;

      let result = await callGeminiOnce(apiKey, model, payloadText, Math.min(12_000, remaining));

      // 503(일시적 서버 혼잡) 또는 429(순간 요청 집중)인 경우 짧은 백오프 후 1회 재시도
      if (!result.ok && (result.status === 503 || result.status === 429) && deadline - Date.now() > 4_500) {
        const jitter = 700 + Math.floor(Math.random() * 500);
        await sleep(jitter);
        result = await callGeminiOnce(apiKey, model, payloadText, Math.min(12_000, deadline - Date.now()));
      }

      if (!result.ok) {
        failureReasons.push(result.reason);
        continue;
      }

      const ai = result.data;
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

    return {
      ...baseOverview,
      sourceMode: "rule",
      fallbackReason: failureReasons.join(" / ") || "Gemini API 서버 혼잡으로 규칙 기반 통합 결과를 표시합니다.",
    };
  });
