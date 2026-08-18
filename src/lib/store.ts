import { catalog } from "./catalog";
import { isoDate, uid } from "./format";
import type {
  AppState,
  Charge,
  Connection,
  DraftSubscription,
  PaymentMethod,
  Profile,
  Subscription,
} from "./types";
import { defaultProfile } from "./types";

export const STORAGE_KEY = "lumen.subscriptions.v1";

const defaultConnections: Connection[] = [
  { id: "gpay", status: "disconnected", importedCount: 0 },
  { id: "phonepe", status: "disconnected", importedCount: 0 },
  { id: "bank", status: "disconnected", importedCount: 0 },
  { id: "apple", status: "disconnected", importedCount: 0 },
  { id: "google-play", status: "disconnected", importedCount: 0 },
  { id: "netflix", status: "disconnected", importedCount: 0 },
  { id: "spotify", status: "disconnected", importedCount: 0 },
  { id: "amazon", status: "disconnected", importedCount: 0 },
];

export const defaultPaymentMethods: PaymentMethod[] = [
  {
    id: "pm_upi",
    kind: "upi",
    label: "UPI",
    upiId: "you@okaxis",
    isDefault: true,
  },
  {
    id: "pm_card",
    kind: "card",
    label: "HDFC Visa",
    last4: "4242",
    isDefault: false,
  },
];

export function emptyState(): AppState {
  return {
    profile: { ...defaultProfile },
    subscriptions: [],
    paymentMethods: defaultPaymentMethods,
    charges: [],
    connections: defaultConnections,
  };
}

export function loadState(): AppState {
  if (typeof window === "undefined") return emptyState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyState();
    const parsed = JSON.parse(raw) as AppState;
    return {
      ...emptyState(),
      ...parsed,
      profile: { ...defaultProfile, ...parsed.profile },
      connections: defaultConnections.map((c) => {
        const found = parsed.connections?.find((x) => x.id === c.id);
        return found ? { ...c, ...found } : c;
      }),
    };
  } catch {
    return emptyState();
  }
}

export function saveState(state: AppState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function emptyDraft(): DraftSubscription {
  const next = new Date();
  next.setDate(next.getDate() + 14);
  return {
    name: "",
    planName: "Personal",
    category: "other",
    amount: "",
    interval: "monthly",
    nextBillingDate: isoDate(next),
    usage: "weekly",
    essential: false,
    notes: "",
    color: "#1F4E46",
    initials: "•",
  };
}

export function draftFromCatalog(id: string): DraftSubscription {
  const item = catalog.find((c) => c.id === id);
  const base = emptyDraft();
  if (!item) return base;
  return {
    ...base,
    catalogId: item.id,
    name: item.name,
    planName: item.planName,
    category: item.category,
    amount: String(item.amount),
    interval: item.interval,
    color: item.color,
    initials: item.initials,
    website: item.website,
    cancelUrl: item.cancelUrl,
  };
}

export function subscriptionFromDraft(
  draft: DraftSubscription,
  profile: Profile,
): Subscription {
  const amount = Number(draft.amount) || 0;
  return {
    id: uid("sub"),
    catalogId: draft.catalogId,
    name: draft.name.trim() || "Untitled",
    planName: draft.planName.trim() || "Plan",
    category: draft.category,
    amount,
    currency: profile.currency,
    interval: draft.interval,
    nextBillingDate: draft.nextBillingDate,
    startDate: isoDate(new Date()),
    status: "active",
    paymentMethodId: draft.paymentMethodId,
    usage: draft.usage,
    lastUsedAt:
      draft.usage === "never" ? undefined : isoDate(new Date()),
    notes: draft.notes,
    website: draft.website,
    cancelUrl: draft.cancelUrl,
    color: draft.color,
    initials: draft.initials,
    source: draft.catalogId ? "catalog" : "manual",
    reminderDaysBefore: profile.reminderStyle === "quiet" ? 1 : 3,
    essential: draft.essential,
  };
}

export function seedCharges(sub: Subscription): Charge[] {
  const items: Charge[] = [
    {
      id: uid("ch"),
      subscriptionId: sub.id,
      amount: sub.amount,
      date: sub.nextBillingDate,
      status: "upcoming",
    },
  ];
  let past = sub.nextBillingDate;
  for (let i = 0; i < 3; i++) {
    const d = new Date(past);
    if (sub.interval === "weekly") d.setDate(d.getDate() - 7);
    else if (sub.interval === "monthly") d.setMonth(d.getMonth() - 1);
    else if (sub.interval === "quarterly") d.setMonth(d.getMonth() - 3);
    else d.setFullYear(d.getFullYear() - 1);
    past = isoDate(d);
    items.push({
      id: uid("ch"),
      subscriptionId: sub.id,
      amount: sub.amount,
      date: past,
      status: "paid",
      usedFor:
        sub.usage === "never" || sub.usage === "rarely"
          ? "Mostly unused"
          : "Regular use",
    });
  }
  return items;
}

export function addFromCatalogIds(
  state: AppState,
  ids: string[],
  usageGuess: Record<string, Subscription["usage"]> = {},
): AppState {
  const payday = state.profile.payday;
  let next = { ...state };
  for (const id of ids) {
    if (next.subscriptions.some((s) => s.catalogId === id)) continue;
    const draft = draftFromCatalog(id);
    const billing = new Date();
    billing.setDate(Math.min(payday + 2 + next.subscriptions.length, 28));
    if (billing < new Date()) billing.setMonth(billing.getMonth() + 1);
    draft.nextBillingDate = isoDate(billing);
    draft.usage = usageGuess[id] ?? "weekly";
    draft.paymentMethodId = next.paymentMethods.find((p) => p.isDefault)?.id;
    const sub = {
      ...subscriptionFromDraft(draft, next.profile),
      source: "onboarding" as const,
    };
    next = {
      ...next,
      subscriptions: [...next.subscriptions, sub],
      charges: [...next.charges, ...seedCharges(sub)],
    };
  }
  return next;
}

const providerCatalog: Record<string, string[]> = {
  gpay: ["jio", "swiggy", "gdrive"],
  phonepe: ["airtel", "zomato"],
  bank: ["prime", "icici"],
  apple: ["icloud", "appleone"],
  "google-play": ["yt", "xbox"],
  netflix: ["netflix"],
  spotify: ["spotify"],
  amazon: ["prime"],
};

export function connectProvider(state: AppState, id: Connection["id"]): AppState {
  const ids = providerCatalog[id] ?? [];
  const imported = addFromCatalogIds(state, ids);
  return {
    ...imported,
    subscriptions: imported.subscriptions.map((s) =>
      ids.includes(s.catalogId ?? "") && !state.subscriptions.some((x) => x.id === s.id)
        ? { ...s, source: "connected", connectedProvider: id }
        : s,
    ),
    connections: imported.connections.map((c) =>
      c.id === id
        ? {
            ...c,
            status: "connected",
            lastSyncedAt: new Date().toISOString(),
            importedCount: ids.length,
          }
        : c,
    ),
  };
}
