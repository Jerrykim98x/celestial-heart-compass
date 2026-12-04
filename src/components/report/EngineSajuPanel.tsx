import { AlertTriangle } from "lucide-react";

import { placeName } from "@/lib/domain/format";
import type { BirthInfo } from "@/lib/domain/types";
import type { Computed, Pillar, PillarKey, SajuChart, UnavailableReason } from "@/lib/saju";
import { BRANCHES } from "@/lib/saju/tables/branches";
import { STEMS } from "@/lib/saju/tables/stems";
import { cn } from "@/lib/utils";

import { ELEMENT_META } from "./element-style";

const PILLAR_ORDER: { key: PillarKey; label: string }[] = [
  { key: "hour", label: "시주" },
  { key: "day", label: "일주" },
  { key: "month", label: "월주" },
  { key: "year", label: "연주" },
];

const PILLAR_BASIS_ORDER: PillarKey[] = ["year", "month", "day", "hour"];

const REASON_LABEL: Record<UnavailableReason, string> = {
  TIME_UNKNOWN: "출생시간 미상 — 산출하지 않음",
  NOT_IMPLEMENTED: "계산 엔진 개발 중",
  OUT_OF_RANGE: "지원 범위 밖의 날짜",
  INVALID_INPUT: "입력값 확인 필요",
  NONEXISTENT_LOCAL_TIME: "존재하지 않는 시각",
  AMBIGUOUS_TERM_BOUNDARY: "절기 경계 — 출생시간 필요",
  DEPENDENCY_UNAVAILABLE: "선행 계산 불가",
};

const SOLAR_TIME_LABEL = { "true-solar": "진태양시", "local-mean": "지방평균시", standard: "표준시" } as const;

const fmtMinutes = (m: number) => `${m >= 0 ? "+" : "−"}${Math.abs(m).toFixed(1)}분`;
const fmtOffset = (min: number) => {
  const a = Math.abs(min);
  return `UTC${min >= 0 ? "+" : "−"}${String(Math.floor(a / 60)).padStart(2, "0")}:${String(a % 60).padStart(2, "0")}`;
};
const fmtNaive = (s: string | null) => (s ? `${s.slice(0, 10).replaceAll("-", ".")} ${s.slice(11, 16)}` : "—");

function PillarCell({ label, value }: { label: string; value: Computed<Pillar> }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <span className="text-xs text-muted-foreground">{label}</span>
      {value.status === "computed" ? (
        <ComputedPillar pillar={value.value} />
      ) : (
        <span
          className={cn(
            "grid aspect-[1/2] w-full max-w-20 place-items-center rounded-sm border border-dashed bg-ink/30 px-1.5 text-center text-[11px] leading-snug break-keep",
            value.status === "unavailable" && value.reason === "TIME_UNKNOWN" ? "border-primary/50 text-gold-soft" : "border-border text-muted-foreground",
          )}
        >
          {value.status === "unavailable" ? REASON_LABEL[value.reason] : "복수 후보"}
        </span>
      )}
    </div>
  );
}

function ComputedPillar({ pillar }: { pillar: Pillar }) {
  const stem = STEMS.find((s) => s.char === pillar.stem);
  const branch = BRANCHES.find((b) => b.char === pillar.branch);
  if (!stem || !branch) return <span className="text-xs text-muted-foreground">명식 기호 확인 필요</span>;
  const glyph = (char: string, ko: string, element: keyof typeof ELEMENT_META) => (
    <span className={cn("flex flex-1 flex-col items-center justify-center gap-0.5", ELEMENT_META[element].text)}>
      <span className="font-serif text-3xl leading-none">{char}</span>
      <span className="text-[11px] text-muted-foreground">
        {ko} · {ELEMENT_META[element].label}
      </span>
    </span>
  );
  return (
    <span className="flex aspect-[1/2] w-full max-w-20 flex-col rounded-sm border border-primary/40 bg-ink/50 py-2">
      {glyph(stem.char, stem.ko, stem.element)}
      <span className="mx-3 h-px bg-border" />
      {glyph(branch.char, branch.ko, branch.element)}
    </span>
  );
}

function Row({ label, value, note }: { label: string; value: string; note?: string | undefined }) {
  return (
    <div className="grid grid-cols-[120px_1fr] gap-3 py-3 text-sm sm:grid-cols-[160px_1fr]">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-foreground">
        {value}
        {note && <span className="ml-2 text-xs text-muted-foreground">{note}</span>}
      </dd>
    </div>
  );
}

const ROLE_ORDER = { 여기: 0, 중기: 1, 정기: 2 } as const;

function AnalysisSection({ chart }: { chart: SajuChart }) {
  const el = chart.elements;
  const total = el.status === "computed" ? Object.values(el.value.counts).reduce((a, b) => a + b, 0) : 0;
  return (
    <section className="panel rounded-sm p-6 sm:p-8">
      <h3 className="text-lg font-semibold text-foreground">십성 · 지장간 · 오행 분포</h3>
      <div className="mt-5 grid grid-cols-4 gap-2 sm:gap-4">
        {PILLAR_ORDER.map(({ key, label }) => {
          const tg = chart.tenGods[key];
          const hs = chart.hiddenStems[key];
          return (
            <div key={key} className="flex flex-col items-center gap-2 text-center">
              <span className="text-xs text-muted-foreground">{label}</span>
              {tg.status === "computed" ? (
                <span className="text-xs leading-relaxed text-gold-soft">
                  천간 {tg.value.stem}
                  <br />
                  지지 {tg.value.branch}
                </span>
              ) : (
                <span className="text-[11px] text-muted-foreground">십성 —</span>
              )}
              {hs.status === "computed" ? (
                <ul className="space-y-0.5">
                  {[...hs.value].sort((a, b) => ROLE_ORDER[a.role] - ROLE_ORDER[b.role]).map((h) => {
                    const s = STEMS.find((x) => x.char === h.stem);
                    if (!s) return null;
                    return (
                      <li key={h.role} className={cn("text-[11px]", ELEMENT_META[s.element].text)}>
                        <span className="font-serif text-sm">{h.stem}</span> {h.role} {h.days}일
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <span className="text-[11px] text-muted-foreground">지장간 —</span>
              )}
            </div>
          );
        })}
      </div>
      <div className="mt-6 border-t border-border pt-5">
        {el.status === "computed" ? (
          <>
            <ul className="space-y-2.5">
              {(Object.keys(el.value.counts) as (keyof typeof ELEMENT_META)[]).map((k) => (
                <li key={k} className="grid grid-cols-[56px_1fr_24px] items-center gap-3">
                  <span className={cn("font-serif text-sm", ELEMENT_META[k].text)}>
                    {ELEMENT_META[k].hanja} {ELEMENT_META[k].label}
                  </span>
                  <span className="h-1.5 overflow-hidden rounded-full bg-muted">
                    <span className={cn("block h-full rounded-full", ELEMENT_META[k].bg)} style={{ width: `${(el.value.counts[k] / (total || 1)) * 100}%` }} />
                  </span>
                  <span className="text-right text-xs text-muted-foreground">{el.value.counts[k]}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-muted-foreground">{el.basis[0]}{el.value.includesHour ? "" : " · 시주 제외"}</p>
          </>
        ) : (
          <p className="text-sm text-muted-foreground">오행 분포: {el.status === "unavailable" ? (el.detail ?? REASON_LABEL[el.reason]) : "복수 후보"}</p>
        )}
      </div>
    </section>
  );
}

/** Shows exactly what the engine computed for one person, and marks everything else as not computed. */
export function EngineSajuPanel({ info, chart }: { info: BirthInfo; chart: SajuChart | null }) {
  if (!chart) {
    return <p className="panel rounded-sm p-6 text-sm text-muted-foreground">{info.name}님의 출생정보를 계산 엔진에 전달하지 못했습니다. 입력을 다시 확인해 주세요.</p>;
  }
  const n = chart.normalized;
  const policy = chart.meta.policy;

  return (
    <article className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <div className="space-y-6">
        <section className="panel frame-corners rounded-sm p-6 sm:p-8">
          <p className="text-xs tracking-[0.3em] text-primary">사주 명식 · {info.name}</p>
          <h2 className="mt-2 text-xl font-semibold text-foreground sm:text-2xl">사주팔자 네 기둥</h2>
          <p className="mt-3 text-sm text-muted-foreground">
            절기 시각과 보정된 출생 시각으로 계산한 실제 명식입니다. 확정할 수 없는 기둥은 비워 두고 이유를 표시합니다.
          </p>
          <div className="mt-6 grid grid-cols-4 gap-2 sm:gap-4">
            {PILLAR_ORDER.map((p) => (
              <PillarCell key={p.key} label={p.label} value={chart.pillars[p.key]} />
            ))}
          </div>
        </section>

        <section className="panel rounded-sm p-6 sm:p-8">
          <h3 className="text-lg font-semibold text-foreground">출생 시각 보정 (계산 완료)</h3>
          {n.status === "computed" ? (
            <dl className="mt-4 divide-y divide-border">
              <Row
                label="입력"
                value={`${info.birthDate.replaceAll("-", ".")} ${info.calendar === "lunar" ? (info.isLeapMonth ? "음력 윤달" : "음력") : "양력"}`}
              />
              {n.value.lunarDate && (
                <Row label="양력 변환" value={`${n.value.solarDate.year}.${n.value.solarDate.month}.${n.value.solarDate.day}`} note="한국천문연구원 기준" />
              )}
              <Row label="출생 지역" value={`${placeName(info.birthPlaceId)} · ${chart.input.location.timeZone}`} note={`경도 ${chart.input.location.longitude}°`} />
              {n.value.timeKnown ? (
                <>
                  <Row label="입력 시각" value={info.birthTime} note={n.value.utcOffsetMinutes !== null ? `당시 ${fmtOffset(n.value.utcOffsetMinutes)}` : undefined} />
                  <Row label="세계시 (UTC)" value={fmtNaive(n.value.utcInstant)} />
                  {n.value.corrections && (
                    <>
                      {n.value.corrections.daylightSavingMinutes > 0 && (
                        <Row label="서머타임" value={fmtMinutes(-n.value.corrections.daylightSavingMinutes)} note="입력 시각 → 당시 표준시" />
                      )}
                      <Row
                        label="경도 보정"
                        value={fmtMinutes(n.value.corrections.longitudeMinutes + n.value.corrections.daylightSavingMinutes)}
                        note={n.value.corrections.daylightSavingMinutes > 0 ? "당시 표준시 → 지방평균시" : "입력 시각 → 지방평균시"}
                      />
                      <Row label="균시차" value={fmtMinutes(n.value.corrections.equationOfTimeMinutes)} note="지방평균시 → 진태양시" />
                    </>
                  )}
                  <Row label="진태양시" value={fmtNaive(n.value.trueSolarTime)} />
                  <Row label="적용 시각" value={fmtNaive(n.value.effectiveTime)} note={SOLAR_TIME_LABEL[policy.solarTime]} />
                </>
              ) : (
                <Row label="출생시간" value="모름" note="시각 보정과 시주는 계산하지 않습니다" />
              )}
            </dl>
          ) : (
            <p className="mt-4 text-sm text-destructive">
              {n.status === "unavailable" ? (n.detail ?? REASON_LABEL[n.reason]) : "출생 시각 후보가 여러 개라 확정하지 못했습니다."}
            </p>
          )}
        </section>

        <AnalysisSection chart={chart} />

        <section className="panel rounded-sm p-6 sm:p-8" aria-labelledby={`relations-${info.name}`}>
          <h3 id={`relations-${info.name}`} className="text-lg font-semibold text-foreground">합충형파해 · 원국 관계</h3>
          {chart.relations.status === "computed" ? (
            <>
              {chart.relations.value.length > 0 ? (
                <ul className="mt-4 divide-y divide-border">
                  {chart.relations.value.map((r) => (
                    <li key={`${r.type}-${r.members.join("-")}`} className="grid gap-2 py-4 sm:grid-cols-[64px_1fr]">
                      <span className="text-sm font-semibold text-gold-soft">{r.type}</span>
                      <div className="min-w-0">
                        <p className="text-sm text-foreground">
                          {r.members.map((key) => {
                            const p = chart.pillars[key];
                            const label = PILLAR_ORDER.find((v) => v.key === key)?.label ?? key;
                            return p.status === "computed" ? `${label} ${r.type === "천간합" ? p.value.stem : p.value.branch}` : label;
                          }).join(" · ")}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{r.note}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : <p className="mt-4 text-sm text-muted-foreground">확정된 기둥에서 해당 배합이 발견되지 않았습니다.</p>}
              <ul className="mt-4 space-y-2 border-t border-border pt-4">
                {chart.relations.basis.map((b) => <li key={b} className="text-xs leading-relaxed text-muted-foreground">{b}</li>)}
              </ul>
              <p className="mt-3 text-xs leading-relaxed text-gold-soft">이 배합만으로 길흉, 성격, 관계의 결과를 단정하지 않습니다.</p>
            </>
          ) : <p className="mt-4 text-sm text-muted-foreground">{chart.relations.status === "unavailable" ? chart.relations.detail ?? REASON_LABEL[chart.relations.reason] : "복수 후보로 관계를 확정하지 못했습니다."}</p>}
        </section>

        <LuckSection chart={chart} />

        <section className="panel rounded-sm p-6 sm:p-8">
          <h3 className="text-lg font-semibold text-foreground">아직 계산하지 않는 항목</h3>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            신강신약, 격국, 용희신은 계산 엔진 개발 중입니다. 임의의 값이나 예시로 채우지 않습니다.
          </p>
        </section>
      </div>

      <aside className="space-y-4 lg:sticky lg:top-28 lg:h-fit">
        {chart.meta.warnings.length > 0 && (
          <div className="panel rounded-sm p-5">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <AlertTriangle className="size-4 text-primary" /> 확인이 필요한 점
            </h3>
            <ul className="mt-3 space-y-3">
              {chart.meta.warnings.map((w) => (
                <li key={w.code + w.message} className="text-xs leading-relaxed text-gold-soft/90">
                  {w.message}
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="panel rounded-sm p-5">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <span className="font-serif text-primary">據</span> 계산 근거
          </h3>
          {n.status === "computed" && n.value.timeKnown === false && n.basis.length === 0 ? (
            <p className="mt-3 text-xs text-muted-foreground">양력 입력 · 출생시간 없음 — 별도 보정 없음</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {(n.status === "computed" ? n.basis : []).map((b) => (
                <li key={b} className="text-xs leading-relaxed text-muted-foreground">
                  {b}
                </li>
              ))}
            </ul>
          )}
          {PILLAR_BASIS_ORDER.some((k) => chart.pillars[k].status === "computed") && (
            <ul className="mt-4 space-y-2 border-t border-border pt-4">
              {PILLAR_BASIS_ORDER.flatMap((k) => {
                const p = chart.pillars[k];
                return p.status === "computed" ? p.basis : [];
              }).map((b) => (
                <li key={b} className="text-xs leading-relaxed text-muted-foreground">
                  {b}
                </li>
              ))}
            </ul>
          )}
          <dl className="mt-4 space-y-1 border-t border-border pt-4 text-[11px] text-muted-foreground/80">
            <div>엔진 {chart.meta.engine} v{chart.meta.engineVersion}</div>
            <div>정책 {policy.policyVersion} · {SOLAR_TIME_LABEL[policy.solarTime]} · {policy.dayBoundary === "split-zishi" ? "야자시·조자시 구분" : "23시 일주 교체"}</div>
          </dl>
        </div>
      </aside>
    </article>
  );
}

const pillarText = (p: Pillar) => {
  const s = STEMS.find((x) => x.char === p.stem)!;
  const b = BRANCHES.find((x) => x.char === p.branch)!;
  return { hanja: p.stem + p.branch, ko: s.ko + b.ko };
};

function LuckSection({ chart }: { chart: SajuChart }) {
  const { daeun, seun } = chart;
  const thisYear = new Date().getFullYear();
  const years = seun.status === "computed" ? seun.value.filter((y) => y.year >= thisYear && y.year < thisYear + 10) : [];
  return (
    <section className="panel rounded-sm p-6 sm:p-8">
      <h3 className="text-lg font-semibold text-foreground">대운 · 세운</h3>
      {daeun.status === "computed" ? (
        <>
          <p className="mt-2 text-sm text-muted-foreground">
            {daeun.value.direction} · 대운수 {daeun.value.periods[0]!.startAge}
          </p>
          <ol className="mt-4 grid grid-cols-5 gap-2 sm:grid-cols-10">
            {daeun.value.periods.map((p) => {
              const t = pillarText(p.pillar);
              return (
                <li key={p.startAge} className="rounded-sm border border-border px-1 py-2 text-center">
                  <p className="text-[11px] text-muted-foreground">{p.startAge}세</p>
                  <p className="mt-1 font-serif text-lg text-foreground">{t.hanja}</p>
                  <p className="text-[11px] text-gold-soft">{t.ko}</p>
                </li>
              );
            })}
          </ol>
          <ul className="mt-4 space-y-2 border-t border-border pt-4">
            {daeun.basis.map((b) => <li key={b} className="text-xs leading-relaxed text-muted-foreground">{b}</li>)}
          </ul>
        </>
      ) : (
        <p className="mt-3 text-sm text-muted-foreground">대운: {daeun.status === "unavailable" ? (daeun.detail ?? REASON_LABEL[daeun.reason]) : "복수 후보"}</p>
      )}
      {years.length > 0 && (
        <>
          <p className="mt-6 text-sm font-medium text-foreground">세운 ({thisYear}–{thisYear + 9}년, 각 해 입춘부터)</p>
          <ol className="mt-3 grid grid-cols-5 gap-2 sm:grid-cols-10">
            {years.map((y) => {
              const t = pillarText(y.pillar);
              return (
                <li key={y.year} className="rounded-sm border border-border px-1 py-2 text-center">
                  <p className="text-[11px] text-muted-foreground">{y.year}</p>
                  <p className="mt-1 font-serif text-base text-foreground">{t.hanja}</p>
                  <p className="text-[11px] text-gold-soft">{t.ko}</p>
                </li>
              );
            })}
          </ol>
        </>
      )}
      <p className="mt-4 text-xs leading-relaxed text-gold-soft">대운·세운의 간지만 계산합니다. 시기별 길흉 해석은 하지 않습니다.</p>
    </section>
  );
}
