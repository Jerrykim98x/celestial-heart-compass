import { toSajuInput } from "@/lib/domain/to-saju-input";
import type { AnalysisRequest, BirthInfo } from "@/lib/domain/types";
import { calculateAstrologyChart, type AstrologyAnalysisResult } from "@/lib/astrology/engine";
import { synthesizeOverview, type OverviewSynthesisResult } from "@/lib/overview/synthesize";
import { calculateSajuChart, type SajuChart } from "@/lib/saju";
import { calculateSajuCompatibility, type SajuCompatibilityResult } from "@/lib/saju/compatibility";
import { calculateSajuFlow, type SajuFlowResult } from "@/lib/saju/flow";
import { calculateZiweiChart, type ZiweiAnalysisResult } from "@/lib/ziwei/engine";

/**
- Integration seam for analysis. Only real engine output flows through here — never sample data.
- Deterministic synthesis runs by default; an optional AI prose layer can enrich `overview` later.
 */
export interface SubjectAnalysis {
  info: BirthInfo;
  /** null when the birth info could not be turned into engine input. */
  saju: SajuChart | null;
  /** null when birth time is unknown or lunar conversion is unavailable. */
  ziwei: ZiweiAnalysisResult | null;
  /** null when birth date could not be parsed. */
  astrology: AstrologyAnalysisResult | null;
}

export interface AnalysisResult {
  kind: AnalysisRequest["kind"];
  subjects: SubjectAnalysis[];
  overview: OverviewSynthesisResult | null;
  ziwei: ZiweiAnalysisResult | null;
  astrology: AstrologyAnalysisResult | null;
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
      const astrology = calculateAstrologyChart(info, saju);
      return { info, saju, ziwei, astrology };
    });

    const first = subjects[0];
    const second = subjects[1];
    const compatibility =
      request.kind === "couple" && first?.saju && second?.saju
        ? calculateSajuCompatibility({ info: first.info, saju: first.saju }, { info: second.info, saju: second.saju })
        : null;

    const validSubjects = subjects.filter(
      (s): s is SubjectAnalysis & { saju: SajuChart } => s.saju !== null,
    );
    const flow = validSubjects.length > 0 ? calculateSajuFlow(request.kind, validSubjects) : null;
    const overview = synthesizeOverview(request.kind, subjects, compatibility, flow);

    return {
      kind: request.kind,
      subjects,
      overview,
      ziwei: first?.ziwei ?? null,
      astrology: first?.astrology ?? null,
      compatibility,
      flow,
      interpretation: null,
    };
  },
};

export const analysisEngine: AnalysisEngine = localSajuEngine;
