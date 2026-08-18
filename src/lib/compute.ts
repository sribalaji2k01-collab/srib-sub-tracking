import type {
  AppState,
  BillingInterval,
  Category,
  Charge,
  Subscription,
} from "./types";
import { daysUntil, isoDate, monthlyEquivalent, parseISO } from "./format";

export function activeSubs(subs: Subscription[]) {
  return subs.filter((s) => s.status === "active" || s.status === "trial");
}

export function monthlyBurn(subs: Subscription[]) {
  return activeSubs(subs).reduce(
    (sum, s) => sum + monthlyEquivalent(s.amount, s.interval),
    0,
  );
}

export function yearlyBurn(subs: Subscription[]) {
  return monthlyBurn(subs) * 12;
}

export function byCategory(subs: Subscription[]) {
  const map = new Map<Category, number>();
  for (const s of activeSubs(subs)) {
    const cur = map.get(s.category) ?? 0;
    map.set(s.category, cur + monthlyEquivalent(s.amount, s.interval));
  }
  return [...map.entries()]
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);
}

export function upcoming(subs: Subscription[], withinDays = 14) {
  return activeSubs(subs)
    .map((s) => ({ sub: s, days: daysUntil(s.nextBillingDate) }))
    .filter((x) => x.days >= 0 && x.days <= withinDays)
    .sort((a, b) => a.days - b.days);
}

export function unused(subs: Subscription[]) {
  return activeSubs(subs).filter((s) => {
    if (s.essential) return false;
    if (s.usage === "never" || s.usage === "rarely") return true;
    if (!s.lastUsedAt) return s.usage === "monthly";
    return daysUntil(s.lastUsedAt) < -21 && s.usage !== "daily";
  });
}

export function wasteMonthly(subs: Subscription[]) {
  return unused(subs).reduce(
    (sum, s) => sum + monthlyEquivalent(s.amount, s.interval),
    0,
  );
}

export function usedWell(subs: Subscription[]) {
  return activeSubs(subs).filter(
    (s) => s.usage === "daily" || s.usage === "weekly" || s.essential,
  );
}

export function paydayPressure(subs: Subscription[], payday: number) {
  const windowStart = payday;
  const windowEnd = payday + 5;
  return activeSubs(subs).filter((s) => {
    const day = parseISO(s.nextBillingDate).getDate();
    if (windowEnd > 31) {
      return day >= windowStart || day <= windowEnd - 31;
    }
    return day >= windowStart && day <= windowEnd;
  });
}

export function nextIntervalDate(fromISO: string, interval: BillingInterval) {
  const d = parseISO(fromISO);
  if (interval === "weekly") d.setDate(d.getDate() + 7);
  if (interval === "monthly") d.setMonth(d.getMonth() + 1);
  if (interval === "quarterly") d.setMonth(d.getMonth() + 3);
  if (interval === "yearly") d.setFullYear(d.getFullYear() + 1);
  return isoDate(d);
}

export function chargesForSub(charges: Charge[], id: string) {
  return charges
    .filter((c) => c.subscriptionId === id)
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function paidThisMonth(charges: Charge[], from = new Date()) {
  const y = from.getFullYear();
  const m = String(from.getMonth() + 1).padStart(2, "0");
  const prefix = `${y}-${m}`;
  return charges
    .filter((c) => c.status === "paid" && c.date.startsWith(prefix))
    .reduce((s, c) => s + c.amount, 0);
}

export function insightLines(state: AppState): {
  title: string;
  body: string;
  tone: "good" | "warn" | "info";
}[] {
  const lines: {
    title: string;
    body: string;
    tone: "good" | "warn" | "info";
  }[] = [];
  const burn = monthlyBurn(state.subscriptions);
  const waste = wasteMonthly(state.subscriptions);
  const soon = upcoming(state.subscriptions, 7);
  const forgotten = unused(state.subscriptions);
  const afterPay = paydayPressure(
    state.subscriptions,
    state.profile.payday,
  );

  if (soon.length) {
    lines.push({
      tone: "warn",
      title: `${soon.length} renewal${soon.length === 1 ? "" : "s"} this week`,
      body: soon
        .slice(0, 3)
        .map((x) => x.sub.name)
        .join(", "),
    });
  }

  if (forgotten.length) {
    lines.push({
      tone: "warn",
      title: `${forgotten.length} sitting quiet`,
      body: `About ${Math.round(waste)} a month may not be earning its keep.`,
    });
  }

  if (afterPay.length >= 2) {
    lines.push({
      tone: "info",
      title: "Clustered after payday",
      body: `${afterPay.length} charges land within a few days of the ${state.profile.payday}${ordinal(state.profile.payday)}. That's a pattern — Lumen will warn you the evening before.`,
    });
  }

  const daily = usedWell(state.subscriptions);
  if (daily.length) {
    lines.push({
      tone: "good",
      title: `${daily.length} you actually use`,
      body: "These match how you spend your week. Keep them.",
    });
  }

  if (burn > 0) {
    lines.push({
      tone: "info",
      title: "Year view",
      body: `If nothing changes, this stack is ${Math.round(burn * 12)} over the next 12 months.`,
    });
  }

  return lines.slice(0, 5);
}

function ordinal(n: number) {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return s[(v - 20) % 10] || s[v] || s[0];
}

export function reviewCopy(moment: AppState["profile"]["reviewMoment"]) {
  switch (moment) {
    case "sunday-morning":
      return "Sunday morning is your money hour. Upcoming week first, unused next.";
    case "payday-evening":
      return "You review on payday evening — we'll line up what leaves before the next salary.";
    case "month-end":
      return "Month-end close: what you used, what you didn't, what to cancel.";
    default:
      return "Open Lumen when a charge feels off. The trail is already here.";
  }
}
