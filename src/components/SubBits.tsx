"use client";

import { Avatar } from "./ui";
import {
  categoryLabel,
  intervalShort,
  money,
  relativeDay,
} from "@/lib/format";
import type { Currency, Subscription } from "@/lib/types";

export function SubRow({
  sub,
  currency,
  onClick,
}: {
  sub: Subscription;
  currency: Currency;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-2xl py-2.5 text-left"
    >
      <Avatar color={sub.color} initials={sub.initials} />
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-2">
          <p className="truncate font-medium text-ink">{sub.name}</p>
          <p className="shrink-0 font-medium tabular-nums">
            {money(sub.amount, currency)}
            <span className="text-mute text-[12px] font-normal">
              {intervalShort[sub.interval]}
            </span>
          </p>
        </div>
        <p className="truncate text-[13px] text-mute">
          {sub.planName} · {relativeDay(sub.nextBillingDate)}
        </p>
      </div>
    </button>
  );
}

export function MiniStat({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="flex-1 rounded-3xl bg-white p-4 shadow-card">
      <p className="text-[12px] font-medium text-mute">{label}</p>
      <p className="mt-1 font-serif text-[28px] leading-none tracking-tight text-ink">
        {value}
      </p>
      {hint ? <p className="mt-2 text-[12px] text-mute">{hint}</p> : null}
    </div>
  );
}

export function CategoryBar({
  items,
  currency,
}: {
  items: { category: Subscription["category"]; amount: number }[];
  currency: Currency;
}) {
  const max = Math.max(...items.map((i) => i.amount), 1);
  return (
    <div className="flex flex-col gap-3">
      {items.map((i) => (
        <div key={i.category}>
          <div className="mb-1 flex justify-between text-[13px]">
            <span>{categoryLabel[i.category]}</span>
            <span className="tabular-nums text-mute">
              {money(i.amount, currency)}
            </span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-line">
            <div
              className="h-full rounded-full bg-sage"
              style={{ width: `${(i.amount / max) * 100}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
