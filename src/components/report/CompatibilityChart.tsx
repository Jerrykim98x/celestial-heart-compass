import type { BirthInfo, FortuneReport } from "@/lib/domain/types";

export function CompatibilityChart({
  compatibility,
  subjects,
}: {
  compatibility: FortuneReport["compatibility"];
  subjects: BirthInfo[];
}) {
  const r = 70;
  const c = 2 * Math.PI * r;
  return (
    <div className="grid items-center gap-8 md:grid-cols-[220px_1fr]">
      <div className="flex flex-col items-center">
        <div className="relative size-48">
          <svg viewBox="0 0 180 180" className="size-full -rotate-90" aria-hidden="true">
            <circle cx="90" cy="90" r={r} fill="none" className="stroke-muted" strokeWidth="6" />
            <circle
              cx="90"
              cy="90"
              r={r}
              fill="none"
              className="stroke-primary"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={c}
              strokeDashoffset={c * (1 - compatibility.score / 100)}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-serif text-xs text-primary">合</span>
            <span className="font-display text-5xl text-gold-foil">{compatibility.score}</span>
            <span className="text-xs text-muted-foreground">종합 궁합</span>
          </div>
        </div>
        <p className="mt-3 font-serif text-sm text-foreground">
          {subjects[0]?.name} <span className="text-primary">×</span> {subjects[1]?.name}
        </p>
      </div>
      <ul className="space-y-5">
        {compatibility.dimensions.map((d) => (
          <li key={d.label}>
            <div className="flex items-baseline justify-between">
              <span className="font-serif text-sm text-foreground">{d.label}</span>
              <span className="font-display text-lg text-primary">{d.score}</span>
            </div>
            <span className="mt-2 block h-1 overflow-hidden rounded-full bg-muted">
              <span className="block h-full rounded-full bg-gold-foil" style={{ width: `${d.score}%` }} />
            </span>
            <p className="mt-1.5 text-xs text-muted-foreground">{d.comment}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
