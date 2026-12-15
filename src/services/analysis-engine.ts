import { toSajuInput } from "@/lib/domain/to-saju-input";
import type { AnalysisRequest, BirthInfo } from "@/lib/domain/types";
import { calculateSajuChart, type SajuChart } from "@/lib/saju";
import { calculateSajuCompatibility, type SajuCompatibilityResult } from "@/lib/saju/compatibility";
import { calculateSajuFlow, type SajuFlowResult } from "@/lib/saju/flow";

/**
- Integration seam for analysis. Only real engine output flows through here — never sample data.
- Next steps plug in behind this interface: remaining saju calculations, then an AI layer that
- reads the computed chart (it may not create or change pillars), then persistence.
 */
export interface SubjectAnalysis {
  info: BirthInfo;
  /** null when the birth info could not be turned into engine input. */
  saju: SajuChart | null;
}

export interface AnalysisResult {
  kind: AnalysisRequest["kind"];
  subjects: SubjectAnalysis[];
  /** Not implemented: 자미두수, 서양 점성술, AI 해석. */
  ziwei: null;
  astrology: null;
  compatibility: SajuCompatibilityResult | null;
  flow: SajuFlowResult | null;
  interpretation: null;
}

export interface AnalysisEngine {
  analyze(request: AnalysisRequest): Promise<AnalysisResult>;
}

export const localSajuEngine: AnalysisEngine = {
  async analyze(request) {
    const subjects = request.subjects.map((info) => {
      const input = toSajuInput(info);
      return { info, saju: input ? calculateSajuChart(input) : null };
    });

    const first = subjects[0];
    const second = subjects[1];
    const compatibility =
      request.kind === "couple" && first?.saju && second?.saju
        ? calculateSajuCompatibility({ info: first.info, saju: first.saju }, { info: second.info, saju: second.saju })
        : null;

    const validSubjects = subjects.filter(
      (s): s is { info: BirthInfo; saju: SajuChart } => s.saju !== null,
    );
    const flow = validSubjects.length > 0 ? calculateSajuFlow(request.kind, validSubjects) : null;

    return {
      kind: request.kind,
      subjects,
      ziwei: null,
      astrology: null,
      compatibility,
      flow,
      interpretation: null,
    };
  },
};

export const analysisEngine: AnalysisEngine = localSajuEngine;
