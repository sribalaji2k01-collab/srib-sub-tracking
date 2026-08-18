"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useApp } from "@/context/AppProvider";
import type { BillingInterval, Category, Subscription, UsageHabit } from "@/lib/types";
import { categoryLabel, usageLabel } from "@/lib/format";
import { Button, Chip, Field, Screen, TextInput } from "@/components/ui";

export default function EditSubPage() {
  const { id } = useParams<{ id: string }>();
  const { state } = useApp();
  const sub = state.subscriptions.find((s) => s.id === id);
  if (!sub) return null;
  return <EditForm key={sub.id} sub={sub} />;
}

function EditForm({ sub }: { sub: Subscription }) {
  const router = useRouter();
  const { state, patchSubscription } = useApp();
  const [name, setName] = useState(sub.name);
  const [plan, setPlan] = useState(sub.planName);
  const [amount, setAmount] = useState(String(sub.amount));
  const [interval, setInterval] = useState<BillingInterval>(sub.interval);
  const [next, setNext] = useState(sub.nextBillingDate);
  const [usage, setUsage] = useState<UsageHabit>(sub.usage);
  const [category, setCategory] = useState<Category>(sub.category);
  const [notes, setNotes] = useState(sub.notes);
  const [essential, setEssential] = useState(sub.essential);
  const [pm, setPm] = useState<string | undefined>(sub.paymentMethodId);

  const save = () => {
    patchSubscription(sub.id, {
      name,
      planName: plan,
      amount: Number(amount) || 0,
      interval,
      nextBillingDate: next,
      usage,
      category,
      notes,
      essential,
      paymentMethodId: pm,
    });
    router.back();
  };

  return (
    <Screen>
      <button type="button" className="text-[14px] text-mute" onClick={() => router.back()}>
        Back
      </button>
      <h1 className="mt-3 font-serif text-[32px] leading-tight">Edit {sub.name}</h1>
      <div className="mt-5 space-y-4">
        <Field label="Name">
          <TextInput value={name} onChange={(e) => setName(e.target.value)} />
        </Field>
        <Field label="Plan">
          <TextInput value={plan} onChange={(e) => setPlan(e.target.value)} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Amount">
            <TextInput value={amount} onChange={(e) => setAmount(e.target.value)} />
          </Field>
          <Field label="Next charge">
            <TextInput type="date" value={next} onChange={(e) => setNext(e.target.value)} />
          </Field>
        </div>
        <div className="flex flex-wrap gap-2">
          {(["monthly", "yearly", "quarterly", "weekly"] as BillingInterval[]).map(
            (i) => (
              <Chip key={i} selected={interval === i} onClick={() => setInterval(i)}>
                {i}
              </Chip>
            ),
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(categoryLabel) as Category[]).map((c) => (
            <Chip key={c} selected={category === c} onClick={() => setCategory(c)}>
              {categoryLabel[c]}
            </Chip>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(usageLabel) as UsageHabit[]).map((u) => (
            <Chip key={u} selected={usage === u} onClick={() => setUsage(u)}>
              {usageLabel[u]}
            </Chip>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {state.paymentMethods.map((p) => (
            <Chip key={p.id} selected={pm === p.id} onClick={() => setPm(p.id)}>
              {p.label}
            </Chip>
          ))}
        </div>
        <label className="flex items-center gap-3 text-[14px]">
          <input
            type="checkbox"
            checked={essential}
            onChange={(e) => setEssential(e.target.checked)}
          />
          Essential
        </label>
        <Field label="Notes">
          <TextInput value={notes} onChange={(e) => setNotes(e.target.value)} />
        </Field>
        <Button className="w-full" onClick={save}>
          Save changes
        </Button>
      </div>
    </Screen>
  );
}
