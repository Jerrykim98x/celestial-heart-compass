import { toSajuInput } from "@/lib/domain/to-saju-input";
import type { AnalysisRequest, BirthInfo } from "@/lib/domain/types";
import { calculateSajuChart, type SajuChart } from "@/lib/saju";

/**
 * Integration seam for analysis. Only real engine output flows through here — never sample data.
 * Next steps plug in behind this interface: remaining saju calculations, then an AI layer that
 * reads the computed chart (it may not create or change pillars), then persistence.
 */
export interface SubjectAnalysis {
  info: BirthInfo;
  /** null when the birth info could not be turned into engine input. */
  saju: SajuChart | null;
}

export interface AnalysisResult {
  kind: AnalysisRequest["kind"];
  subjects: SubjectAnalysis[];
  /** Not implemented: 자미두수, 서양 점성술, 궁합, AI 해석. */
  ziwei: null;
  astrology: null;
  compatibility: null;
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
    return { kind: request.kind, subjects, ziwei: null, astrology: null, compatibility: null, interpretation: null };
  },
};

export const analysisEngine: AnalysisEngine = localSajuEngine;
