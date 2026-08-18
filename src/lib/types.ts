export type Currency = "INR" | "USD" | "EUR" | "GBP";

export type BillingInterval = "weekly" | "monthly" | "quarterly" | "yearly";

export type SubscriptionStatus =
  | "active"
  | "trial"
  | "paused"
  | "cancelled"
  | "forgotten";

export type UsageHabit = "daily" | "weekly" | "monthly" | "rarely" | "never";

export type Category =
  | "streaming"
  | "music"
  | "productivity"
  | "ai"
  | "cloud"
  | "gaming"
  | "news"
  | "shopping"
  | "food"
  | "health"
  | "education"
  | "telecom"
  | "finance"
  | "family"
  | "other";

export type Lifestyle =
  | "student"
  | "professional"
  | "family"
  | "creator"
  | "mixed";

export type ReviewMoment =
  | "sunday-morning"
  | "payday-evening"
  | "month-end"
  | "as-needed";

export type ReminderStyle = "quiet" | "timely" | "proactive";

export type Goal =
  | "no-surprises"
  | "cut-unused"
  | "see-where-money-goes"
  | "family-clarity";

export type PaymentKind =
  | "upi"
  | "card"
  | "netbanking"
  | "wallet"
  | "apple-pay"
  | "google-pay";

export type ConnectionProvider =
  | "gpay"
  | "phonepe"
  | "apple"
  | "google-play"
  | "netflix"
  | "spotify"
  | "amazon"
  | "bank";

export type ConnectionStatus = "disconnected" | "connecting" | "connected";

export type ChargeStatus = "paid" | "upcoming" | "failed" | "refunded";

export interface Profile {
  name: string;
  currency: Currency;
  lifestyle: Lifestyle;
  payday: number;
  reviewMoment: ReviewMoment;
  reminderStyle: ReminderStyle;
  goals: Goal[];
  onboarded: boolean;
}

export interface PaymentMethod {
  id: string;
  kind: PaymentKind;
  label: string;
  last4?: string;
  upiId?: string;
  isDefault: boolean;
}

export interface Subscription {
  id: string;
  catalogId?: string;
  name: string;
  planName: string;
  category: Category;
  amount: number;
  currency: Currency;
  interval: BillingInterval;
  nextBillingDate: string;
  startDate: string;
  trialEndsAt?: string;
  status: SubscriptionStatus;
  paymentMethodId?: string;
  usage: UsageHabit;
  lastUsedAt?: string;
  notes: string;
  website?: string;
  cancelUrl?: string;
  color: string;
  initials: string;
  source: "manual" | "catalog" | "connected" | "onboarding";
  connectedProvider?: ConnectionProvider;
  reminderDaysBefore: number;
  essential: boolean;
  seats?: number;
}

export interface Charge {
  id: string;
  subscriptionId: string;
  amount: number;
  date: string;
  status: ChargeStatus;
  note?: string;
  usedFor?: string;
}

export interface Connection {
  id: ConnectionProvider;
  status: ConnectionStatus;
  lastSyncedAt?: string;
  importedCount: number;
}

export interface DraftSubscription {
  catalogId?: string;
  name: string;
  planName: string;
  category: Category;
  amount: string;
  interval: BillingInterval;
  nextBillingDate: string;
  usage: UsageHabit;
  paymentMethodId?: string;
  essential: boolean;
  notes: string;
  color: string;
  initials: string;
  website?: string;
  cancelUrl?: string;
}

export interface AppState {
  profile: Profile;
  subscriptions: Subscription[];
  paymentMethods: PaymentMethod[];
  charges: Charge[];
  connections: Connection[];
}

export const defaultProfile: Profile = {
  name: "",
  currency: "INR",
  lifestyle: "mixed",
  payday: 1,
  reviewMoment: "sunday-morning",
  reminderStyle: "timely",
  goals: ["no-surprises", "see-where-money-goes"],
  onboarded: false,
};
