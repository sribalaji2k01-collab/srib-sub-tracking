"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useApp } from "@/context/AppProvider";
import { chargesForSub } from "@/lib/compute";
import {
  categoryLabel,
  formatFull,
  intervalLabel,
  money,
  relativeDay,
  usageLabel,
} from "@/lib/format";
import { Avatar, Button, Screen } from "@/components/ui";

export default function SubDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { state, patchSubscription, removeSubscription } = useApp();
  const sub = state.subscriptions.find((s) => s.id === id);
  const charges = sub ? chargesForSub(state.charges, sub.id) : [];
  const pm = state.paymentMethods.find((p) => p.id === sub?.paymentMethodId);
  const upcoming = charges.find((c) => c.status === "upcoming");

  if (!sub) {
    return (
      <Screen>
        <p>That subscription isn&apos;t here.</p>
        <Button className="mt-4" onClick={() => router.push("/home")}>
          Home
        </Button>
      </Screen>
    );
  }

  return (
    <Screen>
      <button type="button" className="text-[14px] text-mute" onClick={() => router.back()}>
        Back
      </button>
      <div className="mt-4 flex items-start gap-3">
        <Avatar color={sub.color} initials={sub.initials} size={56} />
        <div>
          <h1 className="font-serif text-[32px] leading-tight">{sub.name}</h1>
          <p className="text-[14px] text-mute">
            {sub.planName} · {categoryLabel[sub.category]}
          </p>
        </div>
      </div>

      <div className="mt-5 rounded-3xl bg-white p-5 shadow-card">
        <p className="text-[12px] uppercase tracking-wide text-mute">Next charge</p>
        <p className="font-serif text-[36px] leading-none">
          {money(sub.amount, sub.currency)}
        </p>
        <p className="mt-2 text-[14px] text-mute">
          {relativeDay(sub.nextBillingDate)} · {formatFull(sub.nextBillingDate)} ·{" "}
          {intervalLabel[sub.interval]}
        </p>
        <p className="mt-1 text-[13px] text-mute">
          {pm ? `Pays from ${pm.label}` : "No payment method attached"}
        </p>
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-3">
        <Info label="Status" value={sub.status} />
        <Info label="Usage" value={usageLabel[sub.usage]} />
        <Info label="Source" value={sub.source} />
        <Info label="Essential" value={sub.essential ? "Yes" : "No"} />
      </dl>

      {sub.notes ? (
        <p className="mt-4 rounded-3xl bg-white px-4 py-3 text-[14px] shadow-card">
          {sub.notes}
        </p>
      ) : null}

      {upcoming && (
        <Link
          href={`/pay/${upcoming.id}`}
          className="mt-5 block rounded-3xl bg-sage px-5 py-4 text-paper"
        >
          <p className="font-medium">Confirm this renewal</p>
          <p className="text-[13px] text-paper/75">
            Checkout-style receipt — log what the money was for.
          </p>
        </Link>
      )}

      <h2 className="mt-6 text-[15px] font-semibold">Charges</h2>
      <div className="mt-2 overflow-hidden rounded-3xl bg-white shadow-card">
        {charges.map((c) => (
          <div
            key={c.id}
            className="flex items-center justify-between border-b border-line/70 px-4 py-3 last:border-0"
          >
            <div>
              <p className="text-[14px] font-medium">{formatFull(c.date)}</p>
              <p className="text-[12px] text-mute">
                {c.status}
                {c.usedFor ? ` · ${c.usedFor}` : ""}
              </p>
            </div>
            <p className="tabular-nums">{money(c.amount, sub.currency)}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-col gap-2">
        <Button variant="outline" onClick={() => router.push(`/subscriptions/${sub.id}/edit`)}>
          Edit details
        </Button>
        {sub.status !== "paused" ? (
          <Button
            variant="outline"
            onClick={() => patchSubscription(sub.id, { status: "paused" })}
          >
            Pause tracking
          </Button>
        ) : (
          <Button
            variant="outline"
            onClick={() => patchSubscription(sub.id, { status: "active" })}
          >
            Resume
          </Button>
        )}
        <Button
          variant="ghost"
          className="text-rose"
          onClick={() => {
            patchSubscription(sub.id, { status: "cancelled" });
          }}
        >
          Mark cancelled
        </Button>
        <Button
          variant="ghost"
          className="text-mute"
          onClick={() => {
            if (confirm("Remove this subscription from Lumen?")) {
              removeSubscription(sub.id);
              router.replace("/home");
            }
          }}
        >
          Delete
        </Button>
      </div>
    </Screen>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-3xl bg-white px-4 py-3 shadow-card">
      <p className="text-[12px] text-mute">{label}</p>
      <p className="capitalize">{value}</p>
    </div>
  );
}
