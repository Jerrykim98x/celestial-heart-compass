import { useState } from "react";
import type { OverviewSynthesisResult, RichOverviewSection } from "@/lib/overview/synthesize";

function splitIntoParagraphs(text: string): string[] {
  const sentences = text
    .split(/(?<=[.!?。])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (sentences.length <= 2) {
    return [text];
  }

  const chunks: string[] = [];
  for (let i = 0; i < sentences.length; i += 3) {
    chunks.push(sentences.slice(i, i + 3).join(" "));
  }
  return chunks;
}

export function EngineOverviewPanel({ overview }: { overview: OverviewSynthesisResult }) {
  const isAi = overview?.sourceMode === "ai";
  const keywords = Array.isArray(overview?.keywords) ? overview.keywords : [];
  const evidence = Array.isArray(overview?.evidence) ? overview.evidence : [];

  const sections: RichOverviewSection[] =
    Array.isArray(overview?.sections) && overview.sections.length > 0
      ? overview.sections
      : (Array.isArray(overview?.details) ? overview.details : []).map((d, i) => ({
          category: `핵심 ${i + 1}`,
          heading: d.heading,
          oneLiner: "",
          body: d.body,
          checkpoints: [],
          advice: "",
        }));

  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");

  const visibleSections =
    selectedCategory === "ALL"
      ? sections
      : sections.filter((s) => s.category === selectedCategory);

  return (
    <article className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="space-y-6">
        {/* 1. 한눈에 보는 인생 총평 카드 */}
        <header className="panel frame-corners rounded-sm p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-4">
              <span className="hidden size-12 shrink-0 place-items-center border border-primary/50 font-serif text-lg text-primary sm:grid">
                總
              </span>
              <div>
                <p className="text-xs tracking-[0.25em] text-primary">종합 인생 심층 리포트</p>
                <h2 className="mt-1.5 text-xl font-semibold leading-snug text-foreground sm:text-2xl">
                  {overview.title}
                </h2>
              </div>
            </div>
            <div className="flex flex-col items-end gap-1">
              <span className="rounded-sm border border-primary/40 bg-primary/10 px-2.5 py-1 text-[11px] text-gold-soft">
                {isAi ? "AI 심층 통합 해석" : "기본 통합 해석"}
              </span>
              {!isAi && overview.fallbackReason && (
                <span className="max-w-xs text-right text-[11px] leading-snug text-muted-foreground">
                  {overview.fallbackReason}
                </span>
              )}
            </div>
          </div>

          <div className="mt-6 space-y-3 border-l-2 border-primary/60 pl-4 text-sm leading-7 text-foreground/90 sm:text-[15px]">
            {splitIntoParagraphs(overview.summary).map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>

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

        {/* 2. 영역별 빠른 선택 필터 */}
        {sections.length > 1 && (
          <nav className="flex flex-wrap gap-2" aria-label="풀이 영역 선택">
            <button
              type="button"
              onClick={() => setSelectedCategory("ALL")}
              className={`rounded-sm border px-3 py-1.5 text-xs transition-colors ${
                selectedCategory === "ALL"
                  ? "border-primary bg-primary/15 font-medium text-gold-soft"
                  : "border-border bg-ink/40 text-muted-foreground hover:border-primary/40 hover:text-foreground"
              }`}
            >
              전체 한눈에 보기 ({sections.length})
            </button>
            {sections.map((s) => (
              <button
                key={s.category}
                type="button"
                onClick={() => setSelectedCategory(s.category)}
                className={`rounded-sm border px-3 py-1.5 text-xs transition-colors ${
                  selectedCategory === s.category
                    ? "border-primary bg-primary/15 font-medium text-gold-soft"
                    : "border-border bg-ink/40 text-muted-foreground hover:border-primary/40 hover:text-foreground"
                }`}
              >
                {s.category}
              </button>
            ))}
          </nav>
        )}

        {/* 3. 영역별 상세 풀이 카드 목록 */}
        <section className="space-y-5" aria-label="영역별 상세 풀이">
          {visibleSections.map((sec) => {
            const index = sections.findIndex((item) => item.category === sec.category);
            const paragraphs = splitIntoParagraphs(sec.body);
            const checkpoints = Array.isArray(sec.checkpoints) ? sec.checkpoints : [];

            return (
              <div key={sec.category} className="panel rounded-sm p-6 sm:p-8">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-display text-xs tracking-wider text-primary">
                    {String((index >= 0 ? index : 0) + 1).padStart(2, "0")}
                  </span>
                  <span className="rounded-sm border border-primary/35 bg-primary/10 px-2.5 py-0.5 text-[11px] font-medium text-gold-soft">
                    {sec.category}
                  </span>
                  <h3 className="text-base font-semibold text-foreground sm:text-lg">{sec.heading}</h3>
                </div>

                {sec.oneLiner && (
                  <p className="mt-4 rounded-sm border border-border/80 bg-ink/50 px-4 py-3 text-sm font-medium leading-relaxed text-gold-soft">
                    “{sec.oneLiner}”
                  </p>
                )}

                <div className="mt-5 space-y-3.5 text-sm leading-7 text-foreground/85 sm:text-[15px]">
                  {paragraphs.map((p, pIdx) => (
                    <p key={pIdx}>{p}</p>
                  ))}
                </div>

                {checkpoints.length > 0 && (
                  <div className="mt-5 rounded-sm border border-border/70 bg-ink/35 p-4">
                    <p className="text-[11px] font-medium tracking-wider text-primary">핵심 요약 포인트</p>
                    <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-foreground/85 sm:text-[13px]">
                      {checkpoints.map((cp, cIdx) => (
                        <li key={cIdx} className="flex items-start gap-2">
                          <span className="mt-1 size-1.5 shrink-0 rounded-full bg-primary/80" />
                          <span>{cp}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {sec.advice && (
                  <div className="mt-5 flex items-start gap-2.5 border-t border-border/70 pt-4 text-xs leading-relaxed text-muted-foreground sm:text-[13px]">
                    <span className="shrink-0 rounded-sm border border-primary/30 px-2 py-0.5 text-[10px] font-medium text-primary">
                      현실 처방
                    </span>
                    <p>{sec.advice}</p>
                  </div>
                )}
              </div>
            );
          })}
        </section>
      </div>

      {/* 4. 우측 사이드바: 핵심 근거 정리 */}
      <aside className="panel h-fit rounded-sm p-6 lg:sticky lg:top-28" aria-labelledby="overview-evidence">
        <h3 id="overview-evidence" className="flex items-center gap-2 text-base font-semibold text-foreground">
          <span className="font-serif text-primary">據</span> 명리·점성 원리 근거
        </h3>
        <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
          위 풀이는 아래 세 체계의 실제 계산 결과를 바탕으로 작성되었습니다.
        </p>
        <dl className="mt-4 space-y-3">
          {evidence.map((e, i) => (
            <div key={`${e.label}-${i}`} className="rounded-sm border border-border bg-ink/40 p-3.5">
              <dt className="text-[11px] tracking-wider text-muted-foreground">{e.label}</dt>
              <dd className="mt-1 font-serif text-sm text-foreground">{e.value}</dd>
              {e.note && <dd className="mt-0.5 text-xs text-gold-soft/80">{e.note}</dd>}
            </div>
          ))}
        </dl>
        <p className="mt-4 text-[11px] leading-relaxed text-muted-foreground/80">
          {isAi
            ? `계산 엔진이 도출한 확정 수치만을 근거로 AI(${overview.aiModel ?? "Gemini"})가 풀어낸 해석입니다.`
            : "계산 엔진이 도출한 확정 수치만을 근거로 정리한 해석입니다."}
        </p>
      </aside>
    </article>
  );
}
