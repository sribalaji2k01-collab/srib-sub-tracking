"use client";

import { BottomNav, Guard } from "@/components/Shell";

export default function AppGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Guard needOnboarded>
      <div className="flex min-h-dvh flex-col bg-paper">
        <div className="flex-1">{children}</div>
        <BottomNav />
      </div>
    </Guard>
  );
}
