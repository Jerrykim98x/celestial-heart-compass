import { cn } from "@/lib/utils";

/** Hairline — diamond — hairline divider. */
export function OrnamentDivider({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center justify-center gap-3 text-primary", className)} aria-hidden="true">
      <span className="h-px w-12 bg-gradient-to-r from-transparent to-primary/60" />
      <svg viewBox="0 0 12 12" className="size-2.5" fill="currentColor">
        <path d="M6 0 12 6 6 12 0 6Z" />
      </svg>
      <span className="h-px w-12 bg-gradient-to-l from-transparent to-primary/60" />
    </div>
  );
}

/** Small square seal stamp, like a 낙관 on a scroll. */
export function SealMark({ char, className }: { char: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-grid size-9 place-items-center border border-primary/70 font-serif text-base text-primary",
        className,
      )}
      aria-hidden="true"
    >
      {char}
    </span>
  );
}

interface SectionHeadingProps {
  kicker: string;
  title: string;
  description?: string;
  align?: "center" | "left";
  className?: string;
}

export function SectionHeading({ kicker, title, description, align = "center", className }: SectionHeadingProps) {
  return (
    <div className={cn(align === "center" ? "mx-auto text-center" : "text-left", "max-w-2xl", className)}>
      <p className="font-display text-sm uppercase tracking-[0.35em] text-primary">{kicker}</p>
      <h2 className="mt-3 text-2xl font-semibold text-foreground sm:text-3xl md:text-4xl">{title}</h2>
      {align === "center" && <OrnamentDivider className="mt-5" />}
      {description && (
        <p className="mt-5 text-sm leading-relaxed text-muted-foreground sm:text-base">{description}</p>
      )}
    </div>
  );
}
