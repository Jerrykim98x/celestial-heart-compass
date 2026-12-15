import { toSajuInput } from "@/lib/domain/to-saju-input";
import type { AnalysisRequest, BirthInfo } from "@/lib/domain/types";
import { calculateSajuChart, type SajuChart } from "@/lib/saju";
import { calculateSajuCompatibility, type SajuCompatibilityResult } from "@/lib/saju/compatibility";
import { calculateSajuFlow, type SajuFlowResult } from "@/lib/saju/flow";
import { calculateZiweiChart, type ZiweiAnalysisResult } from "@/lib/ziwei/engine";

/**
- Integration seam for analysis. Only real engine output flows through here — never sample data.
- Next steps plug in behind this interface: remaining astrology & AI interpretation layers.
 */
export interface SubjectAnalysis {
  info: BirthInfo;
  /** null when the birth info could not be turned into engine input. */
  saju: SajuChart | null;
  /** null when birth time is unknown or lunar conversion is unavailable. */
  ziwei: ZiweiAnalysisResult | null;
}

export interface AnalysisResult {
  kind: AnalysisRequest["kind"];
  subjects: SubjectAnalysis[];
  ziwei: ZiweiAnalysisResult | null;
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
      const saju = input ? calculateSajuChart(input) : null;
      const ziwei = calculateZiweiChart(info, saju);
      return { info, saju, ziwei };
    });

    const first = subjects[0];
    const second = subjects[1];
    const compatibility =
      request.kind === "couple" && first?.saju && second?.saju
        ? calculateSajuCompatibility({ info: first.info, saju: first.saju }, { info: second.info, saju: second.saju })
        : null;

    const validSubjects = subjects.filter(
      (s): s is { info: BirthInfo; saju: SajuChart; ziwei: ZiweiAnalysisResult | null } => s.saju !== null,
    );
    const flow = validSubjects.length > 0 ? calculateSajuFlow(request.kind, validSubjects) : null;

    return {
      kind: request.kind,
      subjects,
      ziwei: first?.ziwei ?? null,
      astrology: null,
      compatibility,
      flow,
      interpretation: null,
    };
  },
};

export const analysisEngine: AnalysisEngine = localSajuEngine;
