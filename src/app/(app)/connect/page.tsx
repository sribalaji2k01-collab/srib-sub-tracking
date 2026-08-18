"use client";

import { useRouter } from "next/navigation";
import { connectionsMeta } from "@/lib/catalog";
import { useApp } from "@/context/AppProvider";
import { Button, Screen } from "@/components/ui";

export default function ConnectPage() {
  const { state, connect, disconnect } = useApp();
  const router = useRouter();

  return (
    <Screen>
      <button type="button" className="text-[14px] text-mute" onClick={() => router.back()}>
        Back
      </button>
      <h1 className="mt-3 font-serif text-[32px] leading-tight">Connect</h1>
      <p className="mt-1 text-[15px] leading-6 text-mute">
        Later, Lumen will read the subscriptions you already pay — from UPI
        mandates, app stores, and the apps themselves. For now, connecting
        imports a realistic set so you can see the full flow.
      </p>

      <div className="mt-5 space-y-2">
        {connectionsMeta.map((meta) => {
          const row = state.connections.find((c) => c.id === meta.id);
          const status = row?.status ?? "disconnected";
          return (
            <div
              key={meta.id}
              className="flex items-center gap-3 rounded-3xl bg-white px-4 py-3 shadow-card"
            >
              <div
                className="h-10 w-10 shrink-0 rounded-2xl"
                style={{ background: meta.color }}
              />
              <div className="min-w-0 flex-1">
                <p className="font-medium">{meta.name}</p>
                <p className="text-[12px] text-mute">
                  {status === "connected"
                    ? `Imported ${row?.importedCount ?? 0}`
                    : status === "connecting"
                      ? "Reading…"
                      : meta.detail}
                </p>
              </div>
              {status === "connected" ? (
                <Button variant="outline" className="px-3 py-2 text-[13px]" onClick={() => disconnect(meta.id)}>
                  Disconnect
                </Button>
              ) : (
                <Button
                  className="px-3 py-2 text-[13px]"
                  disabled={status === "connecting"}
                  onClick={() => connect(meta.id)}
                >
                  {status === "connecting" ? "…" : "Connect"}
                </Button>
              )}
            </div>
          );
        })}
      </div>
    </Screen>
  );
}
