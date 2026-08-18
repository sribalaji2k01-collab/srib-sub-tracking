# Lumen

Subscription tracking for how people actually live — payday, unused apps, and a one-minute add flow.

## Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## What is in this build

- Welcome and onboarding that capture name, currency, goals, lifestyle, payday, and review rhythm
- Bulk-pick of services you already pay for (India-first catalog + global tools)
- Home, calendar, insights, add, detail, edit
- Renewal checkout that logs what the money was for
- Connect screen for GPay, PhonePe, banks, Apple, Play, Netflix, Spotify, Amazon (simulated import today; live data next)

Data stays in the browser (`localStorage`) until app connections are wired.
