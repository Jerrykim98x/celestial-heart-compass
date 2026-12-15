import { AlertTriangle, Info } from "lucide-react";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import type { BirthInfo } from "@/lib/domain/types";
import type { SajuCompatibilityResult } from "@/lib/saju/compatibility";
import { cn } from "@/lib/utils";

import { CompatibilityChart } from "./CompatibilityChart";
import { ELEMENT_META } from "./element-style";

export function EngineCompatibilityPanel({
  compatibility,
  subjects,
}: {
  compatibility: SajuCompatibilityResult;
  subjects: BirthInfo[];
}) {
  const partialHour = !compatibility.includesHour.a || !compatibility.includesHour.b;

  return (
    <div className="space-y-6">
      <section className="panel frame-corners rounded-sm p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs tracking-[0.3em] text-primary">사주 연애 궁합 · 五行·日柱·用神</p>
            <h2 className="mt-2 text-xl font-semibold text-foreground sm:text-2xl">{compatibility.grade}</h2>
          </div>
          <span className="rounded-sm border border-primary/40 bg-primary/10 px-3 py-1 text-xs text-gold-soft">
            종합 {compatibility.score}점 / 100점
          </span>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{compatibility.summary}</p>

        {partialHour && (
          <p className="mt-4 flex items-start gap-2 rounded-sm border border-border bg-ink/40 px-3.5 py-2.5 text-xs leading-relaxed text-gold-soft">
            <Info className="mt-0.5 size-4 shrink-0" />
            한 분 이상의 출생시간이 미상이므로 시주를 임의로 추정하지 않고 연·월·일 6자 기준으로 산출했습니다.
          </p>
        )}

        <div className="mt-8">
          <CompatibilityChart compatibility={compatibility} subjects={subjects} />
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <div className="panel rounded-sm p-6">
          <h3 className="text-base font-semibold text-foreground">강점 및 조화 포인트</h3>
          <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-foreground">
            {compatibility.highlights.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span className="mt-1 font-serif text-xs text-primary">合</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="panel rounded-sm p-6">
          <h3 className="flex items-center gap-2 text-base font-semibold text-foreground">
            <AlertTriangle className="size-4 text-primary" /> 조율이 필요한 포인트
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-muted-foreground">
            {compatibility.cautions.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span className="mt-1 font-serif text-xs text-gold-soft">沖</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="panel rounded-sm p-6 sm:p-8">
        <h3 className="text-lg font-semibold text-foreground">양방향 용신·희신 상호 보완</h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {compatibility.directionalFit.map((fit) => (
            <div key={`${fit.fromName}-${fit.toName}`} className="rounded-sm border border-border bg-ink/40 p-4">
              <div className="flex items-baseline justify-between">
                <span className="text-sm font-medium text-foreground">
                  {fit.fromName} → {fit.toName}
                </span>
                <span className="font-display text-lg text-gold-soft">{fit.score}점</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{fit.note}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {fit.matchedGood.map((el) => (
                  <span
                    key={`good-${el}`}
                    className={cn(
                      "rounded-sm border border-border px-2 py-0.5 text-[11px]",
                      ELEMENT_META[el].text,
                    )}
                  >
                    + {ELEMENT_META[el].hanja} {ELEMENT_META[el].label} 보완
                  </span>
                ))}
                {fit.matchedCaution.map((el) => (
                  <span
                    key={`caution-${el}`}
                    className="rounded-sm border border-border px-2 py-0.5 text-[11px] text-muted-foreground"
                  >
                    ! {ELEMENT_META[el].hanja} {ELEMENT_META[el].label} 자극
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        <Accordion type="single" collapsible className="mt-6">
          <AccordionItem value="compat-details" className="border-border">
            <AccordionTrigger className="text-gold-soft">5대 항목별 상세 계산 근거 보기</AccordionTrigger>
            <AccordionContent>
              <dl className="space-y-4">
                {compatibility.details.map((d) => (
                  <div key={d.label}>
                    <dt className="text-xs font-medium text-gold-soft">{d.label}</dt>
                    <dd className="mt-1 text-sm font-medium text-foreground">{d.finding}</dd>
                    <dd className="mt-1 text-xs leading-relaxed text-muted-foreground">{d.detail}</dd>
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
