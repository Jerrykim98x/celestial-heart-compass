import type { OverviewSynthesisResult } from "@/lib/overview/synthesize";

export function EngineOverviewPanel({ overview }: { overview: OverviewSynthesisResult }) {
  const isAi = overview?.sourceMode === "ai";
  const keywords = Array.isArray(overview?.keywords) ? overview.keywords : [];
  const snapshots = Array.isArray(overview?.snapshots) ? overview.snapshots : [];
  const details = Array.isArray(overview?.details) ? overview.details : [];
  const evidence = Array.isArray(overview?.evidence) ? overview.evidence : [];

  return (
    <article className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <div className="space-y-6">
        <header className="panel frame-corners rounded-sm p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-4">
              <span className="hidden size-14 shrink-0 place-items-center border border-primary/50 font-serif text-xl text-primary sm:grid">
                總
              </span>
              <div>
                <p className="text-xs tracking-[0.3em] text-primary">종합 분석 · 四柱·紫微·星</p>
                <h2 className="mt-2 text-xl font-semibold leading-snug text-foreground sm:text-2xl">
                  {overview.title}
                </h2>
              </div>
            </div>
            <div className="flex flex-col items-end gap-1">
              <span className="rounded-sm border border-primary/40 bg-primary/10 px-2.5 py-1 text-[11px] text-gold-soft">
                {isAi ? "AI 심층 통합 해석" : "결정론적 규칙 통합"}
              </span>
              {!isAi && overview.fallbackReason && (
                <span className="max-w-xs text-right text-[11px] leading-snug text-muted-foreground">
                  {overview.fallbackReason}
                </span>
              )}
            </div>
          </div>

          <p className="mt-6 border-l-2 border-primary/60 pl-4 text-sm leading-relaxed text-foreground/85 sm:text-base">
            {overview.summary}
          </p>

          {keywords.length > 0 && (
            <ul className="mt-5 flex flex-wrap gap-2" aria-label="핵심 키워드">
              {keywords.map((k, i) => (
                <li key={`${k}-${i}`} className="rounded-full border border-primary/30 px-3 py-1 text-xs text-gold-soft">
                  # {k}
                </li>
              ))}
            </ul>
          )}
        </header>

        <section className="grid gap-4 md:grid-cols-3" aria-label="3대 체계 핵심 요약">
          {snapshots.map((snap, i) => (
            <div key={`${snap.system}-${i}`} className="panel rounded-sm p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs tracking-wider text-primary">{snap.system}</span>
                <span className="font-serif text-sm text-gold-soft">{snap.hanja}</span>
              </div>
              <p className="mt-2 inline-block rounded-sm border border-border bg-ink/40 px-2 py-0.5 text-[11px] text-gold-soft">
                {snap.badge}
              </p>
              <h3 className="mt-2.5 font-serif text-base font-medium text-foreground">{snap.title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{snap.body}</p>
            </div>
          ))}
        </section>

        <section className="panel rounded-sm p-6 sm:p-8" aria-labelledby="overview-details">
          <h3 id="overview-details" className="text-lg font-semibold text-foreground">
            세부 통합 해석
          </h3>
          <div className="mt-5 divide-y divide-border">
            {details.map((d, i) => (
              <div key={`${d.heading}-${i}`} className="grid gap-2 py-5 first:pt-0 last:pb-0 sm:grid-cols-[180px_1fr] sm:gap-6">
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

      <aside className="panel h-fit rounded-sm p-6 lg:sticky lg:top-28" aria-labelledby="overview-evidence">
        <h3 id="overview-evidence" className="flex items-center gap-2 text-base font-semibold text-foreground">
          <span className="font-serif text-primary">據</span> 통합 분석 근거
        </h3>
        <dl className="mt-5 space-y-4">
          {evidence.map((e, i) => (
            <div key={`${e.label}-${i}`} className="rounded-sm border border-border bg-ink/40 p-4">
              <dt className="text-xs tracking-wider text-muted-foreground">{e.label}</dt>
              <dd className="mt-1 font-serif text-base text-foreground">{e.value}</dd>
              {e.note && <dd className="mt-1 text-xs text-gold-soft/80">{e.note}</dd>}
            </div>
          ))}
        </dl>
        <p className="mt-5 text-xs leading-relaxed text-muted-foreground/80">
          {isAi
            ? `사주·자미두수·점성술 계산 엔진의 확정 결과만을 근거로 AI(${overview.aiModel ?? "Gemini"})가 정리한 해석입니다.`
            : "사주팔자·자미두수·서양 점성술 계산 엔진이 도출한 실제 데이터만을 교차 정리한 결과입니다."}
        </p>
      </aside>
    </article>
  );
}
