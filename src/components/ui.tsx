"use client";

import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from "react";

export function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

export function Button({
  variant = "primary",
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "ghost" | "soft" | "danger" | "outline";
}) {
  const styles = {
    primary:
      "bg-ink text-paper hover:bg-ink/90 disabled:bg-ink/30",
    ghost: "bg-transparent text-ink hover:bg-ink/5",
    soft: "bg-sage text-paper hover:bg-sage/90",
    danger: "bg-rose text-white hover:bg-rose/90",
    outline: "bg-white text-ink border border-line hover:bg-paper",
  }[variant];
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-[15px] font-medium transition active:scale-[0.98] disabled:pointer-events-none",
        styles,
        className,
      )}
      {...props}
    />
  );
}

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-[13px] font-medium text-mute">{label}</span>
      {children}
      {hint ? <span className="text-[12px] text-mute">{hint}</span> : null}
    </label>
  );
}

export function TextInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={cn(
        "h-12 w-full rounded-2xl border border-line bg-white px-4 text-[16px] outline-none transition placeholder:text-mute/70 focus:border-ink",
        props.className,
      )}
    />
  );
}

export function Chip({
  selected,
  children,
  onClick,
}: {
  selected?: boolean;
  children: ReactNode;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-full px-3.5 py-2 text-[13px] font-medium transition",
        selected
          ? "bg-ink text-paper"
          : "bg-white text-ink border border-line hover:border-ink/40",
      )}
    >
      {children}
    </button>
  );
}

export function Card({
  children,
  className,
  onClick,
}: {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
}) {
  const Comp = onClick ? "button" : "div";
  return (
    <Comp
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className={cn(
        "w-full rounded-3xl bg-white p-4 text-left shadow-card",
        onClick && "transition active:scale-[0.99]",
        className,
      )}
    >
      {children}
    </Comp>
  );
}

export function Avatar({
  color,
  initials,
  size = 44,
}: {
  color: string;
  initials: string;
  size?: number;
}) {
  return (
    <div
      className="flex shrink-0 items-center justify-center rounded-2xl text-white font-semibold tracking-tight"
      style={{
        background: color,
        width: size,
        height: size,
        fontSize: size > 40 ? 14 : 12,
      }}
    >
      {initials}
    </div>
  );
}

export function Screen({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex min-h-full flex-col px-5 pb-8 pt-4", className)}>
      {children}
    </div>
  );
}

export function ProgressDots({ step, total }: { step: number; total: number }) {
  return (
    <div className="flex gap-1.5">
      {Array.from({ length: total }).map((_, i) => (
        <span
          key={i}
          className={cn(
            "h-1 rounded-full transition-all",
            i <= step ? "w-5 bg-ink" : "w-2 bg-line",
          )}
        />
      ))}
    </div>
  );
}
