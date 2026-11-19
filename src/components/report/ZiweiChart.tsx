import type { FortuneReport, ZiweiPalace } from "@/lib/domain/types";
import { cn } from "@/lib/utils";

// Traditional 命盤 layout: branches placed clockwise around a 4×4 grid.
const LAYOUT: (string | null)[] = [
  "巳", "午", "未", "申",
  "辰", null, null, "酉",
  "卯", null, null, "戌",
  "寅", "丑", "子", "亥",
];

export function ZiweiChart({ ziwei, name }: { ziwei: FortuneReport["ziwei"]; name: string }) {
  const byBranch = new Map<string, ZiweiPalace>(ziwei.palaces.map((p) => [p.branch, p]));
  return (
    <div>
      <h3 className="text-sm tracking-wider text-muted-foreground">자미두수 명반 (命盤)</h3>
      <div className="mt-4 grid grid-cols-4 grid-rows-4 gap-px overflow-hidden rounded-sm border border-border bg-border">
        {LAYOUT.map((branch, i) => {
          if (branch === null) {
            if (i !== 5) return null;
            return (
              <div key="center" className="col-span-2 row-span-2 flex flex-col items-center justify-center bg-ink/80 p-3 text-center starfield">
                <span className="font-serif text-2xl text-primary sm:text-4xl">紫微</span>
                <span className="mt-2 text-xs text-muted-foreground sm:text-sm">{name}님의 명반</span>
              </div>
            );
          }
          const p = byBranch.get(branch);
          return (
            <div
              key={branch}
              className={cn("min-h-20 bg-card p-2 sm:min-h-28 sm:p-3", p?.highlight && "bg-accent")}
            >
              <div className="flex items-start justify-between gap-1">
                <span className={cn("text-[11px] sm:text-xs", p?.highlight ? "text-primary" : "text-muted-foreground")}>
                  {p?.name}
                </span>
                <span className="font-serif text-[11px] text-muted-foreground/70">{branch}</span>
              </div>
              <ul className="mt-2 space-y-0.5">
                {p?.stars.map((s) => (
                  <li key={s} className="font-serif text-xs text-foreground sm:text-sm">
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}
