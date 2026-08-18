"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppProvider";
import {
  monthlyBurn,
  upcoming,
  unused,
  wasteMonthly,
} from "@/lib/compute";
import { greeting, money, nextPayday } from "@/lib/format";
import { reviewCopy } from "@/lib/compute";
import { MiniStat, SubRow } from "@/components/SubBits";
import { Screen } from "@/components/ui";
import { ChevronRight } from "lucide-react";

export default function HomePage() {
  const { state } = useApp();
  const router = useRouter();
  const { profile, subscriptions } = state;
  const burn = monthlyBurn(subscriptions);
  const soon = upcoming(subscriptions, 10);
  const quiet = unused(subscriptions);
  const waste = wasteMonthly(subscriptions);
  const pay = nextPayday(profile.payday);

  return (
    <Screen>
      <header className="pb-4">
        <p className="text-[13px] text-mute">{greeting(profile.name)}</p>
        <h1 className="font-serif text-[32px] leading-tight">This month&apos;s stack</h1>
      </header>

      <div className="flex gap-3">
        <MiniStat
          label="Monthly"
          value={money(burn, profile.currency, true)}
          hint={`${subscriptions.filter((s) => s.status === "active" || s.status === "trial").length} active`}
        />
        <MiniStat
          label="Quiet money"
          value={money(waste, profile.currency, true)}
          hint={quiet.length ? `${quiet.length} barely used` : "Nothing quiet"}
        />
      </div>

      <p className="mt-4 text-[13px] leading-5 text-mute">
        {reviewCopy(profile.reviewMoment)} Next payday{" "}
        {pay.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}.
      </p>

      {soon.length > 0 && (
        <section className="mt-6">
          <RowHead title="Coming up" href="/calendar" />
          <div className="rounded-3xl bg-white px-3 py-1 shadow-card">
            {soon.map(({ sub }) => (
              <SubRow
                key={sub.id}
                sub={sub}
                currency={profile.currency}
                onClick={() => router.push(`/subscriptions/${sub.id}`)}
              />
            ))}
          </div>
          <p className="mt-2 text-[12px] text-mute">
            {soon[0].days === 0
              ? "Something renews today — confirm it if you used it."
              : `Nearest renewal in ${soon[0].days} day${soon[0].days === 1 ? "" : "s"}.`}
          </p>
        </section>
      )}

      {quiet.length > 0 && (
        <section className="mt-6">
          <RowHead title="Might not be earning its keep" href="/insights" />
          <div className="rounded-3xl bg-white px-3 py-1 shadow-card">
            {quiet.slice(0, 4).map((sub) => (
              <SubRow
                key={sub.id}
                sub={sub}
                currency={profile.currency}
                onClick={() => router.push(`/subscriptions/${sub.id}`)}
              />
            ))}
          </div>
        </section>
      )}

      <section className="mt-6">
        <RowHead title="All subscriptions" href="/calendar" />
        {subscriptions.length === 0 ? (
          <Link
            href="/add"
            className="block rounded-3xl border border-dashed border-ink/20 bg-white px-5 py-8 text-center"
          >
            <p className="font-medium">Add your first subscription</p>
            <p className="mt-1 text-[13px] text-mute">
              Pick a service you already pay for. Amounts are filled in.
            </p>
          </Link>
        ) : (
          <div className="rounded-3xl bg-white px-3 py-1 shadow-card">
            {subscriptions
              .filter((s) => s.status !== "cancelled")
              .map((sub) => (
                <SubRow
                  key={sub.id}
                  sub={sub}
                  currency={profile.currency}
                  onClick={() => router.push(`/subscriptions/${sub.id}`)}
                />
              ))}
          </div>
        )}
      </section>

      <Link
        href="/connect"
        className="mt-6 flex items-center justify-between rounded-3xl bg-sage px-5 py-4 text-paper"
      >
        <div>
          <p className="font-medium">Connect apps & banks</p>
          <p className="text-[13px] text-paper/75">
            Import what you already pay — GPay, Play, Netflix…
          </p>
        </div>
        <ChevronRight size={18} />
      </Link>
    </Screen>
  );
}

function RowHead({ title, href }: { title: string; href: string }) {
  return (
    <div className="mb-2 flex items-center justify-between">
      <h2 className="text-[15px] font-semibold">{title}</h2>
      <Link href={href} className="text-[13px] text-mute">
        See all
      </Link>
    </div>
  );
}

