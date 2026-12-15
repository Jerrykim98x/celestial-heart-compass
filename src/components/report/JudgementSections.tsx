import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import type { Computed, FiveElement, SajuChart } from "@/lib/saju";
import type { Judgement, TheoryResult, YongCandidate } from "@/lib/saju/judgement/types";
import { cn } from "@/lib/utils";
import { ELEMENT_META } from "./element-style";

const KEY_LABEL = { year: "연주", month: "월주", day: "일주", hour: "시주" } as const;

function valueText<T>(value: Computed<T>, format: (v: T) => string): string {
  return value.status === "computed"
    ? format(value.value)
    : value.status === "unavailable"
      ? "판정 보류"
      : "복수 후보";
}

const elementsText = (els: FiveElement[]) =>
  els.map((el) => ELEMENT_META[el].label).join(" · ") || "해당 없음";

function Basis<T>({ value, label }: { value: Judgement<T>; label: string }) {
  return (
    <Accordion type="single" collapsible className="mt-4">
      <AccordionItem value="basis" className="border-border">
        <AccordionTrigger className="gap-3 text-gold-soft">{label}</AccordionTrigger>
        <AccordionContent>
          <dl className="space-y-4">
            {value.factors.map((f, i) => (
              <div key={`${f.label}-${i}`} className="min-w-0">
                <dt className="text-xs font-medium text-gold-soft">{f.label}</dt>
                <dd className="mt-1 break-words text-sm leading-relaxed text-foreground">{f.finding}</dd>
                <dd className="mt-1 text-xs leading-relaxed text-muted-foreground">{f.detail}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-5 border-t border-border pt-4">
            <p className="text-xs font-medium text-foreground">추가 검토</p>
            <ul className="mt-2 space-y-2 text-xs leading-relaxed text-muted-foreground">
              {value.reviewNeeded.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <p className="mt-4 text-xs leading-relaxed text-muted-foreground">{value.theory}</p>
            <p className="mt-1 text-xs text-muted-foreground">정책 {value.policyVersion}</p>
            <ul className="mt-3 space-y-2">
              {value.sources.map((s) => (
                <li key={s.url}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs text-gold-soft underline underline-offset-4"
                  >
                    {s.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

function Candidate({ candidate }: { candidate: YongCandidate }) {
  const c = candidate;
  const p = c.presence;
  const el = ELEMENT_META[c.element];
  const hasInChart = p.visible.length > 0 || p.hidden.length > 0;
  const rootCount = new Set(p.roots.map((r) => r.key)).size;

  return (
    <li className="border-t border-border py-3">
      <p className={cn("text-sm font-medium", el.text)}>
        {c.stems.length ? c.stems.join("·") : el.hanja} · {el.label}{" "}
        <span className="ml-2 text-xs font-normal text-muted-foreground">검토 후보</span>
      </p>
      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
        {hasInChart
          ? `천간 ${p.visible.map((k) => KEY_LABEL[k]).join("·") || "없음"} / 지장간 ${p.hidden.map((k) => KEY_LABEL[k]).join("·") || "없음"}`
          : "원국 부재 — 대운·세운에서 보완"}
      </p>
      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
        동기근 {rootCount}곳 · 투간 {p.exposed.map((k) => KEY_LABEL[k]).join("·") || "없음"} ·{" "}
        {p.relations.length ? `합충 등 ${p.relations.length}개 배합` : "단독 작용"}
      </p>
    </li>
  );
}

function Theory({ value }: { value: Judgement<TheoryResult> }) {
  const r = value.result;
  const isNeeded = r.needed.status === "computed" && r.needed.value === true;
  const badgeText = valueText(r.needed, (v) => (v ? "조절 검토 필요" : "필요 없음"));

  return (
    <div className="min-w-0">
      <h4 className="font-serif text-lg text-foreground">
        {r.theory} <span className="ml-2 text-xs font-sans text-gold-soft">{badgeText}</span>
      </h4>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{r.problem}</p>
      {r.candidates.length ? (
        <ul className="mt-3">
          {r.candidates.map((c, i) => (
            <Candidate key={`${c.element}-${c.stems.join("")}-${i}`} candidate={c} />
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
          {r.needed.status === "computed" && !isNeeded
            ? "원국 균형이 충족되어 별도 보정 후보가 필요하지 않습니다."
            : "현재 조건에서 추가 조절 후보가 없습니다."}
        </p>
      )}
      <Basis value={value} label={`${r.theory} 분석 근거`} />
    </div>
  );
}

function Missing({ value }: { value: Computed<unknown> }) {
  return (
    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
      {value.status === "unavailable" ? (value.detail ?? "선행 계산 확인 필요") : "복수 후보 검토 필요"}
    </p>
  );
}

export function JudgementSections({ chart }: { chart: SajuChart }) {
  const { strength, pattern, usefulGod } = chart;
  const strengthScoreFactor =
    strength.status === "computed"
      ? strength.value.factors.find((f) => f.label === "신강신약 판정")?.finding
      : undefined;
  const patternSummaryFactor =
    pattern.status === "computed"
      ? pattern.value.factors.find((f) => f.label === "확정 격국")?.finding
      : undefined;

  return (
    <>
      <section className="border-t border-border py-6 sm:py-8" aria-label="신강신약 분석">
        <h3 className="text-lg font-semibold text-foreground">신강신약</h3>
        {strength.status === "computed" ? (
          <>
            <p className="mt-3 font-serif text-2xl text-gold-soft">
              {strengthScoreFactor ?? valueText(strength.value.result.verdict, (v) => v)}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              일간과 천간·지지 상관관계 점수 및 가중치를 종합해 산출한 강약 판정입니다.
            </p>
            <dl className="mt-4 grid grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="text-xs text-muted-foreground">월지 본기</dt>
                <dd className="mt-1 text-foreground">
                  {strength.value.result.month.branch} · {strength.value.result.month.mainStem} (
                  {strength.value.result.month.mainGroup})
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">일간 동기근</dt>
                <dd className="mt-1 text-foreground">
                  {new Set(strength.value.result.roots.map((r) => r.key)).size}곳 확인
                </dd>
              </div>
            </dl>
            <Accordion type="single" collapsible className="mt-3">
              <AccordionItem value="month" className="border-border">
                <AccordionTrigger className="text-gold-soft">월률분야 · 사령 근거</AccordionTrigger>
                <AccordionContent>
                  <p className="text-sm text-foreground">
                    사령: {valueText(strength.value.result.month.siryeong, (v) => v)}
                  </p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    절입 후 경과: {valueText(strength.value.result.month.elapsedDays, (v) => `${v.toFixed(3)}일`)}
                  </p>
                  <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                    {strength.value.result.month.schedule.map((s) => (
                      <li key={s.stem}>
                        {s.stem} {s.role} · 표의 누적 일수 {s.fromDay}–{s.toDay}일
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                    월률분야의 지장간 배분 일수입니다. 실제 절기 경계 기준은 참고용으로 함께 표시합니다.
                  </p>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
            {strength.value.result.specialReview.length > 0 && (
              <ul className="mt-4 space-y-2 text-sm leading-relaxed text-gold-soft">
                {strength.value.result.specialReview.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            )}
            <Basis value={strength.value} label="신강신약 상세 근거" />
          </>
        ) : (
          <Missing value={strength} />
        )}
      </section>

      <section className="border-t border-border py-6 sm:py-8" aria-label="격국 분석">
        <h3 className="text-lg font-semibold text-foreground">격국</h3>
        {pattern.status === "computed" ? (
          <>
            <p className="mt-3 font-serif text-xl text-gold-soft">
              {patternSummaryFactor ??
                (pattern.value.result.primary.status === "computed"
                  ? pattern.value.result.primary.value
                  : pattern.value.result.candidates.map((c) => c.name).join(" · ") || "판정 보류")}
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              격국 상태: {pattern.value.result.status} · 월령 지장간 투간 및 세력 기준 확정
            </p>
            <ul className="mt-4 divide-y divide-border">
              {pattern.value.result.candidates.map((c, i) => (
                <li key={`${c.name}-${i}`} className="py-3 text-sm text-foreground">
                  {i === 0 ? `대표 · ${c.name}` : c.name}
                  <span className="ml-2 text-xs text-muted-foreground">
                    {c.stem} · {c.source} · {c.positions.map((k) => KEY_LABEL[k]).join("·") || "원국 기준"}
                  </span>
                </li>
              ))}
            </ul>
            <Basis value={pattern.value} label="격국 상세 근거" />
          </>
        ) : (
          <Missing value={pattern} />
        )}
      </section>

      <section className="border-t border-border py-6 sm:py-8" aria-label="독립 용신 분석">
        <h3 className="text-lg font-semibold text-foreground">용신 · 네 가지 관점</h3>
        {usefulGod.status === "computed" ? (
          <>
            <div className="mt-6 grid gap-x-6 gap-y-8 sm:grid-cols-2">
              {Object.entries(usefulGod.value.result.theories).map(([key, value]) => (
                <Theory key={key} value={value} />
              ))}
            </div>
            <div className="mt-8 border-t border-border pt-6">
              <h4 className="text-lg font-semibold text-foreground">최종 용신 · {usefulGod.value.result.mode}</h4>
              <dl className="mt-4 grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
                {(
                  [
                    ["주용신", valueText(usefulGod.value.result.yong, (el) => ELEMENT_META[el].label)],
                    ["보조용신", valueText(usefulGod.value.result.aux, elementsText)],
                    ["희신", valueText(usefulGod.value.result.hee, elementsText)],
                    ["기신", valueText(usefulGod.value.result.gi, elementsText)],
                    ["구신", valueText(usefulGod.value.result.gu, elementsText)],
                  ] as const
                ).map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-xs text-muted-foreground">{label}</dt>
                    <dd className="mt-1 text-gold-soft">{value}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                조후 2중 게이트 → 억부·체용 분담 → 병약·통관 보정의 3-Step 조율로 도출한 최종 오행 배정입니다.
              </p>
              {usefulGod.value.result.conflicts.length > 0 && (
                <div className="mt-5">
                  <h5 className="text-sm font-medium text-foreground">관점별 조율·역할 분담</h5>
                  <ul className="mt-3 space-y-3 text-xs leading-relaxed text-muted-foreground">
                    {usefulGod.value.result.conflicts.map((c) => (
                      <li key={c.theories.join("-")}>{c.explanation}</li>
                    ))}
                  </ul>
                </div>
              )}
              <Basis value={usefulGod.value} label="최종 용신 조율 근거" />
            </div>
          </>
        ) : (
          <Missing value={usefulGod} />
        )}
      </section>
    </>
  );
}
