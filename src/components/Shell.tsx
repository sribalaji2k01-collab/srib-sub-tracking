"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CalendarDays,
  Home,
  Plus,
  Sparkles,
  UserRound,
} from "lucide-react";
import { cn } from "./ui";
import { useApp } from "@/context/AppProvider";
import { useEffect } from "react";

const tabs = [
  { href: "/home", label: "Home", icon: Home },
  { href: "/calendar", label: "Calendar", icon: CalendarDays },
  { href: "/add", label: "Add", icon: Plus, fab: true },
  { href: "/insights", label: "Insights", icon: Sparkles },
  { href: "/you", label: "You", icon: UserRound },
];

export function AppFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-canvas">
      <div className="mx-auto flex min-h-dvh w-full max-w-[430px] flex-col bg-paper shadow-[0_0_80px_rgba(28,25,23,0.08)]">
        {children}
      </div>
    </div>
  );
}

export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav className="sticky bottom-0 z-20 border-t border-line/70 bg-paper/95 px-2 pb-[max(10px,env(safe-area-inset-bottom))] pt-2 backdrop-blur">
      <ul className="flex items-end justify-between">
        {tabs.map((tab) => {
          const active = pathname === tab.href || pathname.startsWith(tab.href + "/");
          const Icon = tab.icon;
          if (tab.fab) {
            return (
              <li key={tab.href} className="-mt-7">
                <Link
                  href={tab.href}
                  className="flex h-14 w-14 items-center justify-center rounded-full bg-ink text-paper shadow-lg"
                  aria-label="Add subscription"
                >
                  <Icon size={22} strokeWidth={2.2} />
                </Link>
              </li>
            );
          }
          return (
            <li key={tab.href} className="flex-1">
              <Link
                href={tab.href}
                className={cn(
                  "flex flex-col items-center gap-1 py-1 text-[11px] font-medium",
                  active ? "text-ink" : "text-mute",
                )}
              >
                <Icon size={20} strokeWidth={active ? 2.2 : 1.8} />
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function Guard({
  children,
  needOnboarded,
}: {
  children: React.ReactNode;
  needOnboarded?: boolean;
}) {
  const { ready, state } = useApp();
  const router = useRouter();
  const onboarded = state.profile.onboarded;

  useEffect(() => {
    if (!ready) return;
    if (needOnboarded && !onboarded) router.replace("/");
    if (!needOnboarded && onboarded) router.replace("/home");
  }, [ready, onboarded, needOnboarded, router]);

  if (!ready) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-3 bg-paper">
        <div className="h-10 w-10 rounded-2xl bg-ink" />
        <p className="font-serif text-2xl text-ink">Lumen</p>
      </div>
    );
  }

  if (needOnboarded && !onboarded) return null;
  if (!needOnboarded && onboarded) return null;
  return <>{children}</>;
}
