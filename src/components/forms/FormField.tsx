import * as React from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export function FormField({
  id,
  label,
  hint,
  error,
  children,
  className,
}: {
  id: string;
  label: string;
  hint?: string | undefined;
  error?: string | undefined;
  children: React.ReactNode;
  className?: string | undefined;
}) {
  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-baseline justify-between gap-2">
        <Label htmlFor={id} className="text-sm font-medium tracking-wide text-foreground/90">
          {label}
        </Label>
        {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
      </div>
      {children}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

export const FormInput = React.forwardRef<HTMLInputElement, React.ComponentProps<"input"> & { invalid?: boolean | undefined }>(
  ({ className, invalid, ...props }, ref) => (
    <Input
      ref={ref}
      aria-invalid={invalid || undefined}
      className={cn(
        "h-12 rounded-sm border-input bg-ink/50 px-4 text-base text-foreground placeholder:text-muted-foreground/60 focus-visible:border-primary focus-visible:ring-primary/40 aria-[invalid=true]:border-destructive md:text-sm",
        className,
      )}
      {...props}
    />
  ),
);
FormInput.displayName = "FormInput";

interface ChoiceOption<T extends string> {
  value: T;
  label: string;
  sub?: string | undefined;
}

/** Segmented single-choice control (성별, 양력/음력). */
export function ChoiceGroup<T extends string>({
  id,
  value,
  options,
  onChange,
  ariaLabel,
}: {
  id: string;
  value: T;
  options: ChoiceOption<T>[];
  onChange: (value: T) => void;
  ariaLabel: string;
}) {
  return (
    <div id={id} role="radiogroup" aria-label={ariaLabel} className="grid grid-flow-col auto-cols-fr gap-2">
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(opt.value)}
            className={cn(
              "flex h-12 items-center justify-center gap-2 rounded-sm border text-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
              active
                ? "border-primary bg-primary/10 text-gold-soft"
                : "border-input bg-ink/50 text-muted-foreground hover:border-primary/50 hover:text-foreground",
            )}
          >
            {opt.label}
            {opt.sub && <span className="font-serif text-xs opacity-70">{opt.sub}</span>}
          </button>
        );
      })}
    </div>
  );
}
