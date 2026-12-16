import type { BirthInfo } from "@/lib/domain/types";
import type { DestinyAnalysisResult, DestinyTimeWindow } from "@/lib/saju/destiny";

const MONTH_TONE_STYLE: Record<
  DestinyTimeWindow["tone"],
  { label: string; badgeClass: string; borderClass: string }
> = {
  golden: {
    label: "골든타임",
    badgeClass: "border-primary/60 bg-primary/20 text-gold-soft",
    borderClass: "border-primary/50 bg-primary/5",
  },
  favorable: {
    label: "인연 상승",
    badgeClass: "border-emerald-500/40 bg-emerald-500/15 text-emerald-300",
    borderClass: "border-emerald-500/30 bg-ink/40",
  },
  neutral: {
    label: "평온",
    badgeClass: "border-border bg-ink/50 text-muted-foreground",
    borderClass: "border-border bg-ink/35",
  },
  caution: {
    label: "신중 검증",
    badgeClass: "border-rose-500/40 bg-rose-500/15 text-rose-300",
    borderClass: "border-rose-500/30 bg-rose-950/15",
  },
};

const YEAR_TONE_LABEL: Record<"rise" | "steady" | "caution", { text: string; className: string }> = {
  rise: { text: "인연 상승기", className: "border-primary/50 bg-primary/15 text-gold-soft" },
  steady: { text: "안정 축적기", className: "border-border bg-ink/50 text-muted-foreground" },
  caution: { text: "신중 선별기", className: "border-rose-500/40 bg-rose-500/15 text-rose-300" },
};

export function EngineDestinyPanel({
  destiny,
  subject,
}: {
  destiny: DestinyAnalysisResult;
  subject: BirthInfo;
}) {
  const topMonth = destiny.topGoldenWindows[0];
  const topPlace = destiny.meetingChannels[0];

  return (
    <article className="space-y-6">
      {/* 1. 상단 핵심 요약 카드: 인연 진입 지수 + 최우선 시기 + 최우선 장소 */}
      <header className="panel frame-corners rounded-sm p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs tracking-[0.25em] text-primary">솔로 인연운 정밀 분석 · 四柱 · 紫微 · 星</p>
            <h2 className="mt-2 text-2xl font-semibold text-foreground sm:text-3xl">
              {subject.name}님의 인연운 — {destiny.grade}
            </h2>
            <p className="mt-4 border-l-2 border-primary/60 pl-4 text-sm leading-7 text-foreground/90">
              {destiny.summary}
            </p>
          </div>

          <div className="min-w-[200px] rounded-sm border border-primary/40 bg-ink/60 p-5 text-center">
            <p className="text-[11px] tracking-wider text-muted-foreground">향후 1년 인연 진입 지수</p>
            <p className="mt-1 font-display text-4xl font-semibold text-primary">
              {destiny.entryScore}
              <span className="ml-1 text-base font-normal text-muted-foreground">/ 100</span>
            </p>
            <div className="mt-3 space-y-1 border-t border-border/70 pt-2.5 text-[11px] text-muted-foreground">
              <p>배우자성: {destiny.spouseStarLabel} ({destiny.spouseStarElementKo})</p>
              {destiny.peachBlossomBranch && (
                <p className="text-gold-soft">도화지 {destiny.peachBlossomBranch} · 역마지 {destiny.travelStarBranch ?? "-"}</p>
              )}
            </div>
          </div>
        </div>

        {/* 한눈에 보는 언제 · 어디서 요약 배너 */}
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {topMonth && (
            <div className="rounded-sm border border-primary/35 bg-primary/10 p-4">
              <p className="text-[11px] font-medium tracking-wider text-primary">언제 만날 확률이 가장 높을까?</p>
              <p className="mt-1.5 text-base font-semibold text-foreground">
                {topMonth.label}{" "}
                <span className="font-serif text-xs font-normal text-gold-soft">({topMonth.monthPillar})</span>
                <span className="ml-2 font-display text-sm text-gold-soft">{topMonth.score}점</span>
              </p>
              <p className="mt-1 text-xs leading-relaxed text-foreground/85">{topMonth.reasons[0]}</p>
            </div>
          )}

          {topPlace && (
            <div className="rounded-sm border border-primary/35 bg-primary/10 p-4">
              <p className="text-[11px] font-medium tracking-wider text-primary">어디서 만날 확률이 가장 높을까?</p>
              <p className="mt-1.5 text-base font-semibold text-foreground">
                {topPlace.title}
                <span className="ml-2 font-display text-sm text-gold-soft">{topPlace.probability}%</span>
              </p>
              <p className="mt-1 text-xs leading-relaxed text-foreground/85">{topPlace.places.join(" · ")}</p>
            </div>
          )}
        </div>
      </header>

      {/* 2. 어디서 만날 확률이 높은지: 만남 장소·경로 TOP 4 */}
      <section className="panel rounded-sm p-6 sm:p-7" aria-label="만남 장소 및 경로 TOP 4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="flex items-center gap-2 text-base font-semibold text-foreground">
            <span className="font-serif text-primary">地</span> 어디서 만날 확률이 높을까? — 만남 경로 TOP 4
          </h3>
          <span className="text-xs text-muted-foreground">배우자성 궁성·오행 · 도화·역마 · 점성술 금성 하우스 교차</span>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {destiny.meetingChannels.map((ch, idx) => (
            <div key={ch.id} className="rounded-sm border border-border/80 bg-ink/40 p-5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="rounded-sm border border-primary/40 bg-primary/15 px-2 py-0.5 font-display text-[11px] text-gold-soft">
                    {idx + 1}순위
                  </span>
                  <h4 className="text-sm font-semibold text-foreground sm:text-base">{ch.title}</h4>
                </div>
                <span className="font-display text-base font-semibold text-primary">{ch.probability}%</span>
              </div>

              <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-border/60">
                <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${ch.probability}%` }} />
              </div>

              <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="추천 장소">
                {ch.places.map((place) => (
                  <li key={place} className="rounded-sm border border-primary/25 bg-primary/5 px-2 py-0.5 text-[11px] text-gold-soft">
                    {place}
                  </li>
                ))}
              </ul>

              <p className="mt-3 text-xs leading-6 text-foreground/85">{ch.basis}</p>

              <div className="mt-3.5 border-t border-border/70 pt-3 text-xs leading-relaxed text-muted-foreground">
                <span className="mr-1.5 font-medium text-primary">실전 팁</span>
                {ch.actionTip}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. 언제 인연이 들어올 확률이 높은지: 향후 12개월 골든타임 TOP 3 + 12개월 전체 캘린더 */}
      <section className="panel rounded-sm p-6 sm:p-7" aria-label="향후 12개월 인연 골든타임">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="flex items-center gap-2 text-base font-semibold text-foreground">
            <span className="font-serif text-primary">時</span> 언제 인연이 들어올까? — 향후 12개월 골든타임 TOP 3
          </h3>
          <span className="text-xs text-muted-foreground">배우자궁 합동 · 배우자성 유입 · 도화운 기준</span>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {destiny.topGoldenWindows.map((win, idx) => (
            <div key={win.label} className="rounded-sm border border-primary/45 bg-primary/10 p-4">
              <div className="flex items-center justify-between">
                <span className="font-display text-xs tracking-wider text-primary">TOP {idx + 1}</span>
                <span className="font-display text-sm font-semibold text-gold-soft">{win.score}점</span>
              </div>
              <p className="mt-2 text-base font-semibold text-foreground">
                {win.label}{" "}
                <span className="font-serif text-xs font-normal text-gold-soft">({win.monthPillar})</span>
              </p>
              {win.tags.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1">
                  {win.tags.map((tag) => (
                    <span key={tag} className="rounded-sm border border-primary/35 bg-ink/50 px-1.5 py-0.5 text-[10px] text-gold-soft">
                      {tag}
                    </span>
                  ))}
                </div>
              )}
              <ul className="mt-2.5 space-y-1 text-xs leading-relaxed text-foreground/85">
                {win.reasons.map((r, rIdx) => (
                  <li key={rIdx}>· {r}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-7 border-t border-border/70 pt-6">
          <p className="text-xs font-medium tracking-wider text-muted-foreground">향후 12개월 월별 인연 진입 확률</p>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {destiny.monthlyWindows.map((m) => {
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

      {/* 4. 다가올 인연의 성향 & 향후 3년 연도별 흐름 */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="panel rounded-sm p-6 sm:p-7" aria-label="다가올 인연 유형">
          <h3 className="flex items-center gap-2 text-base font-semibold text-foreground">
            <span className="font-serif text-primary">緣</span> 앞으로 만날 확률이 높은 인연의 특징
          </h3>
          <p className="mt-3 text-sm font-semibold text-gold-soft">{destiny.partnerProfile.headline}</p>
          <p className="mt-2 text-xs leading-6 text-foreground/85 sm:text-[13px]">
            {destiny.partnerProfile.vibeSummary}
          </p>
          <ul className="mt-4 space-y-2 border-t border-border/70 pt-4 text-xs leading-relaxed text-foreground/85">
            {destiny.partnerProfile.traits.map((trait, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
                <span>{trait}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="panel rounded-sm p-6 sm:p-7" aria-label="향후 3년 연도별 인연 흐름">
          <h3 className="flex items-center gap-2 text-base font-semibold text-foreground">
            <span className="font-serif text-primary">運</span> 향후 3년 연도별 인연 흐름
          </h3>
          <div className="mt-4 space-y-3">
            {destiny.yearlyOutlook.map((yr) => {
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
                  <p className="mt-2 text-xs leading-6 text-foreground/85">{yr.summary}</p>
                </div>
              );
            })}
          </div>

          {destiny.cautions.length > 0 && (
            <div className="mt-5 border-t border-border/70 pt-4">
              <p className="text-[11px] font-medium tracking-wider text-rose-300">인연을 놓치지 않기 위한 주의 포인트</p>
              <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-foreground/85">
                {destiny.cautions.map((c, idx) => (
                  <li key={idx}>· {c}</li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </div>
    </article>
  );
}
