import type { FlowPeriod } from "@/lib/domain/types";
import { cn } from "@/lib/utils";

const TONE: Record<FlowPeriod["tone"], { label: string; dot: string; text: string }> = {
  rise: { label: "상승", dot: "bg-primary", text: "text-primary" },
  steady: { label: "안정", dot: "bg-water", text: "text-water" },
  caution: { label: "주의", dot: "bg-fire", text: "text-fire" },
};

export function FlowTimeline({ flow }: { flow: FlowPeriod[] }) {
  return (
    <div>
      <h3 className="text-sm tracking-wider text-muted-foreground">관계의 흐름 (運勢)</h3>
      <ol className="relative mt-6 space-y-8 border-l border-border pl-8">
        {flow.map((f) => {
          const tone = TONE[f.tone];
          return (
            <li key={f.period} className="relative">
              <span className={cn("absolute -left-[37px] top-1.5 size-2.5 rounded-full ring-4 ring-background", tone.dot)} />
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="font-display text-sm tracking-wider text-muted-foreground">{f.period}</span>
                <span className={cn("text-xs", tone.text)}>{tone.label}</span>
              </div>
              <p className="mt-1 font-serif text-lg text-foreground">{f.title}</p>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{f.description}</p>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
