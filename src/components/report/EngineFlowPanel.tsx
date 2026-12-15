import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import type { SajuFlowResult } from "@/lib/saju/flow";
import { cn } from "@/lib/utils";

import { FlowTimeline } from "./FlowTimeline";

const TONE_BADGE = {
  rise: { label: "상승", style: "border-primary/40 bg-primary/10 text-primary" },
  steady: { label: "안정", style: "border-border bg-ink/50 text-water" },
  caution: { label: "주의", style: "border-border bg-ink/50 text-fire" },
} as const;

export function EngineFlowPanel({ flow }: { flow: SajuFlowResult }) {
  return (
    <div className="space-y-6">
      <section className="panel frame-corners rounded-sm p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs tracking-[0.3em] text-primary">대운 · 세운 흐름 (大運·歲運)</p>
            <h2 className="mt-2 text-xl font-semibold text-foreground sm:text-2xl">{flow.headline}</h2>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="rounded-sm border border-primary/40 bg-primary/10 px-2.5 py-1 text-primary">
              상승 {flow.toneCounts.rise}년
            </span>
            <span className="rounded-sm border border-border bg-ink/40 px-2.5 py-1 text-water">
              안정 {flow.toneCounts.steady}년
            </span>
            <span className="rounded-sm border border-border bg-ink/40 px-2.5 py-1 text-fire">
              주의 {flow.toneCounts.caution}년
            </span>
          </div>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{flow.summary}</p>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div className="rounded-sm border border-border bg-ink/40 p-4 text-xs leading-relaxed text-foreground">
            <span className="font-serif text-primary">升</span> {flow.highlights[0]}
          </div>
          <div className="rounded-sm border border-border bg-ink/40 p-4 text-xs leading-relaxed text-muted-foreground">
            <span className="font-serif text-gold-soft">慎</span> {flow.cautions[0]}
          </div>
        </div>
      </section>

      {flow.daeunSummaries.length > 0 && (
        <section className="panel rounded-sm p-6 sm:p-8">
          <h3 className="text-lg font-semibold text-foreground">
            {flow.kind === "couple" ? "두 사람의 현재 대운(10년 주기) 비교" : "10년 대운 흐름 및 용신 적합도"}
          </h3>

          {flow.kind === "couple" ? (
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {flow.daeunSummaries.map((d) => (
                <div key={d.name} className="rounded-sm border border-border bg-ink/40 p-4">
                  <div className="flex items-baseline justify-between">
                    <span className="text-sm font-medium text-foreground">
                      {d.name} {d.currentAge ? `(${d.currentAge}세)` : ""}
                    </span>
                    <span className="text-xs text-muted-foreground">{d.direction}</span>
                  </div>
                  {d.currentDaeun ? (
                    <>
                      <div className="mt-2 flex items-center gap-2">
                        <span className="font-serif text-lg text-gold-soft">
                          {d.currentDaeun.pillarLabel}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          ({d.currentDaeun.startAge}–{d.currentDaeun.endAge}세)
                        </span>
                        <span
                          className={cn(
                            "rounded-sm border px-2 py-0.5 text-[11px]",
                            TONE_BADGE[d.currentDaeun.tone].style,
                          )}
                        >
                          {TONE_BADGE[d.currentDaeun.tone].label}
                        </span>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{d.currentDaeun.note}</p>
                    </>
                  ) : (
                    <p className="mt-2 text-xs text-muted-foreground">대운 정보를 산출할 수 없습니다.</p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            (() => {
              const personDaeun = flow.daeunSummaries[0];
              if (!personDaeun || personDaeun.periods.length === 0) {
                return <p className="mt-3 text-sm text-muted-foreground">대운 정보를 산출할 수 없습니다.</p>;
              }
              return (
                <ol className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
                  {personDaeun.periods.map((p) => (
                    <li
                      key={p.startAge}
                      className={cn(
                        "rounded-sm border p-3",
                        p.isCurrent ? "border-primary bg-primary/10" : "border-border bg-ink/30",
                      )}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs text-muted-foreground">
                          {p.startAge}–{p.endAge}세
                        </span>
                        <span className={cn("rounded-sm border px-1.5 py-0.5 text-[10px]", TONE_BADGE[p.tone].style)}>
                          {TONE_BADGE[p.tone].label}
                        </span>
                      </div>
                      <p className="mt-1.5 font-serif text-base text-foreground">{p.pillarLabel}</p>
                      <p className="mt-0.5 text-[11px] text-gold-soft">
                        {p.stemGod} · {p.branchGod}
                      </p>
                      {p.isCurrent && (
                        <span className="mt-1.5 inline-block text-[10px] font-medium text-primary">현재 대운</span>
                      )}
                    </li>
                  ))}
                </ol>
              );
            })()
          )}
        </section>
      )}

      <section className="panel rounded-sm p-6 sm:p-8">
        <FlowTimeline flow={flow.timeline} />

        <Accordion type="single" collapsible className="mt-8">
          <AccordionItem value="flow-details" className="border-border">
            <AccordionTrigger className="text-gold-soft">연도별 상세 오행·십성·합충 근거 보기</AccordionTrigger>
            <AccordionContent>
              <dl className="space-y-4">
                {flow.yearDetails.map((item) => (
                  <div key={item.year} className="border-b border-border pb-3 last:border-b-0">
                    <dt className="flex items-center gap-2 text-xs font-medium text-gold-soft">
                      <span>
                        {item.year}년 · {item.pillarLabel}
                      </span>
                      <span className={cn("rounded-sm border px-1.5 py-0.5 text-[10px]", TONE_BADGE[item.tone].style)}>
                        {TONE_BADGE[item.tone].label} ({item.score}점)
                      </span>
                    </dt>
                    <dd className="mt-1 text-sm font-medium text-foreground">{item.title}</dd>
                    {item.breakdown.map((line) => (
                      <dd key={line} className="mt-1 text-xs leading-relaxed text-muted-foreground">
                        {line}
                      </dd>
                    ))}
                  </div>
                ))}
              </dl>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </section>
    </div>
  );
}
