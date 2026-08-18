"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useApp } from "@/context/AppProvider";
import { formatFull, money } from "@/lib/format";
import { Avatar, Button, Chip, Screen, TextInput } from "@/components/ui";

const reasons = [
  "Watched / listened this cycle",
  "Used for work",
  "Family used it",
  "Didn't really use it",
  "Keeping for now anyway",
];

export default function PayPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { state, confirmCharge, skipCharge } = useApp();
  const charge = state.charges.find((c) => c.id === id);
  const sub = state.subscriptions.find((s) => s.id === charge?.subscriptionId);
  const pm = state.paymentMethods.find((p) => p.id === sub?.paymentMethodId);
  const [step, setStep] = useState<"review" | "method" | "done">("review");
  const [usedFor, setUsedFor] = useState(reasons[0]);
  const [note, setNote] = useState("");

  if (!charge || !sub) {
    return (
      <Screen>
        <p>This charge is gone.</p>
        <Button className="mt-4" onClick={() => router.push("/home")}>
          Home
        </Button>
      </Screen>
    );
  }

  if (step === "done") {
    return (
      <Screen>
        <div className="flex flex-1 flex-col justify-center">
          <p className="text-[13px] uppercase tracking-wide text-mute">Logged</p>
          <h1 className="mt-2 font-serif text-[36px] leading-tight">
            {money(charge.amount, sub.currency)} to {sub.name}
          </h1>
          <p className="mt-3 text-[15px] text-mute">
            {usedFor}. The next renewal is queued on the calendar.
          </p>
          <Button className="mt-8 w-full" onClick={() => router.push("/home")}>
            Done
          </Button>
        </div>
      </Screen>
    );
  }

  return (
    <Screen>
      <button type="button" className="text-[14px] text-mute" onClick={() => router.back()}>
        Close
      </button>
      <p className="mt-4 text-[13px] font-medium uppercase tracking-wide text-mute">
        Renewal checkout
      </p>
      <h1 className="font-serif text-[32px] leading-tight">Confirm this charge</h1>
      <p className="mt-1 text-[14px] text-mute">
        Same shape as a checkout — merchant, plan, method — so you know what the
        money was for.
      </p>

      <div className="mt-5 rounded-3xl bg-white p-4 shadow-card">
        <div className="flex items-center gap-3">
          <Avatar color={sub.color} initials={sub.initials} />
          <div>
            <p className="font-medium">{sub.name}</p>
            <p className="text-[13px] text-mute">{sub.planName}</p>
          </div>
        </div>
        <div className="mt-4 flex items-end justify-between border-t border-line pt-4">
          <span className="text-mute">Due {formatFull(charge.date)}</span>
          <span className="font-serif text-3xl">
            {money(charge.amount, sub.currency)}
          </span>
        </div>
      </div>

      {step === "review" && (
        <>
          <p className="mt-6 text-[13px] font-medium text-mute">What was this for?</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {reasons.map((r) => (
              <Chip key={r} selected={usedFor === r} onClick={() => setUsedFor(r)}>
                {r}
              </Chip>
            ))}
          </div>
          <TextInput
            className="mt-3"
            placeholder="Optional note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
          <Button className="mt-6 w-full" onClick={() => setStep("method")}>
            Continue to pay
          </Button>
        </>
      )}

      {step === "method" && (
        <>
          <div className="mt-5 rounded-3xl bg-white px-4 py-4 shadow-card">
            <p className="text-[12px] text-mute">Paying with</p>
            <p className="font-medium">{pm?.label ?? "Default method"}</p>
            <p className="text-[13px] text-mute">
              {pm?.kind}
              {pm?.last4 ? ` · •••• ${pm.last4}` : ""}
              {pm?.upiId ? ` · ${pm.upiId}` : ""}
            </p>
          </div>
          <p className="mt-3 text-[12px] text-mute">
            This doesn&apos;t charge a real card. It records the renewal in Lumen
            so your history matches what left your account.
          </p>
          <Button
            className="mt-6 w-full"
            onClick={() => {
              confirmCharge(charge.id, note ? `${usedFor} — ${note}` : usedFor);
              setStep("done");
            }}
          >
            Log {money(charge.amount, sub.currency)}
          </Button>
          <Button
            variant="ghost"
            className="w-full"
            onClick={() => {
              skipCharge(charge.id);
              router.push(`/subscriptions/${sub.id}`);
            }}
          >
            Charge failed / skipped
          </Button>
        </>
      )}
    </Screen>
  );
}
