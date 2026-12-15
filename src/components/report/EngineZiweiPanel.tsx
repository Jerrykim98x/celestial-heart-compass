import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import type { BirthInfo } from "@/lib/domain/types";
import type { ZiweiAnalysisResult } from "@/lib/ziwei/types";
import { cn } from "@/lib/utils";

import { PreparingPanel } from "./PreparingPanel";
import { ZiweiChart } from "./ZiweiChart";

const TRANSFORM_BADGE: Record<string, string> = {
  化祿: "border-primary/40 bg-primary/10 text-primary",
  化權: "border-border bg-ink/50 text-gold-soft",
  化科: "border-border bg-ink/50 text-water",
  化忌: "border-border bg-ink/50 text-fire",
};

export function EngineZiweiPanel({
  info,
  ziwei,
}: {
  info: BirthInfo;
  ziwei: ZiweiAnalysisResult | null;
}) {
  if (!ziwei) {
    return (
      <PreparingPanel
        hanja="紫微"
        title={`자미두수 명반 · ${info.name}`}
        description={
          info.timeUnknown
            ? "출생시간이 미상이므로 시진 기반의 자미두수 12궁과 명궁을 임의로 추정하지 않습니다."
            : "음력 변환 또는 출생 시각을 확정하지 못해 자미두수 명반을 산출할 수 없습니다."
        }
      />
    );
  }

  return (
    <article className="space-y-6">
      <section className="panel frame-corners rounded-sm p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs tracking-[0.3em] text-primary">자미두수 명반 · {info.name}</p>
            <h2 className="mt-2 text-xl font-semibold text-foreground sm:text-2xl">
              {ziwei.mingGongBranch}궁 명궁 · {ziwei.bureauName}
            </h2>
          </div>
          <span className="rounded-sm border border-primary/40 bg-primary/10 px-3 py-1 text-xs text-gold-soft">
            {ziwei.lunarDateLabel}
          </span>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{ziwei.coreSummary}</p>

        <dl className="mt-5 grid grid-cols-2 gap-3 rounded-sm border border-border bg-ink/40 p-4 text-sm sm:grid-cols-4">
          <div>
            <dt className="text-xs text-muted-foreground">음력 세간지</dt>
            <dd className="mt-1 font-serif text-foreground">{ziwei.lunarYearGanZhi}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">명궁 · 신궁</dt>
            <dd className="mt-1 text-foreground">
              {ziwei.mingGongBranch}궁 · {ziwei.shenGongPalaceName}({ziwei.shenGongBranch})
            </dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">오행국</dt>
            <dd className="mt-1 text-gold-soft">{ziwei.bureauName}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">명주 · 신주</dt>
            <dd className="mt-1 text-foreground">
              {ziwei.mingZhu} · {ziwei.shenZhu}
            </dd>
          </div>
        </dl>

        <div className="mt-8">
          <ZiweiChart ziwei={{ palaces: ziwei.palaces }} name={info.name} />
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          강조 표시된 궁은 명궁(命宮)과 신궁(身宮)이며, 괄호는 주성 밝기(廟·旺·得·利·平·不·陷), 대괄호는 생년간 사화(化祿·化權·化科·化忌)입니다.
        </p>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="panel rounded-sm p-6">
          <h3 className="text-base font-semibold text-foreground">생년간 사화성 (四化星)</h3>
          <ul className="mt-4 space-y-3">
            {ziwei.fourTransforms.map((t) => (
              <li key={t.type} className="rounded-sm border border-border bg-ink/40 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className={cn("rounded-sm border px-2 py-0.5 text-xs", TRANSFORM_BADGE[t.type])}>
                      {t.type}
                    </span>
                    <span className="font-serif text-sm font-medium text-foreground">{t.star}</span>
                  </div>
                  <span className="text-xs text-gold-soft">
                    {t.palace} ({t.branch})
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{t.meaning}</p>
              </li>
            ))}
          </ul>
        </div>

        <div className="panel rounded-sm p-6">
          <h3 className="text-base font-semibold text-foreground">명궁 삼방사정 (三方四正) 구조</h3>
          <ul className="mt-4 space-y-3">
            {ziwei.sanFangSiZheng.map((sf) => (
              <li key={sf.role} className="rounded-sm border border-border bg-ink/40 p-3.5">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-xs font-medium text-gold-soft">{sf.role}</span>
                  <span className="font-serif text-xs text-muted-foreground">{sf.palaceGanZhi}궁</span>
                </div>
                <p className="mt-1 font-serif text-sm text-foreground">
                  {sf.majorStars.length > 0 ? sf.majorStars.join(" · ") : "주성 없음 (차성안궁 참조)"}
                </p>
                {sf.auxStars.length > 0 && (
                  <p className="mt-1 text-xs text-muted-foreground">보조성: {sf.auxStars.join(" · ")}</p>
                )}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="panel rounded-sm p-6 sm:p-8">
        <h3 className="text-base font-semibold text-foreground">핵심 성요 및 명반 해석 포인트</h3>
        <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-muted-foreground">
          {ziwei.keyInsights.map((line) => (
            <li key={line} className="flex items-start gap-2">
              <span className="mt-1 font-serif text-xs text-primary">星</span>
              <span>{line}</span>
            </li>
          ))}
        </ul>

        <Accordion type="single" collapsible className="mt-6">
          <AccordionItem value="ziwei-basis" className="border-border">
            <AccordionTrigger className="text-gold-soft">12궁 대한(大限) 및 명반 산출 근거 보기</AccordionTrigger>
            <AccordionContent>
              <div className="grid gap-2.5 sm:grid-cols-3">
                {ziwei.palaces.map((p) => (
                  <div key={p.name} className="rounded-sm border border-border bg-ink/30 p-3 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-foreground">
                        {p.name} ({p.palaceGanZhi})
                        {p.isShenGong ? " · 신궁" : ""}
                      </span>
                      <span className="text-gold-soft">{p.daeHanRange}</span>
                    </div>
                    <p className="mt-1 text-muted-foreground">{p.stars.join(" · ") || "배치 성요 없음"}</p>
                  </div>
                ))}
              </div>
              <ul className="mt-4 space-y-1.5 border-t border-border pt-4 text-xs text-muted-foreground">
                {ziwei.basis.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </section>
    </article>
  );
}
