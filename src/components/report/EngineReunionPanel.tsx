import type { BirthInfo } from "@/lib/domain/types";
import type { PartnerInitiationForecast, ReunionAnalysisResult, ReunionTimeWindow } from "@/lib/saju/reunion";

const MONTH_TONE_STYLE: Record<
  ReunionTimeWindow["tone"],
  { label: string; badgeClass: string; borderClass: string }
> = {
  golden: {
    label: "골든타임",
    badgeClass: "border-primary/60 bg-primary/20 text-gold-soft",
    borderClass: "border-primary/50 bg-primary/5",
  },
  favorable: {
    label: "유리",
    badgeClass: "border-emerald-500/40 bg-emerald-500/15 text-emerald-300",
    borderClass: "border-emerald-500/30 bg-ink/40",
  },
  neutral: {
    label: "평온",
    badgeClass: "border-border bg-ink/50 text-muted-foreground",
    borderClass: "border-border bg-ink/35",
  },
  caution: {
    label: "주의",
    badgeClass: "border-rose-500/40 bg-rose-500/15 text-rose-300",
    borderClass: "border-rose-500/30 bg-rose-950/15",
  },
};

const YEAR_TONE_LABEL: Record<"rise" | "steady" | "caution", { text: string; className: string }> = {
  rise: { text: "상승 흐름", className: "border-primary/50 bg-primary/15 text-gold-soft" },
  steady: { text: "안정 흐름", className: "border-border bg-ink/50 text-muted-foreground" },
  caution: { text: "신중 구간", className: "border-rose-500/40 bg-rose-500/15 text-rose-300" },
};

const INITIATION_LEVEL_STYLE: Record<PartnerInitiationForecast["level"], string> = {
  높음: "border-primary/60 bg-primary/20 text-gold-soft",
  보통: "border-emerald-500/40 bg-emerald-500/15 text-emerald-300",
  낮음: "border-amber-500/40 bg-amber-500/15 text-amber-200",
  "매우 낮음": "border-rose-500/40 bg-rose-500/15 text-rose-300",
};

export function EngineReunionPanel({
  reunion,
  subjects,
}: {
  reunion: ReunionAnalysisResult;
  subjects: BirthInfo[];
}) {
  const names = subjects.map((s) => s.name).join(" × ");
  const partnerName = subjects[1]?.name ?? "상대방";
  const initiation = reunion.partnerInitiation;

  return (
    <article className="space-y-6">
      {/* 1. 종합 재회 지수 및 연락 상태 전략 */}
      <header className="panel frame-corners rounded-sm p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs tracking-[0.25em] text-primary">재회운 정량 분석 · 四柱 · 紫微 · 星</p>
            <h2 className="mt-2 text-2xl font-semibold text-foreground sm:text-3xl">
              {names} — {reunion.grade}
            </h2>
            <p className="mt-4 border-l-2 border-primary/60 pl-4 text-sm leading-7 text-foreground/90">
              {reunion.summary}
            </p>
          </div>

          <div className="grid min-w-[220px] grid-cols-2 gap-3 sm:min-w-[260px]">
            <div className="rounded-sm border border-primary/40 bg-ink/60 p-4 text-center">
              <p className="text-[11px] tracking-wider text-muted-foreground">종합 재회 지수</p>
              <p className="mt-1 font-display text-3xl font-semibold text-primary">
                {reunion.reunionScore}
                <span className="ml-0.5 text-xs font-normal text-muted-foreground">/100</span>
              </p>
              <p className="mt-2 border-t border-border/70 pt-1.5 text-[10px] text-muted-foreground">
                잠재력 {reunion.bondPotentialScore}점 ({reunion.contactAdjustment >= 0 ? `+${reunion.contactAdjustment}` : reunion.contactAdjustment})
              </p>
            </div>

            {initiation && (
              <div className="rounded-sm border border-primary/30 bg-ink/60 p-4 text-center">
                <p className="text-[11px] tracking-wider text-muted-foreground">상대 선연락 가능성</p>
                <p className="mt-1 font-display text-3xl font-semibold text-gold-soft">
                  {initiation.probability}
                  <span className="ml-0.5 text-xs font-normal text-muted-foreground">%</span>
                </p>
                <p className="mt-2 border-t border-border/70 pt-1.5 text-[10px] text-gold-soft/90">
                  {initiation.level} · {reunion.contactStatusLabel}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* 현재 연락 상태 맞춤 전략 */}
        <div className="mt-6 rounded-sm border border-primary/35 bg-primary/10 p-4 sm:p-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-sm border border-primary/50 bg-ink/60 px-2 py-0.5 text-[11px] font-medium text-gold-soft">
              현재 상태: {reunion.contactStatusLabel}
            </span>
            <h3 className="text-sm font-semibold text-foreground">{reunion.contactStrategyHeadline}</h3>
          </div>
          <p className="mt-2 text-xs leading-6 text-foreground/85 sm:text-sm">{reunion.contactGuidance}</p>
        </div>
      </header>

      {/* 2. 상대방 쪽에서 먼저 연락 올 가능성 심층 카드 */}
      {initiation && (
        <section className="panel rounded-sm p-6 sm:p-7" aria-label="상대방 선연락 가능성">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="flex items-center gap-2 text-base font-semibold text-foreground">
                  <span className="font-serif text-primary">信</span> {partnerName}님 쪽에서 먼저 연락 올 가능성
                </h3>
                <span className={`rounded-sm border px-2 py-0.5 text-[11px] font-medium ${INITIATION_LEVEL_STYLE[initiation.level]}`}>
                  {initiation.probability}% · {initiation.level}
                </span>
                <span className="rounded-sm border border-primary/35 bg-ink/50 px-2 py-0.5 text-[11px] text-gold-soft">
                  {initiation.whoMovesFirst}
                </span>
              </div>
              <p className="mt-2 text-sm font-medium text-foreground">{initiation.headline}</p>
            </div>
            <span className="rounded-sm border border-border bg-ink/50 px-3 py-1.5 text-xs text-muted-foreground">
              성향: <strong className="font-medium text-foreground">{initiation.tendencyLabel}</strong>
            </span>
          </div>

          <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-border/60">
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{ width: `${initiation.probability}%` }}
            />
          </div>

          <p className="mt-4 text-xs leading-6 text-foreground/85 sm:text-sm">{initiation.summary}</p>

          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <div className="rounded-sm border border-border/80 bg-ink/40 p-4">
              <p className="text-[11px] font-medium tracking-wider text-primary">먼저 연락하게 만드는 요인</p>
              <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-foreground/85">
                {initiation.drivers.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-sm border border-border/80 bg-ink/40 p-4">
              <p className="text-[11px] font-medium tracking-wider text-rose-300">연락을 망설이게 만드는 요인</p>
              <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-foreground/85">
                {initiation.blockers.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-rose-400" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {initiation.likelyMonths.length > 0 && (
            <div className="mt-5 border-t border-border/70 pt-4">
              <p className="text-[11px] font-medium tracking-wider text-muted-foreground">
                {partnerName}님 쪽 연락 · 신호 유력 시기 TOP {initiation.likelyMonths.length}
              </p>
              <div className="mt-2.5 grid gap-3 sm:grid-cols-2">
                {initiation.likelyMonths.map((win, idx) => (
                  <div key={win.label} className="rounded-sm border border-primary/35 bg-primary/5 p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-foreground">
                        {idx + 1}순위 · {win.label}{" "}
                        <span className="font-serif font-normal text-gold-soft">({win.monthPillar})</span>
                      </span>
                      <span className="font-display text-xs font-semibold text-gold-soft">신호 지수 {win.score}</span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{win.reason}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* 3. 4대 핵심 영역 점수 & 이별 시점 운세 진단 */}
      <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <section className="panel rounded-sm p-6 sm:p-7" aria-label="4대 재회 지표">
          <h3 className="flex items-center gap-2 text-base font-semibold text-foreground">
            <span className="font-serif text-primary">衡</span> 4대 재회 잠재력 세부 지표
          </h3>
          <div className="mt-5 space-y-4">
            {reunion.dimensions.map((dim) => {
              const pct = Math.max(0, Math.min(100, Math.round((dim.score / dim.maxScore) * 100)));
              return (
                <div key={dim.label} className="rounded-sm border border-border/80 bg-ink/40 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-foreground">{dim.label}</span>
                    <span className="font-display text-sm font-semibold text-gold-soft">
                      {dim.score} <span className="text-xs font-normal text-muted-foreground">/ {dim.maxScore}</span>
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-border/60">
                    <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${pct}%` }} />
                  </div>
                  <p className="mt-2.5 text-xs leading-relaxed text-muted-foreground">{dim.summary}</p>
                </div>
              );
            })}
          </div>
        </section>

        <div className="space-y-6">
          {/* 이별 시점 진단 */}
          <section className="panel rounded-sm p-6 sm:p-7" aria-label="이별 시점 운세 진단">
            <h3 className="flex items-center gap-2 text-base font-semibold text-foreground">
              <span className="font-serif text-primary">時</span> 이별 시점 운세 파동 진단
            </h3>
            {reunion.breakupDiagnosis.provided && (
              <div className="mt-3 flex flex-wrap gap-2 text-xs">
                <span className="rounded-sm border border-primary/40 bg-primary/10 px-2.5 py-1 text-gold-soft">
                  {reunion.breakupDiagnosis.yearMonthLabel}
                </span>
                {reunion.breakupDiagnosis.pillarLabel && (
                  <span className="rounded-sm border border-border bg-ink/50 px-2.5 py-1 font-serif text-foreground">
                    {reunion.breakupDiagnosis.pillarLabel}
                  </span>
                )}
              </div>
            )}
            <p className="mt-3 text-sm font-semibold text-foreground">{reunion.breakupDiagnosis.headline}</p>
            <p className="mt-2 text-xs leading-6 text-foreground/85 sm:text-[13px]">
              {reunion.breakupDiagnosis.detail}
            </p>
          </section>

          {/* 긍정 근거 & 주의 포인트 */}
          <section className="panel rounded-sm p-6 sm:p-7" aria-label="재회 핵심 포인트">
            <h3 className="flex items-center gap-2 text-base font-semibold text-foreground">
              <span className="font-serif text-primary">鑑</span> 핵심 강점 · 주의 포인트
            </h3>
            {reunion.highlights.length > 0 && (
              <div className="mt-4">
                <p className="text-[11px] font-medium tracking-wider text-primary">긍정적 재회 근거</p>
                <ul className="mt-2 space-y-2 text-xs leading-relaxed text-foreground/85">
                  {reunion.highlights.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {reunion.cautions.length > 0 && (
              <div className="mt-5 border-t border-border/70 pt-4">
                <p className="text-[11px] font-medium tracking-wider text-rose-300">주의 · 금기 포인트</p>
                <ul className="mt-2 space-y-2 text-xs leading-relaxed text-foreground/85">
                  {reunion.cautions.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-rose-400" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        </div>
      </div>

      {/* 4. 향후 12개월 재접촉 골든타임 TOP 3 */}
      <section className="panel rounded-sm p-6 sm:p-7" aria-label="재접촉 골든타임 TOP 3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="flex items-center gap-2 text-base font-semibold text-foreground">
            <span className="font-serif text-primary">吉</span> 향후 12개월 재접촉 골든타임 TOP 3
          </h3>
          <span className="text-xs text-muted-foreground">양측 일지(배우자궁) 합동 · 해충 · 용신 유입 기준</span>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {reunion.topGoldenWindows.map((win, idx) => (
            <div key={win.label} className="rounded-sm border border-primary/45 bg-primary/10 p-4">
              <div className="flex items-center justify-between">
                <span className="font-display text-xs tracking-wider text-primary">TOP {idx + 1}</span>
                <span className="font-display text-sm font-semibold text-gold-soft">{win.score}점</span>
              </div>
              <p className="mt-2 text-base font-semibold text-foreground">
                {win.label}{" "}
                <span className="font-serif text-xs font-normal text-gold-soft">({win.monthPillar})</span>
              </p>
              <ul className="mt-2.5 space-y-1 text-xs leading-relaxed text-foreground/85">
                {win.reasons.map((r, rIdx) => (
                  <li key={rIdx}>· {r}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* 전체 12개월 월운 캘린더 */}
        <div className="mt-7 border-t border-border/70 pt-6">
          <p className="text-xs font-medium tracking-wider text-muted-foreground">향후 12개월 월별 재회 기류</p>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {reunion.monthlyWindows.map((m) => {
              const style = MONTH_TONE_STYLE[m.tone];
              return (
                <div key={m.label} className={`rounded-sm border p-3.5 ${style.borderClass}`}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-foreground">
                      {m.label} <span className="font-serif font-normal text-muted-foreground">({m.monthPillar})</span>
                    </span>
                    <span className={`rounded-sm border px-1.5 py-0.5 text-[10px] ${style.badgeClass}`}>
                      {style.label} · {m.score}
                    </span>
                  </div>
                  <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">{m.reasons[0]}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. 향후 3년 연도별 재회 흐름 */}
      <section className="panel rounded-sm p-6 sm:p-7" aria-label="향후 3년 세운 흐름">
        <h3 className="flex items-center gap-2 text-base font-semibold text-foreground">
          <span className="font-serif text-primary">運</span> 향후 3년 연도별 관계 흐름
        </h3>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {reunion.yearlyOutlook.map((yr) => {
            const badge = YEAR_TONE_LABEL[yr.tone];
            return (
              <div key={yr.year} className="rounded-sm border border-border bg-ink/40 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-foreground">
                    {yr.year}년 <span className="font-serif text-xs font-normal text-gold-soft">({yr.yearPillar})</span>
                  </span>
                  <span className={`rounded-sm border px-2 py-0.5 text-[10px] ${badge.className}`}>
                    {badge.text} · {yr.score}점
                  </span>
                </div>
                <p className="mt-2.5 text-xs leading-6 text-foreground/85">{yr.summary}</p>
              </div>
            );
          })}
        </div>
      </section>
    </article>
  );
}
