import type { FiveElement, FortuneReport } from "@/lib/domain/types";
import { cn } from "@/lib/utils";

import { ELEMENT_META } from "./element-style";

export function SajuChart({ saju }: { saju: FortuneReport["saju"] }) {
  const total = Object.values(saju.elements).reduce((a, b) => a + b, 0) || 1;
  return (
    <div className="grid gap-8 md:grid-cols-[1.3fr_1fr]">
      <div>
        <h3 className="text-sm tracking-wider text-muted-foreground">사주 명식 (四柱命式)</h3>
        <div className="mt-4 grid grid-cols-4 gap-2 sm:gap-3">
          {saju.pillars.map((p) => (
            <div key={p.position} className="flex flex-col items-center gap-2">
              <span className="text-xs text-muted-foreground">{p.position}</span>
              <span className="text-[11px] text-gold-soft/80">{p.tenGod}</span>
              {[
                { char: p.stem, el: p.stemElement },
                { char: p.branch, el: p.branchElement },
              ].map(({ char, el }) => (
                <span
                  key={char + el}
                  className={cn(
                    "grid aspect-square w-full max-w-20 place-items-center rounded-sm border bg-ink/50 font-serif text-2xl sm:text-3xl",
                    ELEMENT_META[el].border,
                    ELEMENT_META[el].text,
                  )}
                >
                  {char}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
      <div>
        <h3 className="text-sm tracking-wider text-muted-foreground">오행 분포 (五行)</h3>
        <ul className="mt-4 space-y-3">
          {(Object.keys(saju.elements) as FiveElement[]).map((el) => {
            const meta = ELEMENT_META[el];
            const count = saju.elements[el];
            return (
              <li key={el} className="grid grid-cols-[48px_1fr_24px] items-center gap-3">
                <span className={cn("font-serif text-sm", meta.text)}>
                  {meta.hanja} {meta.label}
                </span>
                <span className="h-1.5 overflow-hidden rounded-full bg-muted">
                  <span className={cn("block h-full rounded-full", meta.bg)} style={{ width: `${(count / total) * 100}%` }} />
                </span>
                <span className="text-right text-xs text-muted-foreground">{count}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
