import type {
  BillingInterval,
  Category,
  Currency,
  UsageHabit,
} from "./types";

export const currencyMeta: Record<
  Currency,
  { symbol: string; label: string; locale: string }
> = {
  INR: { symbol: "₹", label: "Indian Rupee", locale: "en-IN" },
  USD: { symbol: "$", label: "US Dollar", locale: "en-US" },
  EUR: { symbol: "€", label: "Euro", locale: "de-DE" },
  GBP: { symbol: "£", label: "British Pound", locale: "en-GB" },
};

export function money(amount: number, currency: Currency, compact = false) {
  const { locale } = currencyMeta[currency];
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
    notation: compact && amount >= 100000 ? "compact" : "standard",
  }).format(amount);
}

export function isoDate(d: Date) {
  return d.toISOString().slice(0, 10);
}

export function parseISO(value: string) {
  const [y, m, day] = value.split("-").map(Number);
  return new Date(y, (m ?? 1) - 1, day ?? 1);
}

export function addInterval(date: Date, interval: BillingInterval, count = 1) {
  const next = new Date(date);
  if (interval === "weekly") next.setDate(next.getDate() + 7 * count);
  if (interval === "monthly") next.setMonth(next.getMonth() + count);
  if (interval === "quarterly") next.setMonth(next.getMonth() + 3 * count);
  if (interval === "yearly") next.setFullYear(next.getFullYear() + count);
  return next;
}

export function formatDay(iso: string) {
  return parseISO(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });
}

export function formatFull(iso: string) {
  return parseISO(iso).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function daysUntil(iso: string, from = new Date()) {
  const a = parseISO(iso);
  const b = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  return Math.round((a.getTime() - b.getTime()) / 86400000);
}

export function relativeDay(iso: string) {
  const d = daysUntil(iso);
  if (d === 0) return "Today";
  if (d === 1) return "Tomorrow";
  if (d === -1) return "Yesterday";
  if (d > 1 && d < 8) return `In ${d} days`;
  if (d < 0 && d > -8) return `${Math.abs(d)} days ago`;
  return formatDay(iso);
}

export const intervalLabel: Record<BillingInterval, string> = {
  weekly: "Weekly",
  monthly: "Monthly",
  quarterly: "Every 3 months",
  yearly: "Yearly",
};

export const intervalShort: Record<BillingInterval, string> = {
  weekly: "/wk",
  monthly: "/mo",
  quarterly: "/qtr",
  yearly: "/yr",
};

export const categoryLabel: Record<Category, string> = {
  streaming: "Streaming",
  music: "Music",
  productivity: "Work",
  ai: "AI",
  cloud: "Cloud",
  gaming: "Gaming",
  news: "News",
  shopping: "Shopping",
  food: "Food",
  health: "Health",
  education: "Learning",
  telecom: "Mobile",
  finance: "Finance",
  family: "Family",
  other: "Other",
};

export const usageLabel: Record<UsageHabit, string> = {
  daily: "Every day",
  weekly: "Most weeks",
  monthly: "A few times a month",
  rarely: "Barely",
  never: "Not lately",
};

export function monthlyEquivalent(amount: number, interval: BillingInterval) {
  if (interval === "weekly") return (amount * 52) / 12;
  if (interval === "monthly") return amount;
  if (interval === "quarterly") return amount / 3;
  return amount / 12;
}

export function uid(prefix = "id") {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}${Date.now().toString(36).slice(-4)}`;
}

export function initialsFrom(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "•";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export function greeting(name: string, now = new Date()) {
  const h = now.getHours();
  const first = name.trim().split(" ")[0] || "there";
  if (h < 12) return `Good morning, ${first}`;
  if (h < 17) return `Good afternoon, ${first}`;
  return `Good evening, ${first}`;
}

export function nextPayday(payday: number, from = new Date()) {
  const y = from.getFullYear();
  const m = from.getMonth();
  const thisMonth = new Date(y, m, Math.min(payday, daysInMonth(y, m)));
  if (thisMonth >= startOfDay(from)) return thisMonth;
  const nm = m + 1;
  return new Date(y, nm, Math.min(payday, daysInMonth(y, nm)));
}

function daysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

function startOfDay(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}
