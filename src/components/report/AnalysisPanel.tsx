import type { ReactNode } from "react";

import type { AnalysisSection } from "@/lib/domain/types";

/** Standard layout for every report tab: title, summary, details, evidence (+ optional chart). */
export function AnalysisPanel({ section, visual }: { section: AnalysisSection; visual?: ReactNode }) {
  return (
    <article className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <div className="space-y-6">
        <header className="panel frame-corners rounded-sm p-6 sm:p-8">
          <div className="flex items-start gap-4">
            <span className="hidden size-14 shrink-0 place-items-center border border-primary/50 font-serif text-xl text-primary sm:grid">
              {section.hanja}
            </span>
            <div>
              <p className="text-xs tracking-[0.3em] text-primary">{section.label}</p>
              <h2 className="mt-2 text-xl font-semibold leading-snug text-foreground sm:text-2xl">{section.title}</h2>
            </div>
          </div>
          <p className="mt-6 border-l-2 border-primary/60 pl-4 text-sm leading-relaxed text-foreground/85 sm:text-base">
            {section.summary}
          </p>
          <ul className="mt-5 flex flex-wrap gap-2" aria-label="핵심 키워드">
            {section.keywords.map((k) => (
              <li key={k} className="rounded-full border border-primary/30 px-3 py-1 text-xs text-gold-soft">
                # {k}
              </li>
            ))}
          </ul>
        </header>

        {visual && <div className="panel rounded-sm p-5 sm:p-8">{visual}</div>}

        <section className="panel rounded-sm p-6 sm:p-8" aria-labelledby={`${section.id}-details`}>
          <h3 id={`${section.id}-details`} className="text-lg font-semibold text-foreground">
            세부 설명
          </h3>
          <div className="mt-5 divide-y divide-border">
            {section.details.map((d, i) => (
              <div key={d.heading} className="grid gap-2 py-5 first:pt-0 last:pb-0 sm:grid-cols-[180px_1fr] sm:gap-6">
                <p className="flex items-baseline gap-3 font-serif text-base text-gold-soft">
                  <span className="font-display text-sm text-primary/70">{String(i + 1).padStart(2, "0")}</span>
                  {d.heading}
                </p>
                <p className="text-sm leading-relaxed text-muted-foreground">{d.body}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      <aside className="panel h-fit rounded-sm p-6 lg:sticky lg:top-28" aria-labelledby={`${section.id}-evidence`}>
        <h3 id={`${section.id}-evidence`} className="flex items-center gap-2 text-base font-semibold text-foreground">
          <span className="font-serif text-primary">據</span> 분석 근거
        </h3>
        <dl className="mt-5 space-y-4">
          {section.evidence.map((e) => (
            <div key={e.label} className="rounded-sm border border-border bg-ink/40 p-4">
              <dt className="text-xs tracking-wider text-muted-foreground">{e.label}</dt>
              <dd className="mt-1 font-serif text-base text-foreground">{e.value}</dd>
              {e.note && <dd className="mt-1 text-xs text-gold-soft/80">{e.note}</dd>}
            </div>
          ))}
        </dl>
        <p className="mt-5 text-xs leading-relaxed text-muted-foreground/70">
          현재는 미리보기용 샘플 근거입니다. 실제 서비스에서는 계산 엔진의 결과가 표시됩니다.
        </p>
      </aside>
    </article>
  );
}
