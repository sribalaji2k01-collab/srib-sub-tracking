"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { catalog } from "@/lib/catalog";
import { draftFromCatalog, emptyDraft, subscriptionFromDraft } from "@/lib/store";
import { initialsFrom, intervalLabel, money } from "@/lib/format";
import type { BillingInterval, Category, DraftSubscription, UsageHabit } from "@/lib/types";
import { useApp } from "@/context/AppProvider";
import {
  Avatar,
  Button,
  Chip,
  Field,
  ProgressDots,
  Screen,
  TextInput,
} from "@/components/ui";
import { categoryLabel, usageLabel } from "@/lib/format";

const categories = Object.keys(categoryLabel) as Category[];

export default function AddPage() {
  const { state, upsertSubscription } = useApp();
  const router = useRouter();
  const [phase, setPhase] = useState<"pick" | "form" | "done">("pick");
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState<DraftSubscription>(emptyDraft);
  const [createdId, setCreatedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return catalog.filter(
      (c) =>
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.category.includes(q),
    );
  }, [query]);

  const startCatalog = (id: string) => {
    const d = draftFromCatalog(id);
    d.paymentMethodId = state.paymentMethods.find((p) => p.isDefault)?.id;
    setDraft(d);
    setPhase("form");
  };

  const startManual = () => {
    const d = emptyDraft();
    d.paymentMethodId = state.paymentMethods.find((p) => p.isDefault)?.id;
    setDraft(d);
    setPhase("form");
  };

  const save = () => {
    const sub = subscriptionFromDraft(draft, state.profile);
    upsertSubscription(sub, true);
    setCreatedId(sub.id);
    setPhase("done");
  };

  if (phase === "done" && createdId) {
    return (
      <Screen>
        <div className="flex flex-1 flex-col justify-center">
          <p className="text-[13px] font-medium uppercase tracking-wide text-mute">
            Added
          </p>
          <h1 className="mt-2 font-serif text-[36px] leading-tight">{draft.name}</h1>
          <p className="mt-2 text-[16px] text-mute">
            Next charge {draft.nextBillingDate} ·{" "}
            {money(Number(draft.amount) || 0, state.profile.currency)}{" "}
            {intervalLabel[draft.interval].toLowerCase()}.
          </p>
          <div className="mt-8 flex flex-col gap-3">
            <Button onClick={() => router.push(`/subscriptions/${createdId}`)}>
              Open details
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setPhase("pick");
                setDraft(emptyDraft());
                setCreatedId(null);
              }}
            >
              Add another
            </Button>
            <Button variant="ghost" onClick={() => router.push("/home")}>
              Back home
            </Button>
          </div>
        </div>
      </Screen>
    );
  }

  if (phase === "form") {
    const valid = draft.name.trim() && Number(draft.amount) > 0;
    return (
      <Screen>
        <button type="button" className="text-[14px] text-mute" onClick={() => setPhase("pick")}>
          Back
        </button>
        <ProgressDots step={1} total={2} />
        <h1 className="mt-3 font-serif text-[32px] leading-tight">
          {draft.catalogId ? draft.name : "Custom subscription"}
        </h1>
        <p className="text-[14px] text-mute">
          Confirm the money, the rhythm, and how often you actually use it.
        </p>

        <div className="mt-5 space-y-4">
          <Field label="Name">
            <TextInput
              value={draft.name}
              onChange={(e) =>
                setDraft((d) => ({
                  ...d,
                  name: e.target.value,
                  initials: initialsFrom(e.target.value),
                }))
              }
            />
          </Field>
          <Field label="Plan">
            <TextInput
              value={draft.planName}
              onChange={(e) => setDraft((d) => ({ ...d, planName: e.target.value }))}
            />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label={`Amount (${state.profile.currency})`}>
              <TextInput
                inputMode="decimal"
                value={draft.amount}
                onChange={(e) => setDraft((d) => ({ ...d, amount: e.target.value }))}
              />
            </Field>
            <Field label="Next charge">
              <TextInput
                type="date"
                value={draft.nextBillingDate}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, nextBillingDate: e.target.value }))
                }
              />
            </Field>
          </div>
          <div>
            <p className="mb-2 text-[13px] font-medium text-mute">Billing</p>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ["monthly", "Monthly"],
                  ["yearly", "Yearly"],
                  ["quarterly", "Quarterly"],
                  ["weekly", "Weekly"],
                ] as [BillingInterval, string][]
              ).map(([id, t]) => (
                <Chip
                  key={id}
                  selected={draft.interval === id}
                  onClick={() => setDraft((d) => ({ ...d, interval: id }))}
                >
                  {t}
                </Chip>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 text-[13px] font-medium text-mute">Category</p>
            <div className="flex flex-wrap gap-2">
              {categories.map((c) => (
                <Chip
                  key={c}
                  selected={draft.category === c}
                  onClick={() => setDraft((d) => ({ ...d, category: c }))}
                >
                  {categoryLabel[c]}
                </Chip>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 text-[13px] font-medium text-mute">
              How often do you actually open this?
            </p>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(usageLabel) as UsageHabit[]).map((u) => (
                <Chip
                  key={u}
                  selected={draft.usage === u}
                  onClick={() => setDraft((d) => ({ ...d, usage: u }))}
                >
                  {usageLabel[u]}
                </Chip>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 text-[13px] font-medium text-mute">Pays from</p>
            <div className="flex flex-wrap gap-2">
              {state.paymentMethods.map((pm) => (
                <Chip
                  key={pm.id}
                  selected={draft.paymentMethodId === pm.id}
                  onClick={() => setDraft((d) => ({ ...d, paymentMethodId: pm.id }))}
                >
                  {pm.label}
                </Chip>
              ))}
            </div>
          </div>
          <label className="flex items-center gap-3 text-[14px]">
            <input
              type="checkbox"
              checked={draft.essential}
              onChange={(e) =>
                setDraft((d) => ({ ...d, essential: e.target.checked }))
              }
              className="h-4 w-4"
            />
            Essential — don&apos;t flag as unused
          </label>
          <Field label="Note (optional)">
            <TextInput
              placeholder="Family plan, office pays, trial…"
              value={draft.notes}
              onChange={(e) => setDraft((d) => ({ ...d, notes: e.target.value }))}
            />
          </Field>
        </div>
        <Button className="mt-6 w-full" disabled={!valid} onClick={save}>
          Save subscription
        </Button>
      </Screen>
    );
  }

  return (
    <Screen>
      <h1 className="font-serif text-[32px] leading-tight">Add</h1>
      <p className="mt-1 text-[14px] text-mute">
        Search a service you already pay for, or enter one by hand.
      </p>
      <div className="relative mt-4">
        <Search
          size={18}
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-mute"
        />
        <TextInput
          className="pl-11"
          placeholder="Netflix, Jio, Cursor…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <button
        type="button"
        onClick={startManual}
        className="mt-4 w-full rounded-3xl border border-dashed border-ink/20 bg-white px-4 py-4 text-left"
      >
        <p className="font-medium">Something not in the list</p>
        <p className="text-[13px] text-mute">Name, amount, next charge. 20 seconds.</p>
      </button>

      <div className="mt-5 space-y-1">
        {filtered.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => startCatalog(c.id)}
            className="flex w-full items-center gap-3 rounded-2xl px-1 py-2.5 text-left"
          >
            <Avatar color={c.color} initials={c.initials} />
            <div className="min-w-0 flex-1">
              <p className="font-medium">{c.name}</p>
              <p className="text-[13px] text-mute">
                {c.planName} · {categoryLabel[c.category]}
              </p>
            </div>
            <p className="text-[13px] tabular-nums text-mute">
              {money(c.amount, state.profile.currency)}
            </p>
          </button>
        ))}
      </div>
    </Screen>
  );
}
