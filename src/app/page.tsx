"use client";

import Link from "next/link";
import { Guard } from "@/components/Shell";
import { Button } from "@/components/ui";

export default function WelcomePage() {
  return (
    <Guard>
      <div className="flex min-h-dvh flex-col bg-paper px-6 pb-10 pt-16">
        <p className="text-[13px] font-medium tracking-[0.18em] text-mute uppercase">
          Lumen
        </p>
        <h1 className="mt-6 font-serif text-[40px] leading-[1.1] tracking-tight text-ink">
          Your subscriptions, in rhythm with your life.
        </h1>
        <p className="mt-4 max-w-[34ch] text-[16px] leading-7 text-mute">
          Lumen learns when you get paid, when you actually use things, and when
          money quietly leaves. Adding what you already pay for takes a minute.
        </p>
        <ul className="mt-10 space-y-4 text-[15px] text-ink">
          <li className="flex gap-3">
            <span className="mt-1 h-2 w-2 rounded-full bg-sage" />
            Pick the apps you already have — prices are filled in.
          </li>
          <li className="flex gap-3">
            <span className="mt-1 h-2 w-2 rounded-full bg-sage" />
            See what you use versus what you only pay for.
          </li>
          <li className="flex gap-3">
            <span className="mt-1 h-2 w-2 rounded-full bg-sage" />
            Later, connect GPay, banks, and the apps themselves.
          </li>
        </ul>
        <div className="mt-auto flex flex-col gap-3 pt-12">
          <Link href="/onboarding">
            <Button className="w-full">Get started</Button>
          </Link>
          <p className="text-center text-[12px] text-mute">
            Stays on this device for now. Connections come next.
          </p>
        </div>
      </div>
    </Guard>
  );
}
