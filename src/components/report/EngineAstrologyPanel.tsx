import { Info } from "lucide-react";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import type { BirthInfo } from "@/lib/domain/types";
import { ELEMENT_KO, MODALITY_KO } from "@/lib/astrology/tables";
import type { AstroElement, AstrologyAnalysisResult, AstroModality } from "@/lib/astrology/types";
import { cn } from "@/lib/utils";

import { AstroChart } from "./AstroChart";
import { PreparingPanel } from "./PreparingPanel";

const ELEMENT_STYLE: Record<AstroElement, string> = {
  fire: "bg-fire",
  earth: "bg-earth",
  air: "bg-primary",
  water: "bg-water",
};

const HARMONY_BADGE = {
  harmonious: { label: "조화", style: "border-primary/40 bg-primary/10 text-primary" },
  dynamic: { label: "역동·긴장", style: "border-border bg-ink/50 text-fire" },
  neutral: { label: "응집", style: "border-border bg-ink/50 text-gold-soft" },
} as const;

export function EngineAstrologyPanel({
  info,
  astrology,
}: {
  info: BirthInfo;
  astrology: AstrologyAnalysisResult | null;
}) {
  if (!astrology) {
    return (
      <PreparingPanel
        hanja="星"
        title={`서양 점성술 천궁도 · ${info.name}`}
        description="출생 날짜 또는 위치 좌표를 확정하지 못해 천궁도를 산출할 수 없습니다."
      />
    );
  }

  const totalEl = Object.values(astrology.elements).reduce((a, b) => a + b, 0) || 1;
  const totalMod = Object.values(astrology.modalities).reduce((a, b) => a + b, 0) || 1;

  return (
    <article className="space-y-6">
      <section className="panel frame-corners rounded-sm p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs tracking-[0.3em] text-primary">서양 점성술 천궁도 · {info.name}</p>
            <h2 className="mt-2 text-xl font-semibold text-foreground sm:text-2xl">
              태양 {astrology.sunSign} · 달 {astrology.moonSign}
              {astrology.ascendant ? ` · 상승 ${astrology.ascendant.signGlyph} ${astrology.ascendant.signKo}` : ""}
            </h2>
          </div>
          <span className="rounded-sm border border-primary/40 bg-primary/10 px-3 py-1 text-xs text-gold-soft">
            {astrology.houseSystemLabel}
          </span>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{astrology.coreSummary}</p>

        {!astrology.timeKnown && (
          <p className="mt-4 flex items-start gap-2 rounded-sm border border-border bg-ink/40 px-3.5 py-2.5 text-xs leading-relaxed text-gold-soft">
            <Info className="mt-0.5 size-4 shrink-0" />
            출생시간이 미상이므로 상승점(ASC)·천정(MC)·12하우스는 산출하지 않으며, 10개 행성의 별자리와 각도만 표시합니다.
          </p>
        )}

        <dl className="mt-5 grid grid-cols-2 gap-3 rounded-sm border border-border bg-ink/40 p-4 text-sm sm:grid-cols-4">
          <div>
            <dt className="text-xs text-muted-foreground">태양 (Sun)</dt>
            <dd className="mt-1 font-serif text-foreground">{astrology.placements[0]?.sign}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">달 (Moon)</dt>
            <dd className="mt-1 font-serif text-foreground">{astrology.placements[1]?.sign}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">상승점 (ASC)</dt>
            <dd className="mt-1 font-serif text-gold-soft">
              {astrology.ascendant
                ? `${astrology.ascendant.signGlyph} ${astrology.ascendant.signKo} ${astrology.ascendant.degreeFormatted}`
                : "시간 미상"}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">천정 (MC)</dt>
            <dd className="mt-1 font-serif text-gold-soft">
              {astrology.midheaven
                ? `${astrology.midheaven.signGlyph} ${astrology.midheaven.signKo} ${astrology.midheaven.degreeFormatted}`
                : "시간 미상"}
            </dd>
          </div>
        </dl>

        <div className="mt-8">
          <AstroChart astrology={astrology} />
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="panel rounded-sm p-6">
          <h3 className="text-base font-semibold text-foreground">4원소 · 3양식 에너지 분포</h3>
          <p className="mt-1 text-xs text-muted-foreground">
            우세 원소: <span className="text-gold-soft">{ELEMENT_KO[astrology.dominantElement]}</span> · 우세 양식:{" "}
            <span className="text-gold-soft">{MODALITY_KO[astrology.dominantModality]}</span>
          </p>

          <ul className="mt-4 space-y-2.5">
            {(Object.keys(astrology.elements) as AstroElement[]).map((el) => (
              <li key={el} className="grid grid-cols-[88px_1fr_28px] items-center gap-3">
                <span className="text-xs text-foreground">{ELEMENT_KO[el]}</span>
                <span className="h-1.5 overflow-hidden rounded-full bg-muted">
                  <span
                    className={cn("block h-full rounded-full", ELEMENT_STYLE[el])}
                    style={{ width: `${(astrology.elements[el] / totalEl) * 100}%` }}
                  />
                </span>
                <span className="text-right text-xs text-muted-foreground">{astrology.elements[el]}</span>
              </li>
            ))}
          </ul>

          <ul className="mt-5 space-y-2.5 border-t border-border pt-4">
            {(Object.keys(astrology.modalities) as AstroModality[]).map((mod) => (
              <li key={mod} className="grid grid-cols-[110px_1fr_28px] items-center gap-3">
                <span className="text-xs text-foreground">{MODALITY_KO[mod]}</span>
                <span className="h-1.5 overflow-hidden rounded-full bg-muted">
                  <span
                    className="block h-full rounded-full bg-gold-foil"
                    style={{ width: `${(astrology.modalities[mod] / totalMod) * 100}%` }}
                  />
                </span>
                <span className="text-right text-xs text-muted-foreground">{astrology.modalities[mod]}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="panel rounded-sm p-6">
          <h3 className="text-base font-semibold text-foreground">주요 행성 각도 (Major Aspects)</h3>
          {astrology.aspects.length > 0 ? (
            <ul className="mt-4 space-y-2.5">
              {astrology.aspects.slice(0, 8).map((asp) => (
                <li
                  key={`${asp.bodyA}-${asp.bodyB}-${asp.type}`}
                  className="rounded-sm border border-border bg-ink/40 p-3 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-serif text-sm text-foreground">
                      {asp.glyphA} {asp.bodyA} {asp.symbol} {asp.glyphB} {asp.bodyB}
                    </span>
                    <span className={cn("rounded-sm border px-2 py-0.5 text-[10px]", HARMONY_BADGE[asp.harmony].style)}>
                      {HARMONY_BADGE[asp.harmony].label} · 오브 {asp.orb}°
                    </span>
                  </div>
                  <p className="mt-1 leading-relaxed text-muted-foreground">{asp.interpretation}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-muted-foreground">허용 오브 내 주요 애스펙트가 감지되지 않았습니다.</p>
          )}
        </div>
      </section>

      <section className="panel rounded-sm p-6 sm:p-8">
        <h3 className="text-base font-semibold text-foreground">핵심 천궁도 해석 포인트</h3>
        <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-muted-foreground">
          {astrology.keyInsights.map((line) => (
            <li key={line} className="flex items-start gap-2">
              <span className="mt-1 font-serif text-xs text-primary">☉</span>
              <span>{line}</span>
            </li>
          ))}
        </ul>

        <Accordion type="single" collapsible className="mt-6">
          <AccordionItem value="astro-basis" className="border-border">
            <AccordionTrigger className="text-gold-soft">12하우스 커스프 및 천체력 산출 근거 보기</AccordionTrigger>
            <AccordionContent>
              {astrology.houses.length > 0 ? (
                <div className="grid gap-2.5 sm:grid-cols-3">
                  {astrology.houses.map((h) => (
                    <div key={h.house} className="rounded-sm border border-border bg-ink/30 p-3 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-foreground">{h.house}하우스</span>
                        <span className="font-serif text-gold-soft">
                          {h.signGlyph} {h.signKo} {h.degreeFormatted}
                        </span>
                      </div>
                      <p className="mt-1 text-muted-foreground">{h.theme}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">출생시간 미상으로 하우스 커스프를 계산하지 않았습니다.</p>
              )}
              <ul className="mt-4 space-y-1.5 border-t border-border pt-4 text-xs text-muted-foreground">
                {astrology.basis.map((b) => (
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
