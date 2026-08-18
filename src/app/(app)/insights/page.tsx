"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppProvider";
import {
  byCategory,
  insightLines,
  monthlyBurn,
  unused,
  usedWell,
  yearlyBurn,
} from "@/lib/compute";
import { money } from "@/lib/format";
import { CategoryBar, SubRow } from "@/components/SubBits";
import { Screen } from "@/components/ui";

export default function InsightsPage() {
  const { state } = useApp();
  const router = useRouter();
  const burn = monthlyBurn(state.subscriptions);
  const year = yearlyBurn(state.subscriptions);
  const cats = byCategory(state.subscriptions);
  const quiet = unused(state.subscriptions);
  const keep = usedWell(state.subscriptions);
  const lines = insightLines(state);

  return (
    <Screen>
      <h1 className="font-serif text-[32px] leading-tight">Insights</h1>
      <p className="mt-1 text-[14px] text-mute">
        What your money is doing — used, unused, and about to leave.
      </p>

      <div className="mt-5 rounded-3xl bg-ink px-5 py-5 text-paper">
        <p className="text-[12px] uppercase tracking-wide text-paper/60">
          If nothing changes
        </p>
        <p className="mt-1 font-serif text-[36px] leading-none">
          {money(year, state.profile.currency)}
        </p>
        <p className="mt-2 text-[13px] text-paper/70">
          {money(burn, state.profile.currency)} each month across{" "}
          {state.subscriptions.filter((s) => s.status !== "cancelled").length}{" "}
          subscriptions.
        </p>
      </div>

      <div className="mt-4 space-y-2">
        {lines.map((l) => (
          <div
            key={l.title}
            className="rounded-3xl bg-white px-4 py-3 shadow-card"
          >
            <p className="text-[13px] font-medium text-mute">
              {l.tone === "warn"
                ? "Watch"
                : l.tone === "good"
                  ? "Keep"
                  : "Pattern"}
            </p>
            <p className="font-medium">{l.title}</p>
            <p className="text-[13px] text-mute">{l.body}</p>
          </div>
        ))}
      </div>

      {cats.length > 0 && (
        <section className="mt-6 rounded-3xl bg-white p-4 shadow-card">
          <h2 className="mb-3 text-[15px] font-semibold">Where it goes</h2>
          <CategoryBar items={cats} currency={state.profile.currency} />
        </section>
      )}

      {quiet.length > 0 && (
        <section className="mt-6">
          <h2 className="mb-2 text-[15px] font-semibold">Unused or quiet</h2>
          <div className="rounded-3xl bg-white px-3 py-1 shadow-card">
            {quiet.map((sub) => (
              <SubRow
                key={sub.id}
                sub={sub}
                currency={state.profile.currency}
                onClick={() => router.push(`/subscriptions/${sub.id}`)}
              />
            ))}
          </div>
        </section>
      )}

      {keep.length > 0 && (
        <section className="mt-6">
          <h2 className="mb-2 text-[15px] font-semibold">Earning its keep</h2>
          <div className="rounded-3xl bg-white px-3 py-1 shadow-card">
            {keep.map((sub) => (
              <SubRow
                key={sub.id}
                sub={sub}
                currency={state.profile.currency}
                onClick={() => router.push(`/subscriptions/${sub.id}`)}
              />
            ))}
          </div>
        </section>
      )}

      <Link
        href="/connect"
        className="mt-6 block rounded-3xl border border-line bg-white px-4 py-4 text-[14px] text-mute"
      >
        Live usage from Netflix, Spotify, and banks will make this sharper.
        Connect when you&apos;re ready.
      </Link>
    </Screen>
  );
}
