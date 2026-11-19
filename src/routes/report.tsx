import { createFileRoute, Link } from "@tanstack/react-router";
import { RotateCcw } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import { AnalyzingOverlay } from "@/components/forms/AnalyzingOverlay";
import { OrnamentDivider } from "@/components/ornaments/Ornaments";
import { AnalysisPanel } from "@/components/report/AnalysisPanel";
import { AstroChart } from "@/components/report/AstroChart";
import { CompatibilityChart } from "@/components/report/CompatibilityChart";
import { FlowTimeline } from "@/components/report/FlowTimeline";
import { SajuChart } from "@/components/report/SajuChart";
import { SubjectCard } from "@/components/report/SubjectCard";
import { ZiweiChart } from "@/components/report/ZiweiChart";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { sampleReport } from "@/data/sample-report";
import type { AnalysisTabId, FortuneReport } from "@/lib/domain/types";
import { analysisEngine } from "@/services/analysis-engine";
import { loadPendingRequest } from "@/services/request-store";

export const Route = createFileRoute("/report")({
  head: () => ({
    meta: [
      { title: "운세 리포트 — 운명서고" },
      { name: "description", content: "종합 분석, 사주팔자, 자미두수, 서양 점성술, 연애 궁합, 미래의 관계 흐름을 한 권의 리포트로." },
      { property: "og:title", content: "운세 리포트 — 운명서고" },
      { property: "og:description", content: "세 가지 운명의 언어로 정리한 나와 인연의 통합 리포트." },
    ],
  }),
  component: ReportPage,
});

type State = { status: "loading" } | { status: "ready"; report: FortuneReport; isSample: boolean };

function ReportPage() {
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    const request = loadPendingRequest();
    if (!request) {
      setState({ status: "ready", report: sampleReport, isSample: true });
      return;
    }
    let cancelled = false;
    analysisEngine.analyze(request).then((report) => {
      if (!cancelled) setState({ status: "ready", report, isSample: false });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (state.status === "loading") return <AnalyzingOverlay />;

  const { report, isSample } = state;
  const me = report.subjects[0];
  const partner = report.subjects[1];
  const visuals: Partial<Record<AnalysisTabId, ReactNode>> = {
    saju: <SajuChart saju={report.saju} />,
    ziwei: <ZiweiChart ziwei={report.ziwei} name={me.name} />,
    astrology: <AstroChart astrology={report.astrology} />,
    compatibility: <CompatibilityChart compatibility={report.compatibility} subjects={report.subjects} />,
    flow: <FlowTimeline flow={report.flow} />,
  };

  return (
    <div className="mx-auto max-w-6xl px-5">
      <header className="pb-10 pt-14 text-center md:pt-20">
        <p className="font-display text-sm uppercase tracking-[0.35em] text-primary">Fortune Report</p>
        <h1 className="mx-auto mt-4 max-w-3xl text-2xl font-semibold leading-snug text-foreground sm:text-4xl">
          {report.headline}
        </h1>
        <OrnamentDivider className="mt-6" />
        {isSample && (
          <p className="mx-auto mt-6 w-fit rounded-full border border-primary/30 px-4 py-1.5 text-xs text-gold-soft">
            샘플 리포트 미리보기입니다
          </p>
        )}
        {!isSample && report.kind === "personal" && (
          <p className="mx-auto mt-6 max-w-md text-xs text-muted-foreground">
            연애 궁합 탭은 예시 상대와의 결과입니다. 실제 상대와의 궁합은{" "}
            <Link to="/compatibility" className="text-primary underline-offset-4 hover:underline">
              연애 궁합
            </Link>
            에서 확인하세요.
          </p>
        )}
      </header>

      <div className="mx-auto grid max-w-3xl gap-3 sm:grid-cols-2">
        <SubjectCard info={me} role={report.kind === "couple" ? "본인" : "분석 대상"} />
        {partner && <SubjectCard info={partner} role={report.kind === "couple" ? "상대방" : "예시 상대"} />}
      </div>

      <Tabs defaultValue="overview" className="mt-12">
        <div className="sticky top-16 z-30 -mx-5 border-y border-border bg-ink/85 px-5 backdrop-blur-md md:top-20">
          <TabsList className="scrollbar-none h-auto w-full justify-start gap-1 overflow-x-auto rounded-none bg-transparent p-0">
            {report.sections.map((s) => (
              <TabsTrigger
                key={s.id}
                value={s.id}
                className="relative shrink-0 rounded-none px-4 py-4 text-sm text-muted-foreground after:absolute after:inset-x-3 after:bottom-0 after:h-px after:bg-primary after:opacity-0 after:transition-opacity hover:text-foreground data-[state=active]:bg-transparent data-[state=active]:text-primary data-[state=active]:shadow-none data-[state=active]:after:opacity-100"
              >
                <span className="mr-1.5 font-serif text-xs opacity-70">{s.hanja}</span>
                {s.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
        {report.sections.map((s) => (
          <TabsContent key={s.id} value={s.id} className="mt-8 animate-fade-up">
            <AnalysisPanel section={s} visual={visuals[s.id]} />
          </TabsContent>
        ))}
      </Tabs>

      <div className="mt-14 flex flex-col justify-center gap-3 sm:flex-row">
        <Button asChild variant="gilded" size="xl">
          <Link to="/saju">
            <RotateCcw /> 다른 사주 분석하기
          </Link>
        </Button>
        <Button asChild variant="gold" size="xl">
          <Link to="/compatibility">새 궁합 알아보기</Link>
        </Button>
      </div>
    </div>
  );
}
