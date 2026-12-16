import { createFileRoute, Link } from "@tanstack/react-router";
import { Info, RotateCcw } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import { AnalyzingOverlay } from "@/components/forms/AnalyzingOverlay";
import { OrnamentDivider } from "@/components/ornaments/Ornaments";
import { AnalysisPanel } from "@/components/report/AnalysisPanel";
import { AstroChart } from "@/components/report/AstroChart";
import { CompatibilityChart } from "@/components/report/CompatibilityChart";
import { EngineAstrologyPanel } from "@/components/report/EngineAstrologyPanel";
import { EngineCompatibilityPanel } from "@/components/report/EngineCompatibilityPanel";
import { EngineDestinyPanel } from "@/components/report/EngineDestinyPanel";
import { EngineFlowPanel } from "@/components/report/EngineFlowPanel";
import { EngineOverviewPanel } from "@/components/report/EngineOverviewPanel";
import { EngineReunionPanel } from "@/components/report/EngineReunionPanel";
import { EngineSajuPanel } from "@/components/report/EngineSajuPanel";
import { EngineZiweiPanel } from "@/components/report/EngineZiweiPanel";
import { FlowTimeline } from "@/components/report/FlowTimeline";
import { PreparingPanel } from "@/components/report/PreparingPanel";
import { SajuChart } from "@/components/report/SajuChart";
import { SubjectCard } from "@/components/report/SubjectCard";
import { ZiweiChart } from "@/components/report/ZiweiChart";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { sampleReport } from "@/data/sample-report";
import type { AnalysisTabId } from "@/lib/domain/types";
import { analysisEngine, type AnalysisResult } from "@/services/analysis-engine";
import { loadPendingRequest } from "@/services/request-store";

export const Route = createFileRoute("/report")({
  head: () => ({
    meta: [
      { title: "운세 리포트 — 운명서고" },
      { name: "description", content: "종합 분석, 솔로 인연운, 재회운, 사주팔자, 자미두수, 서양 점성술, 연애 궁합, 미래의 관계 흐름을 한 권의 리포트로." },
      { property: "og:title", content: "운세 리포트 — 운명서고" },
      { property: "og:description", content: "세 가지 운명의 언어로 정리한 나와 인연의 통합 리포트." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ReportPage,
});

const TABS: { id: AnalysisTabId; label: string; hanja: string }[] = [
  { id: "overview", label: "종합 분석", hanja: "總" },
  { id: "destiny", label: "인연운", hanja: "逢" },
  { id: "reunion", label: "재회운", hanja: "再" },
  { id: "saju", label: "사주팔자", hanja: "四柱" },
  { id: "ziwei", label: "자미두수", hanja: "紫微" },
  { id: "astrology", label: "서양 점성술", hanja: "星" },
  { id: "compatibility", label: "연애 궁합", hanja: "緣" },
  { id: "flow", label: "미래의 관계 흐름", hanja: "運" },
];

type State = { status: "loading" } | { status: "sample" } | { status: "ready"; result: AnalysisResult };

function ReportPage() {
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    const request = loadPendingRequest();
    if (!request) {
      setState({ status: "sample" });
      return;
    }
    let cancelled = false;
    analysisEngine.analyze(request).then((result) => {
      if (!cancelled) setState({ status: "ready", result });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (state.status === "loading") return <AnalyzingOverlay />;
  return state.status === "sample" ? <SampleReport /> : <EngineReport result={state.result} />;
}

function ReportTabs({ defaultTab = "overview", children }: { defaultTab?: AnalysisTabId; children: ReactNode }) {
  return (
    <Tabs defaultValue={defaultTab} className="mt-12">
      <div className="sticky top-16 z-30 -mx-5 border-y border-border bg-ink/85 px-5 backdrop-blur-md md:top-20">
        <TabsList className="scrollbar-none h-auto w-full justify-start gap-1 overflow-x-auto rounded-none bg-transparent p-0">
          {TABS.map((s) => (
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
      {children}
    </Tabs>
  );
}

function ReportActions() {
  return (
    <div className="mt-14 flex flex-col justify-center gap-3 sm:flex-row">
      <Button asChild variant="gilded" size="xl">
        <Link to="/saju">
          <RotateCcw /> 다른 사주 분석하기
        </Link>
      </Button>
      <Button asChild variant="gilded" size="xl">
        <Link to="/destiny">솔로 인연운 보기</Link>
      </Button>
      <Button asChild variant="gilded" size="xl">
        <Link to="/reunion">재회운 분석하기</Link>
      </Button>
      <Button asChild variant="gold" size="xl">
        <Link to="/compatibility">새 궁합 알아보기</Link>
      </Button>
    </div>
  );
}

/* ---------- Real engine output ---------- */

function EngineReport({ result }: { result: AnalysisResult }) {
  const isDestiny = result.kind === "destiny";
  const isReunion = result.kind === "reunion";
  const isTwoPerson = result.kind === "couple" || isReunion;
  const names = result.subjects.map((s) => s.info.name).join(" × ");
  const subjectInfos = result.subjects.map((s) => s.info);
  const firstSubject = subjectInfos[0];

  const reportHeadline = isDestiny
    ? `${names}님의 솔로 인연운 기록`
    : isReunion
      ? `${names}의 재회 인연 기록`
      : isTwoPerson
        ? `${names}의 인연 기록`
        : `${names}님의 운명 기록`;

  const reportKicker = isDestiny ? "Destiny Report" : isReunion ? "Reunion Report" : "Fortune Report";

  const defaultTab: AnalysisTabId = isDestiny
    ? "destiny"
    : result.overview
      ? "overview"
      : isReunion
        ? "reunion"
        : isTwoPerson
          ? "compatibility"
          : "saju";

  return (
    <div className="mx-auto max-w-6xl px-5">
      <header className="pb-10 pt-14 text-center md:pt-20">
        <p className="font-display text-sm uppercase tracking-[0.35em] text-primary">{reportKicker}</p>
        <h1 className="mx-auto mt-4 max-w-3xl text-2xl font-semibold leading-snug text-foreground sm:text-4xl">
          {reportHeadline}
        </h1>
        <OrnamentDivider className="mt-6" />
        <p className="mx-auto mt-6 flex max-w-xl items-start gap-2 rounded-sm border border-primary/30 px-4 py-3 text-left text-xs leading-relaxed text-gold-soft">
          <Info className="mt-0.5 size-4 shrink-0" />
          명식·지장간·십성·오행·합충형파해·대운·세운과 신강신약·격국·용신·자미두수·서양 점성술·인연운·궁합·재회운·흐름 결과는 입력된 출생정보와 확정된 판정 규칙으로 산출한 결과입니다.
        </p>
      </header>

      <div className={isTwoPerson ? "mx-auto grid max-w-3xl gap-3 sm:grid-cols-2" : "mx-auto max-w-md"}>
        {result.subjects.map((s, i) => (
          <SubjectCard key={i} info={s.info} role={isTwoPerson ? (i === 0 ? "본인" : "상대방") : "분석 대상"} />
        ))}
      </div>

      <ReportTabs defaultTab={defaultTab}>
        <TabsContent value="overview" className="mt-8 animate-fade-up">
          {result.overview ? (
            <EngineOverviewPanel overview={result.overview} />
          ) : (
            <PreparingPanel hanja="總" title="종합 분석" description="출생정보를 확정하지 못해 종합 분석을 생성할 수 없습니다. 입력을 다시 확인해 주세요." />
          )}
        </TabsContent>
        <TabsContent value="destiny" className="mt-8 animate-fade-up">
          {!isTwoPerson && result.destiny && firstSubject ? (
            <EngineDestinyPanel destiny={result.destiny} subject={firstSubject} />
          ) : (
            <PreparingPanel
              hanja="逢"
              title="솔로 인연운"
              description="솔로 인연운은 개인 출생정보를 입력하면 향후 12개월 인연 골든타임과 확률 높은 만남 장소 TOP 4를 바로 진단합니다."
            >
              <Button asChild variant="gilded">
                <Link to="/destiny">솔로 인연운 분석하러 가기</Link>
              </Button>
            </PreparingPanel>
          )}
        </TabsContent>
        <TabsContent value="reunion" className="mt-8 animate-fade-up">
          {isReunion && result.reunion ? (
            <EngineReunionPanel reunion={result.reunion} subjects={subjectInfos} />
          ) : (
            <PreparingPanel
              hanja="再"
              title="재회운 분석"
              description="재회운은 두 사람의 출생정보와 이별 시점·현재 연락 상태를 입력해야 정밀 진단할 수 있습니다."
            >
              <Button asChild variant="gilded">
                <Link to="/reunion">재회운 입력하러 가기</Link>
              </Button>
            </PreparingPanel>
          )}
        </TabsContent>
        <TabsContent value="saju" className="mt-8 animate-fade-up space-y-10">
          {result.subjects.map((s, i) => (
            <EngineSajuPanel key={i} info={s.info} chart={s.saju} />
          ))}
        </TabsContent>
        <TabsContent value="ziwei" className="mt-8 animate-fade-up space-y-10">
          {result.subjects.map((s, i) => (
            <EngineZiweiPanel key={i} info={s.info} ziwei={s.ziwei} />
          ))}
        </TabsContent>
        <TabsContent value="astrology" className="mt-8 animate-fade-up space-y-10">
          {result.subjects.map((s, i) => (
            <EngineAstrologyPanel key={i} info={s.info} astrology={s.astrology} />
          ))}
        </TabsContent>
        <TabsContent value="compatibility" className="mt-8 animate-fade-up">
          {isTwoPerson ? (
            result.compatibility ? (
              <EngineCompatibilityPanel compatibility={result.compatibility} subjects={subjectInfos} />
            ) : (
              <PreparingPanel hanja="緣" title="연애 궁합" description="두 사람의 명식 중 한쪽 이상을 확정하지 못해 궁합을 산출할 수 없습니다. 출생정보를 확인해 주세요." />
            )
          ) : (
            <PreparingPanel hanja="緣" title="연애 궁합" description="궁합은 두 사람의 출생정보가 필요합니다. 상대방 정보를 함께 입력해 주세요.">
              <Button asChild variant="gilded">
                <Link to="/compatibility">두 사람의 궁합 입력하기</Link>
              </Button>
            </PreparingPanel>
          )}
        </TabsContent>
        <TabsContent value="flow" className="mt-8 animate-fade-up">
          {result.flow ? (
            <EngineFlowPanel flow={result.flow} />
          ) : (
            <PreparingPanel hanja="運" title="미래의 관계 흐름" description="대운·세운 계산 정보를 확인할 수 없어 흐름을 표시하지 못했습니다. 출생정보를 확인해 주세요." />
          )}
        </TabsContent>
      </ReportTabs>

      <ReportActions />
    </div>
  );
}

/* ---------- Clearly labelled fictional design preview ---------- */

function SampleReport() {
  const report = sampleReport;
  const [me, partner] = report.subjects;
  const visuals: Partial<Record<AnalysisTabId, ReactNode>> = {
    saju: <SajuChart saju={report.saju} />,
    ziwei: <ZiweiChart ziwei={report.ziwei} name={me.name} />,
    astrology: <AstroChart astrology={report.astrology} />,
    compatibility: <CompatibilityChart compatibility={report.compatibility} subjects={report.subjects} />,
    flow: <FlowTimeline flow={report.flow} />,
  };

  return (
    <div className="mx-auto max-w-6xl px-5">
      <div className="sticky top-16 z-40 -mx-5 border-b border-primary/40 bg-primary/15 px-5 py-2.5 text-center text-xs text-gold-soft backdrop-blur-md md:top-20">
        예시 화면입니다 · 가상의 인물과 내용으로, 실제 계산 결과가 아닙니다
      </div>
      <header className="pb-10 pt-14 text-center md:pt-20">
        <p className="font-display text-sm uppercase tracking-[0.35em] text-primary">Sample Preview</p>
        <h1 className="mx-auto mt-4 max-w-3xl text-2xl font-semibold leading-snug text-foreground sm:text-4xl">{report.headline}</h1>
        <OrnamentDivider className="mt-6" />
        <p className="mx-auto mt-6 max-w-md text-sm text-muted-foreground">
          리포트 화면 구성을 보여주기 위한 예시입니다. 내 결과를 보려면{" "}
          <Link to="/saju" className="text-primary underline-offset-4 hover:underline">
            출생정보를 입력
          </Link>
          해 주세요.
        </p>
      </header>

      <div className="mx-auto grid max-w-3xl gap-3 sm:grid-cols-2">
        <SubjectCard info={me} role="예시 인물" />
        {partner && <SubjectCard info={partner} role="예시 인물" />}
      </div>

      <ReportTabs>
        {report.sections.map((s) => (
          <TabsContent key={s.id} value={s.id} className="mt-8 animate-fade-up">
            <AnalysisPanel section={s} visual={visuals[s.id]} />
          </TabsContent>
        ))}
        <TabsContent value="destiny" className="mt-8 animate-fade-up">
          <PreparingPanel
            hanja="逢"
            title="솔로 인연운"
            description="출생정보를 입력하면 향후 12개월 인연 골든타임과 어디서 만날 확률이 높은지 바로 확인할 수 있습니다."
          >
            <Button asChild variant="gilded">
              <Link to="/destiny">솔로 인연운 분석하러 가기</Link>
            </Button>
          </PreparingPanel>
        </TabsContent>
        <TabsContent value="reunion" className="mt-8 animate-fade-up">
          <PreparingPanel
            hanja="再"
            title="재회운 분석"
            description="두 사람의 출생정보와 이별 시점·현재 연락 상태를 입력하면 재회 지수와 향후 12개월 골든타임을 바로 확인할 수 있습니다."
          >
            <Button asChild variant="gilded">
              <Link to="/reunion">재회운 분석하러 가기</Link>
            </Button>
          </PreparingPanel>
        </TabsContent>
      </ReportTabs>

      <ReportActions />
    </div>
  );
}
