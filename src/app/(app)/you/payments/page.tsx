"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppProvider";
import { uid } from "@/lib/format";
import type { PaymentKind, PaymentMethod } from "@/lib/types";
import { Button, Chip, Field, Screen, TextInput } from "@/components/ui";

export default function PaymentsPage() {
  const { state, addPaymentMethod } = useApp();
  const router = useRouter();
  const [kind, setKind] = useState<PaymentKind>("upi");
  const [label, setLabel] = useState("");
  const [last4, setLast4] = useState("");
  const [upi, setUpi] = useState("");

  const add = () => {
    const pm: PaymentMethod = {
      id: uid("pm"),
      kind,
      label: label.trim() || kind.toUpperCase(),
      last4: last4 || undefined,
      upiId: upi || undefined,
      isDefault: state.paymentMethods.length === 0,
    };
    addPaymentMethod(pm);
    setLabel("");
    setLast4("");
    setUpi("");
  };

  return (
    <Screen>
      <button type="button" className="text-[14px] text-mute" onClick={() => router.back()}>
        Back
      </button>
      <h1 className="mt-3 font-serif text-[32px] leading-tight">Payment methods</h1>
      <p className="mt-1 text-[14px] text-mute">
        Used on the checkout confirmation when a renewal posts.
      </p>

      <div className="mt-5 space-y-2">
        {state.paymentMethods.map((pm) => (
          <div key={pm.id} className="rounded-3xl bg-white px-4 py-3 shadow-card">
            <p className="font-medium">{pm.label}</p>
            <p className="text-[13px] text-mute">
              {pm.kind}
              {pm.last4 ? ` · •••• ${pm.last4}` : ""}
              {pm.upiId ? ` · ${pm.upiId}` : ""}
              {pm.isDefault ? " · default" : ""}
            </p>
          </div>
        ))}
      </div>

      <h2 className="mt-8 text-[15px] font-semibold">Add one</h2>
      <div className="mt-2 flex flex-wrap gap-2">
        {(
          [
            ["upi", "UPI"],
            ["card", "Card"],
            ["netbanking", "Net banking"],
            ["wallet", "Wallet"],
            ["google-pay", "GPay"],
            ["apple-pay", "Apple Pay"],
          ] as [PaymentKind, string][]
        ).map(([id, t]) => (
          <Chip key={id} selected={kind === id} onClick={() => setKind(id)}>
            {t}
          </Chip>
        ))}
      </div>
      <div className="mt-3 space-y-3">
        <Field label="Label">
          <TextInput
            placeholder="HDFC, PhonePe UPI…"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
          />
        </Field>
        {kind === "card" && (
          <Field label="Last 4">
            <TextInput
              maxLength={4}
              value={last4}
              onChange={(e) => setLast4(e.target.value.replace(/\D/g, ""))}
            />
          </Field>
        )}
        {kind === "upi" && (
          <Field label="UPI ID">
            <TextInput value={upi} onChange={(e) => setUpi(e.target.value)} />
          </Field>
        )}
        <Button className="w-full" onClick={add} disabled={!label.trim()}>
          Save method
        </Button>
      </div>
    </Screen>
  );
}
