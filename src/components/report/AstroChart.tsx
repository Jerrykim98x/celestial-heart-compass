import type { FortuneReport } from "@/lib/domain/types";

export function AstroChart({ astrology }: { astrology: FortuneReport["astrology"] }) {
  return (
    <div>
      <h3 className="text-sm tracking-wider text-muted-foreground">주요 천체 배치 (Natal Placements)</h3>
      <ul className="mt-4 divide-y divide-border">
        {astrology.placements.map((p) => (
          <li key={p.body} className="grid grid-cols-[44px_1fr] items-center gap-4 py-4 sm:grid-cols-[44px_140px_1fr]">
            <span className="grid size-11 place-items-center rounded-full border border-primary/40 font-display text-lg text-primary">
              {p.glyph}
            </span>
            <div>
              <p className="font-serif text-base text-foreground">{p.body}</p>
              <p className="text-xs text-muted-foreground">
                {p.sign} · {p.house}
              </p>
            </div>
            <p className="col-span-2 text-sm text-muted-foreground sm:col-span-1">{p.meaning}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
