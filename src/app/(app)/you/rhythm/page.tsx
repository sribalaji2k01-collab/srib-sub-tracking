"use client";

import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppProvider";
import type { ReminderStyle, ReviewMoment } from "@/lib/types";
import { Chip, Field, Screen, TextInput } from "@/components/ui";

export default function RhythmPage() {
  const { state, setProfile } = useApp();
  const router = useRouter();
  const p = state.profile;

  return (
    <Screen>
      <button type="button" className="text-[14px] text-mute" onClick={() => router.back()}>
        Back
      </button>
      <h1 className="mt-3 font-serif text-[32px] leading-tight">Your rhythm</h1>
      <p className="mt-1 text-[14px] text-mute">
        Lumen times warnings around payday and the hour you actually review money.
      </p>

      <div className="mt-6 space-y-5">
        <Field label="Payday">
          <TextInput
            type="number"
            min={1}
            max={31}
            value={p.payday}
            onChange={(e) =>
              setProfile({
                payday: Math.min(31, Math.max(1, Number(e.target.value) || 1)),
              })
            }
          />
        </Field>
        <div>
          <p className="mb-2 text-[13px] font-medium text-mute">Review moment</p>
          <div className="flex flex-wrap gap-2">
            {(
              [
                ["sunday-morning", "Sunday morning"],
                ["payday-evening", "Payday evening"],
                ["month-end", "Month end"],
                ["as-needed", "As needed"],
              ] as [ReviewMoment, string][]
            ).map(([id, t]) => (
              <Chip
                key={id}
                selected={p.reviewMoment === id}
                onClick={() => setProfile({ reviewMoment: id })}
              >
                {t}
              </Chip>
            ))}
          </div>
        </div>
        <div>
          <p className="mb-2 text-[13px] font-medium text-mute">Nudges</p>
          <div className="flex flex-wrap gap-2">
            {(
              [
                ["quiet", "Quiet"],
                ["timely", "On time"],
                ["proactive", "A bit early"],
              ] as [ReminderStyle, string][]
            ).map(([id, t]) => (
              <Chip
                key={id}
                selected={p.reminderStyle === id}
                onClick={() => setProfile({ reminderStyle: id })}
              >
                {t}
              </Chip>
            ))}
          </div>
        </div>
      </div>
    </Screen>
  );
}
