"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react";
import type {
  Charge,
  Connection,
  PaymentMethod,
  Profile,
  Subscription,
} from "@/lib/types";
import {
  addFromCatalogIds,
  connectProvider,
  emptyState,
  seedCharges,
} from "@/lib/store";
import {
  getServerStateSnapshot,
  getStateSnapshot,
  replaceState,
  subscribeState,
  updateState,
} from "@/lib/persist";
import { nextIntervalDate } from "@/lib/compute";
import { uid } from "@/lib/format";

interface StoreValue {
  ready: boolean;
  state: ReturnType<typeof getStateSnapshot>;
  setProfile: (patch: Partial<Profile>) => void;
  completeOnboarding: (profile: Profile, catalogIds: string[]) => void;
  upsertSubscription: (sub: Subscription, isNew?: boolean) => void;
  removeSubscription: (id: string) => void;
  patchSubscription: (id: string, patch: Partial<Subscription>) => void;
  addPaymentMethod: (pm: PaymentMethod) => void;
  confirmCharge: (chargeId: string, usedFor: string) => void;
  skipCharge: (chargeId: string) => void;
  connect: (id: Connection["id"]) => void;
  disconnect: (id: Connection["id"]) => void;
  resetAll: () => void;
}

const Ctx = createContext<StoreValue | null>(null);

function subscribeReady() {
  return () => {};
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const ready = useSyncExternalStore(subscribeReady, () => true, () => false);
  const state = useSyncExternalStore(
    subscribeState,
    getStateSnapshot,
    getServerStateSnapshot,
  );

  const setProfile = useCallback((patch: Partial<Profile>) => {
    updateState((s) => ({ ...s, profile: { ...s.profile, ...patch } }));
  }, []);

  const completeOnboarding = useCallback(
    (profile: Profile, catalogIds: string[]) => {
      updateState((s) =>
        addFromCatalogIds(
          { ...s, profile: { ...profile, onboarded: true } },
          catalogIds,
        ),
      );
    },
    [],
  );

  const upsertSubscription = useCallback((sub: Subscription, isNew?: boolean) => {
    updateState((s) => {
      const exists = s.subscriptions.some((x) => x.id === sub.id);
      const subscriptions = exists
        ? s.subscriptions.map((x) => (x.id === sub.id ? sub : x))
        : [...s.subscriptions, sub];
      const charges =
        isNew || !exists
          ? [
              ...s.charges.filter((c) => c.subscriptionId !== sub.id),
              ...seedCharges(sub),
            ]
          : s.charges;
      return { ...s, subscriptions, charges };
    });
  }, []);

  const removeSubscription = useCallback((id: string) => {
    updateState((s) => ({
      ...s,
      subscriptions: s.subscriptions.filter((x) => x.id !== id),
      charges: s.charges.filter((c) => c.subscriptionId !== id),
    }));
  }, []);

  const patchSubscription = useCallback(
    (id: string, patch: Partial<Subscription>) => {
      updateState((s) => ({
        ...s,
        subscriptions: s.subscriptions.map((x) =>
          x.id === id ? { ...x, ...patch } : x,
        ),
      }));
    },
    [],
  );

  const addPaymentMethod = useCallback((pm: PaymentMethod) => {
    updateState((s) => ({
      ...s,
      paymentMethods: pm.isDefault
        ? [...s.paymentMethods.map((x) => ({ ...x, isDefault: false })), pm]
        : [...s.paymentMethods, pm],
    }));
  }, []);

  const confirmCharge = useCallback((chargeId: string, usedFor: string) => {
    updateState((s) => {
      const charge = s.charges.find((c) => c.id === chargeId);
      if (!charge) return s;
      const sub = s.subscriptions.find((x) => x.id === charge.subscriptionId);
      const nextDate = sub
        ? nextIntervalDate(sub.nextBillingDate, sub.interval)
        : charge.date;
      const nextCharge: Charge = {
        id: uid("ch"),
        subscriptionId: charge.subscriptionId,
        amount: charge.amount,
        date: nextDate,
        status: "upcoming",
      };
      return {
        ...s,
        charges: [
          ...s.charges.map((c) =>
            c.id === chargeId
              ? { ...c, status: "paid" as const, usedFor, date: charge.date }
              : c,
          ),
          nextCharge,
        ],
        subscriptions: s.subscriptions.map((x) =>
          x.id === charge.subscriptionId
            ? { ...x, nextBillingDate: nextDate, lastUsedAt: charge.date }
            : x,
        ),
      };
    });
  }, []);

  const skipCharge = useCallback((chargeId: string) => {
    updateState((s) => ({
      ...s,
      charges: s.charges.map((c) =>
        c.id === chargeId ? { ...c, status: "failed" as const } : c,
      ),
    }));
  }, []);

  const connect = useCallback((id: Connection["id"]) => {
    updateState((s) => ({
      ...s,
      connections: s.connections.map((c) =>
        c.id === id ? { ...c, status: "connecting" as const } : c,
      ),
    }));
    window.setTimeout(() => {
      updateState((s) => connectProvider(s, id));
    }, 900);
  }, []);

  const disconnect = useCallback((id: Connection["id"]) => {
    updateState((s) => ({
      ...s,
      connections: s.connections.map((c) =>
        c.id === id ? { ...c, status: "disconnected", importedCount: 0 } : c,
      ),
    }));
  }, []);

  const resetAll = useCallback(() => {
    replaceState(emptyState());
  }, []);

  const value = useMemo(
    () => ({
      ready,
      state,
      setProfile,
      completeOnboarding,
      upsertSubscription,
      removeSubscription,
      patchSubscription,
      addPaymentMethod,
      confirmCharge,
      skipCharge,
      connect,
      disconnect,
      resetAll,
    }),
    [
      ready,
      state,
      setProfile,
      completeOnboarding,
      upsertSubscription,
      removeSubscription,
      patchSubscription,
      addPaymentMethod,
      confirmCharge,
      skipCharge,
      connect,
      disconnect,
      resetAll,
    ],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
