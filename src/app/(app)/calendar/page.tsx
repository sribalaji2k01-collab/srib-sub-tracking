"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppProvider";
import { activeSubs } from "@/lib/compute";
import { money, parseISO } from "@/lib/format";
import { Avatar, Chip, Screen } from "@/components/ui";

export default function CalendarPage() {
  const { state } = useApp();
  const router = useRouter();
  const [filter, setFilter] = useState<"upcoming" | "all">("upcoming");
  const items = useMemo(() => {
    const list = activeSubs(state.subscriptions).slice();
    list.sort((a, b) => a.nextBillingDate.localeCompare(b.nextBillingDate));
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    if (filter === "upcoming") {
      return list.filter((s) => parseISO(s.nextBillingDate) >= now);
    }
    return list;
  }, [state.subscriptions, filter]);

  const grouped = useMemo(() => {
    const map = new Map<string, typeof items>();
    for (const s of items) {
      const key = monthKey(s.nextBillingDate);
      map.set(key, [...(map.get(key) ?? []), s]);
    }
    return [...map.entries()];
  }, [items]);

  return (
    <Screen>
      <h1 className="font-serif text-[32px] leading-tight">Calendar</h1>
      <p className="mt-1 text-[14px] text-mute">
        Renewals lined up against your payday on the {state.profile.payday}
        {state.profile.payday === 1 ? "st" : "th"}.
      </p>
      <div className="mt-4 flex gap-2">
        <Chip selected={filter === "upcoming"} onClick={() => setFilter("upcoming")}>
          Upcoming
        </Chip>
        <Chip selected={filter === "all"} onClick={() => setFilter("all")}>
          All active
        </Chip>
      </div>

      <div className="mt-6 space-y-6">
        {grouped.length === 0 && (
          <p className="text-mute">Nothing on the calendar yet.</p>
        )}
        {grouped.map(([month, subs]) => (
          <section key={month}>
            <h2 className="mb-2 text-[13px] font-semibold uppercase tracking-wide text-mute">
              {month}
            </h2>
            <div className="overflow-hidden rounded-3xl bg-white shadow-card">
              {subs.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => router.push(`/subscriptions/${s.id}`)}
                  className="flex w-full items-center gap-3 border-b border-line/70 px-4 py-3 last:border-0"
                >
                  <div className="w-12 text-center">
                    <p className="text-[11px] uppercase text-mute">
                      {parseISO(s.nextBillingDate).toLocaleDateString("en-IN", {
                        weekday: "short",
                      })}
                    </p>
                    <p className="font-serif text-xl leading-none">
                      {parseISO(s.nextBillingDate).getDate()}
                    </p>
                  </div>
                  <Avatar color={s.color} initials={s.initials} size={40} />
                  <div className="min-w-0 flex-1 text-left">
                    <p className="truncate font-medium">{s.name}</p>
                    <p className="text-[12px] text-mute">{s.planName}</p>
                  </div>
                  <p className="text-[14px] font-medium tabular-nums">
                    {money(s.amount, state.profile.currency)}
                  </p>
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>
    </Screen>
  );
}

function monthKey(iso: string) {
  return parseISO(iso).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });
}
