"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { useApp } from "@/context/AppProvider";
import { Screen } from "@/components/ui";

export default function YouPage() {
  const { state, resetAll } = useApp();
  const router = useRouter();
  const p = state.profile;
  const connected = state.connections.filter((c) => c.status === "connected").length;

  return (
    <Screen>
      <h1 className="font-serif text-[32px] leading-tight">You</h1>
      <p className="mt-1 text-[14px] text-mute">
        {p.name} · {p.currency} · payday {p.payday}
      </p>

      <div className="mt-6 overflow-hidden rounded-3xl bg-white shadow-card">
        <Row href="/connect" title="Connected apps" hint={`${connected} live`} />
        <Row href="/you/payments" title="Payment methods" hint={`${state.paymentMethods.length}`} />
        <Row href="/you/rhythm" title="Your rhythm" hint={p.reviewMoment.replace(/-/g, " ")} />
      </div>

      <div className="mt-4 overflow-hidden rounded-3xl bg-white shadow-card">
        <button
          type="button"
          onClick={() => {
            if (confirm("Clear all local data and start over?")) {
              resetAll();
              router.replace("/");
            }
          }}
          className="flex w-full items-center justify-between px-4 py-4 text-left text-rose"
        >
          Reset this device
        </button>
      </div>

      <p className="mt-6 text-[12px] leading-5 text-mute">
        Lumen stores everything in this browser for now. Connecting banks and
        merchant apps is designed in, and will attach real records to the same
        screens.
      </p>
    </Screen>
  );
}

function Row({
  href,
  title,
  hint,
}: {
  href: string;
  title: string;
  hint?: string;
}) {
  return (
    <Link
      href={href}
      className="flex items-center justify-between border-b border-line/70 px-4 py-4 last:border-0"
    >
      <span className="font-medium">{title}</span>
      <span className="flex items-center gap-2 text-[13px] text-mute">
        {hint}
        <ChevronRight size={16} />
      </span>
    </Link>
  );
}
