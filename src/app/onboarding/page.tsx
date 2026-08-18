"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { catalogByLifestyle } from "@/lib/catalog";
import { money } from "@/lib/format";
import type {
  Currency,
  Goal,
  Lifestyle,
  Profile,
  ReminderStyle,
  ReviewMoment,
} from "@/lib/types";
import { defaultProfile } from "@/lib/types";
import { useApp } from "@/context/AppProvider";
import { Guard } from "@/components/Shell";
import {
  Avatar,
  Button,
  Chip,
  Field,
  ProgressDots,
  Screen,
  TextInput,
} from "@/components/ui";

const goals: { id: Goal; title: string; body: string }[] = [
  {
    id: "no-surprises",
    title: "No surprise charges",
    body: "Warn me before money leaves",
  },
  {
    id: "cut-unused",
    title: "Cut what I don't use",
    body: "Show quiet subscriptions",
  },
  {
    id: "see-where-money-goes",
    title: "See where money goes",
    body: "A clear picture of the stack",
  },
  {
    id: "family-clarity",
    title: "Family / shared plans",
    body: "Who is actually using what",
  },
];

const lifestyles: { id: Lifestyle; title: string; body: string }[] = [
  { id: "student", title: "Student", body: "Classes, music, a few tools" },
  { id: "professional", title: "Working", body: "Work apps, commute, food" },
  { id: "family", title: "Family", body: "Shared streaming and utilities" },
  { id: "creator", title: "Maker / creator", body: "Design, AI, cloud" },
  { id: "mixed", title: "A bit of everything", body: "We'll keep it flexible" },
];

const moments: { id: ReviewMoment; title: string; body: string }[] = [
  { id: "sunday-morning", title: "Sunday morning", body: "Quiet week-ahead pass" },
  { id: "payday-evening", title: "Payday evening", body: "Right after salary lands" },
  { id: "month-end", title: "Month end", body: "Close the books" },
  { id: "as-needed", title: "When something pings", body: "I'll open it as needed" },
];

export default function OnboardingPage() {
  const { completeOnboarding } = useApp();
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [profile, setProfile] = useState<Profile>({ ...defaultProfile });
  const [picked, setPicked] = useState<string[]>([]);

  const suggestions = useMemo(
    () => catalogByLifestyle(profile.lifestyle).slice(0, 18),
    [profile.lifestyle],
  );

  const next = () => setStep((s) => s + 1);
  const back = () => setStep((s) => Math.max(0, s - 1));

  const finish = () => {
    completeOnboarding(profile, picked);
    router.replace("/home");
  };

  return (
    <Guard>
      <Screen>
        <div className="mb-6 flex items-center justify-between">
          <button
            type="button"
            onClick={step === 0 ? () => router.push("/") : back}
            className="text-[14px] text-mute"
          >
            Back
          </button>
          <ProgressDots step={step} total={7} />
          <span className="w-10" />
        </div>

        {step === 0 && (
          <Step title="What should we call you?">
            <Field label="First name">
              <TextInput
                autoFocus
                placeholder="e.g. Sri"
                value={profile.name}
                onChange={(e) =>
                  setProfile((p) => ({ ...p, name: e.target.value }))
                }
              />
            </Field>
            <Field label="Currency you think in">
              <div className="flex flex-wrap gap-2">
                {(["INR", "USD", "EUR", "GBP"] as Currency[]).map((c) => (
                  <Chip
                    key={c}
                    selected={profile.currency === c}
                    onClick={() => setProfile((p) => ({ ...p, currency: c }))}
                  >
                    {c}
                  </Chip>
                ))}
              </div>
            </Field>
            <Button
              className="mt-auto w-full"
              disabled={!profile.name.trim()}
              onClick={next}
            >
              Continue
            </Button>
          </Step>
        )}

        {step === 1 && (
          <Step
            title={`Nice to meet you, ${profile.name.trim().split(" ")[0]}.`}
            subtitle="What should Lumen watch for? Pick any that feel true."
          >
            <div className="flex flex-col gap-2">
              {goals.map((g) => {
                const on = profile.goals.includes(g.id);
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() =>
                      setProfile((p) => ({
                        ...p,
                        goals: on
                          ? p.goals.filter((x) => x !== g.id)
                          : [...p.goals, g.id],
                      }))
                    }
                    className={`rounded-3xl border px-4 py-3 text-left ${
                      on ? "border-ink bg-white" : "border-line bg-white/60"
                    }`}
                  >
                    <p className="font-medium">{g.title}</p>
                    <p className="text-[13px] text-mute">{g.body}</p>
                  </button>
                );
              })}
            </div>
            <Button className="mt-auto w-full" onClick={next}>
              Continue
            </Button>
          </Step>
        )}

        {step === 2 && (
          <Step title="How does a typical week look?">
            <div className="flex flex-col gap-2">
              {lifestyles.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setProfile((p) => ({ ...p, lifestyle: g.id }))}
                  className={`rounded-3xl border px-4 py-3 text-left ${
                    profile.lifestyle === g.id
                      ? "border-ink bg-white"
                      : "border-line bg-white/60"
                  }`}
                >
                  <p className="font-medium">{g.title}</p>
                  <p className="text-[13px] text-mute">{g.body}</p>
                </button>
              ))}
            </div>
            <Button className="mt-auto w-full" onClick={next}>
              Continue
            </Button>
          </Step>
        )}

        {step === 3 && (
          <Step
            title="When does money usually arrive?"
            subtitle="We'll watch charges that cluster right after payday."
          >
            <Field label="Payday of the month">
              <TextInput
                type="number"
                min={1}
                max={31}
                value={profile.payday}
                onChange={(e) =>
                  setProfile((p) => ({
                    ...p,
                    payday: Math.min(31, Math.max(1, Number(e.target.value) || 1)),
                  }))
                }
              />
            </Field>
            <p className="text-[14px] text-mute">
              Typical: 1st, last working day, or the 7th. You can change this
              later.
            </p>
            <Button className="mt-auto w-full" onClick={next}>
              Continue
            </Button>
          </Step>
        )}

        {step === 4 && (
          <Step title="When do you like to look at money?">
            <div className="flex flex-col gap-2">
              {moments.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() =>
                    setProfile((p) => ({ ...p, reviewMoment: g.id }))
                  }
                  className={`rounded-3xl border px-4 py-3 text-left ${
                    profile.reviewMoment === g.id
                      ? "border-ink bg-white"
                      : "border-line bg-white/60"
                  }`}
                >
                  <p className="font-medium">{g.title}</p>
                  <p className="text-[13px] text-mute">{g.body}</p>
                </button>
              ))}
            </div>
            <p className="mt-4 text-[13px] font-medium text-mute">Nudges</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {(
                [
                  ["quiet", "Quiet"],
                  ["timely", "On time"],
                  ["proactive", "A bit early"],
                ] as [ReminderStyle, string][]
              ).map(([id, label]) => (
                <Chip
                  key={id}
                  selected={profile.reminderStyle === id}
                  onClick={() =>
                    setProfile((p) => ({ ...p, reminderStyle: id }))
                  }
                >
                  {label}
                </Chip>
              ))}
            </div>
            <Button className="mt-auto w-full" onClick={next}>
              Continue
            </Button>
          </Step>
        )}

        {step === 5 && (
          <Step
            title="What are you already paying for?"
            subtitle="Tap everything that rings a bell. You can fix prices on the next screen — this is the fastest way in."
          >
            <div className="grid grid-cols-2 gap-2">
              {suggestions.map((c) => {
                const on = picked.includes(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() =>
                      setPicked((p) =>
                        on ? p.filter((x) => x !== c.id) : [...p, c.id],
                      )
                    }
                    className={`flex items-center gap-2 rounded-3xl border px-3 py-3 text-left ${
                      on ? "border-ink bg-white" : "border-line bg-white/70"
                    }`}
                  >
                    <Avatar color={c.color} initials={c.initials} size={36} />
                    <div className="min-w-0">
                      <p className="truncate text-[14px] font-medium">{c.name}</p>
                      <p className="text-[12px] text-mute">
                        {money(c.amount, profile.currency)}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
            <Button className="mt-6 w-full" onClick={next}>
              {picked.length
                ? `Continue with ${picked.length}`
                : "Skip for now"}
            </Button>
          </Step>
        )}

        {step === 6 && (
          <Step
            title="You're set."
            subtitle={
              picked.length
                ? `${picked.length} subscription${picked.length === 1 ? "" : "s"} ready. You can adjust any amount after this.`
                : "You can add your first subscription from the + button. It takes about 20 seconds."
            }
          >
            <div className="rounded-3xl bg-sage px-5 py-6 text-paper">
              <p className="font-serif text-3xl leading-tight">
                {profile.name.split(" ")[0]}, Lumen will follow your{" "}
                {profile.reviewMoment.replace("-", " ")} rhythm.
              </p>
              <p className="mt-3 text-[14px] text-paper/80">
                Payday around the {profile.payday}
                {profile.payday === 1 ? "st" : "th"}. Reminders stay{" "}
                {profile.reminderStyle}.
              </p>
            </div>
            <Button className="mt-auto w-full" onClick={finish}>
              Open Lumen
            </Button>
          </Step>
        )}
      </Screen>
    </Guard>
  );
}

function Step({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-1 flex-col gap-5">
      <div>
        <h1 className="font-serif text-[32px] leading-tight tracking-tight">
          {title}
        </h1>
        {subtitle ? (
          <p className="mt-2 text-[15px] leading-6 text-mute">{subtitle}</p>
        ) : null}
      </div>
      {children}
    </div>
  );
}
