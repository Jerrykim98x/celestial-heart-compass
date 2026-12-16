import { toSajuInput } from "@/lib/domain/to-saju-input";
import type { AnalysisRequest, BirthInfo } from "@/lib/domain/types";
import { calculateAstrologyChart, type AstrologyAnalysisResult } from "@/lib/astrology/engine";
import {
  synthesizeOverview,
  type OverviewSynthesisResult,
  type SynthesisSubjectInput,
} from "@/lib/overview/synthesize";
import { calculateSajuChart, type SajuChart } from "@/lib/saju";
import { calculateSajuCompatibility, type SajuCompatibilityResult } from "@/lib/saju/compatibility";
import { calculateDestinyAnalysis, type DestinyAnalysisResult } from "@/lib/saju/destiny";
import { calculateSajuFlow, type SajuFlowResult } from "@/lib/saju/flow";
import { calculateReunionAnalysis, type ReunionAnalysisResult } from "@/lib/saju/reunion";
import { calculateZiweiChart, type ZiweiAnalysisResult } from "@/lib/ziwei/engine";
import { generateAiOverview } from "@/functions/generate-ai-overview";

export interface SubjectAnalysis {
  info: BirthInfo;
  saju: SajuChart | null;
  ziwei: ZiweiAnalysisResult | null;
  astrology: AstrologyAnalysisResult | null;
}

export interface AnalysisResult {
  kind: AnalysisRequest["kind"];
  subjects: SubjectAnalysis[];
  overview: OverviewSynthesisResult | null;
  ziwei: ZiweiAnalysisResult | null;
  astrology: AstrologyAnalysisResult | null;
  compatibility: SajuCompatibilityResult | null;
  reunion: ReunionAnalysisResult | null;
  destiny: DestinyAnalysisResult | null;
  flow: SajuFlowResult | null;
  interpretation: null;
}

export interface AnalysisEngine {
  analyze(request: AnalysisRequest): Promise<AnalysisResult>;
}

function packSubjectFacts(s: SynthesisSubjectInput) {
  return {
    name: s.info.name,
    gender: s.info.gender,
    timeUnknown: s.info.timeUnknown,
    saju: s.saju
      ? {
          pillars: {
            year: s.saju.pillars.year.status === "computed" ? s.saju.pillars.year.value : null,
            month: s.saju.pillars.month.status === "computed" ? s.saju.pillars.month.value : null,
            day: s.saju.pillars.day.status === "computed" ? s.saju.pillars.day.value : null,
            hour: s.saju.pillars.hour.status === "computed" ? s.saju.pillars.hour.value : null,
          },
          elements: s.saju.elements.status === "computed" ? s.saju.elements.value.counts : null,
          strength:
            s.saju.strength.status === "computed"
              ? {
                  verdict:
                    s.saju.strength.value.result.verdict.status === "computed"
                      ? s.saju.strength.value.result.verdict.value
                      : "보류",
                  scoreFinding: s.saju.strength.value.factors.find((f) => f.label === "신강신약 판정")?.finding,
                }
              : null,
          pattern:
            s.saju.pattern.status === "computed"
              ? {
                  primary:
                    s.saju.pattern.value.result.primary.status === "computed"
                      ? s.saju.pattern.value.result.primary.value
                      : "보류",
                  status: s.saju.pattern.value.result.status,
                }
              : null,
          usefulGod:
            s.saju.usefulGod.status === "computed"
              ? {
                  mode: s.saju.usefulGod.value.result.mode,
                  yong:
                    s.saju.usefulGod.value.result.yong.status === "computed"
                      ? s.saju.usefulGod.value.result.yong.value
                      : null,
                  aux:
                    s.saju.usefulGod.value.result.aux.status === "computed"
                      ? s.saju.usefulGod.value.result.aux.value
                      : [],
                  hee:
                    s.saju.usefulGod.value.result.hee.status === "computed"
                      ? s.saju.usefulGod.value.result.hee.value
                      : [],
                  gi:
                    s.saju.usefulGod.value.result.gi.status === "computed"
                      ? s.saju.usefulGod.value.result.gi.value
                      : [],
                }
              : null,
        }
      : null,
    ziwei: s.ziwei
      ? {
          mingGongBranch: s.ziwei.mingGongBranch,
          shenGongPalaceName: s.ziwei.shenGongPalaceName,
          bureauName: s.ziwei.bureauName,
          mingZhu: s.ziwei.mingZhu,
          shenZhu: s.ziwei.shenZhu,
          fourTransforms: s.ziwei.fourTransforms,
          sanFangSiZheng: s.ziwei.sanFangSiZheng,
          palaces: s.ziwei.palaces.map((p) => ({
            name: p.name,
            ganZhi: p.palaceGanZhi,
            stars: p.stars,
          })),
        }
      : null,
    astrology: s.astrology
      ? {
          sunSign: s.astrology.sunSign,
          moonSign: s.astrology.moonSign,
          ascendant: s.astrology.ascendant
            ? `${s.astrology.ascendant.signKo} ${s.astrology.ascendant.degreeFormatted}`
            : null,
          midheaven: s.astrology.midheaven
            ? `${s.astrology.midheaven.signKo} ${s.astrology.midheaven.degreeFormatted}`
            : null,
          dominantElement: s.astrology.dominantElement,
          dominantModality: s.astrology.dominantModality,
          placements: s.astrology.placements.map((p) => ({
            body: p.body,
            sign: p.sign,
            house: p.house,
          })),
          topAspects: s.astrology.aspects.slice(0, 12).map((a) => a.interpretation),
        }
      : null,
  };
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
    const isTwoPerson = request.kind === "couple" || request.kind === "reunion";

    const compatibility =
      isTwoPerson && first?.saju && second?.saju
        ? calculateSajuCompatibility({ info: first.info, saju: first.saju }, { info: second.info, saju: second.saju })
        : null;

    const validSubjects = subjects.filter(
      (s): s is SubjectAnalysis & { saju: SajuChart } => s.saju !== null,
    );
    const flowKind = isTwoPerson ? "couple" : "personal";
    const flow = validSubjects.length > 0 ? calculateSajuFlow(flowKind, validSubjects) : null;

    const destiny =
      !isTwoPerson && first
        ? calculateDestinyAnalysis(
            {
              info: first.info,
              saju: first.saju,
              ziwei: first.ziwei,
              astrology: first.astrology,
            },
            flow,
          )
        : null;

    const reunion =
      request.kind === "reunion" && first && second
        ? calculateReunionAnalysis(
            {
              name: first.info.name,
              timeUnknown: first.info.timeUnknown,
              saju: first.saju,
              ziwei: first.ziwei,
              astrology: first.astrology,
            },
            {
              name: second.info.name,
              timeUnknown: second.info.timeUnknown,
              saju: second.saju,
              ziwei: second.ziwei,
              astrology: second.astrology,
            },
            compatibility,
            flow,
            request.reunion,
          )
        : null;

    const baseOverview = synthesizeOverview(request.kind, subjects, compatibility, flow, reunion, destiny);

    let overview = baseOverview;
    if (baseOverview) {
      try {
        overview = await generateAiOverview({
          data: {
            baseOverview,
            facts: {
              subjects: subjects.map(packSubjectFacts),
              compatibility: compatibility
                ? {
                    score: compatibility.score,
                    grade: compatibility.grade,
                    dimensions: compatibility.dimensions,
                    highlights: compatibility.highlights,
                    cautions: compatibility.cautions,
                  }
                : null,
              destiny: destiny
                ? {
                    entryScore: destiny.entryScore,
                    grade: destiny.grade,
                    spouseStarLabel: destiny.spouseStarLabel,
                    spouseStarElementKo: destiny.spouseStarElementKo,
                    peachBlossomBranch: destiny.peachBlossomBranch,
                    travelStarBranch: destiny.travelStarBranch,
                    topGoldenWindows: destiny.topGoldenWindows,
                    cautionWindows: destiny.cautionWindows,
                    yearlyOutlook: destiny.yearlyOutlook,
                    meetingChannels: destiny.meetingChannels,
                    partnerProfile: destiny.partnerProfile,
                    highlights: destiny.highlights,
                    cautions: destiny.cautions,
                  }
                : null,
              reunion: reunion
                ? {
                    reunionScore: reunion.reunionScore,
                    bondPotentialScore: reunion.bondPotentialScore,
                    contactAdjustment: reunion.contactAdjustment,
                    grade: reunion.grade,
                    contactStatus: reunion.contactStatus,
                    contactStatusLabel: reunion.contactStatusLabel,
                    contactStrategyHeadline: reunion.contactStrategyHeadline,
                    partnerInitiation: reunion.partnerInitiation,
                    breakupDiagnosis: reunion.breakupDiagnosis,
                    dimensions: reunion.dimensions,
                    topGoldenWindows: reunion.topGoldenWindows,
                    cautionWindows: reunion.cautionWindows,
                    yearlyOutlook: reunion.yearlyOutlook,
                    highlights: reunion.highlights,
                    cautions: reunion.cautions,
                  }
                : null,
              flow: flow
                ? {
                    headline: flow.headline,
                    summary: flow.summary,
                    toneCounts: flow.toneCounts,
                    highlights: flow.highlights,
                    cautions: flow.cautions,
                    currentDaeuns: flow.daeunSummaries.map((d) => ({
                      name: d.name,
                      currentDaeun: d.currentDaeun,
                    })),
                  }
                : null,
            },
          },
        });
      } catch (err) {
        overview = {
          ...baseOverview,
          sourceMode: "rule",
          fallbackReason: `서버 AI 함수 호출 실패: ${err instanceof Error ? err.message : "네트워크 오류"}`,
        };
      }
    }

    return {
      kind: request.kind,
      subjects,
      overview,
      ziwei: first?.ziwei ?? null,
      astrology: first?.astrology ?? null,
      compatibility,
      reunion,
      destiny,
      flow,
      interpretation: null,
    };
  },
};

export const analysisEngine: AnalysisEngine = localSajuEngine;
