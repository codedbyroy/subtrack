<div align="center">

<!-- Animated Typing Header -->
<img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=700&size=28&duration=3000&pause=1000&color=F59E0B&center=true&vCenter=true&width=680&lines=SubTrack+%E2%80%94+Recurring+Money%2C+In+Focus.;Track+Subscriptions+%E2%80%A2+Mobile+Recharges+%E2%80%A2+Bills;Built+with+Next.js%2C+Fastify%2C+Postgres+%26+Redis" alt="SubTrack Animated Header" />

<br />

[![Live Demo](https://img.shields.io/badge/Live_App-subtrack--ochre.vercel.app-F59E0B?style=for-the-badge&logo=vercel&logoColor=1c1003)](https://subtrack-ochre.vercel.app)
[![API Health](https://img.shields.io/badge/API-Render_Singapore-46E3B7?style=for-the-badge&logo=render&logoColor=000)](https://subtrack-api-r3w8.onrender.com/health)
[![TypeScript](https://img.shields.io/badge/TypeScript-Full_Stack-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![PostgreSQL](https://img.shields.io/badge/Neon-PostgreSQL-00E599?style=for-the-badge&logo=postgresql&logoColor=000)](https://neon.tech)
[![Redis](https://img.shields.io/badge/Upstash-Redis_%2B_BullMQ-DC382D?style=for-the-badge&logo=redis&logoColor=white)](https://upstash.com)

<p>
  <strong>A unified subscription, mobile recharge &amp; utility bill tracker</strong> built from scratch to solve a real everyday problem—never getting surprised by forgotten OTT renewals, 28-day Jio/Airtel recharges, or split-plan dues.
</p>

</div>

---

## Why I Built This (Fresher Developer Story)

As a fresher developer targeting product-engineering roles, I didn't want to build another static CRUD todo app. I wanted to build and deploy a **real, production-style SaaS** that handles the kind of backend and frontend challenges product teams actually care about:

- **Real-world Indian use case:** Most friends don't have 10 paid SaaS tools, *everyone* has **28-day mobile recharges (Jio/Airtel)**, **shared Netflix/Spotify plans**, **Wi-Fi**, and **electricity bills**. Modeling all of them under one unified `RecurringItem` schema made the app genuinely useful.
- **Production engineering fundamentals:** JWT refresh-token rotation with reuse detection, idempotent Stripe webhooks (safe against duplicate events or mid-request crashes), Redis-backed background job queues, and 100% free-tier cloud deployment across 4 regions/providers.
- **Zero-friction demo:** Anyone (including recruiters) can click **"Try Live Demo"** on [subtrack-ochre.vercel.app](https://subtrack-ochre.vercel.app) without creating an account.

---

## Key Features

| Area | What It Does |
| :--- | :--- |
| **Unified Tracker** | Manage **Subscriptions** (Netflix, Swiggy One, Spotify), **Mobile Recharges** (28-day custom cycles), and **Utility Bills** (Wi-Fi, Electricity) in one dashboard. |
| **Split-Cost Calculator** | Share a ₹649 Netflix plan 4 ways? SubTrack tracks **your actual share** (`₹162.25/mo`) and calculates total **Split Savings**. |
| **"You Wasted ₹X" Insights** | Flags items you haven't marked as used in 30+ days and summarizes wasted monthly spend in plain English. |
| **Smart Quick-Add & Presets** | Type `"Jio 299 every 28 days"` or `"Netflix 649 split 4"` with live parsed preview pills, or add popular Indian services in **1 click**. |
| **Auto-Categorization** | Uses **Gemini API** structured JSON output (with a deterministic local keyword fallback when no API key is set). |
| **7d / 3d / Due-Today Alerts** | BullMQ reminder scanner deduplicated via `ReminderLog`, supporting **Resend**, **Brevo**, **Gmail SMTP**, and user-configurable timing/channel toggles. |
| **UPI QR & Deep-Links** | Generates scannable **UPI QR codes** (`qrcode.react`) and `upi://pay?...` deep-links for bills and mobile recharges. |
| **Idempotent Stripe Billing** | Test-mode Pro Checkout with `idempotencyKey` and transactional `WebhookEvent` deduplication/retry handling. |
| **Interactive Fintech UI** | Rolling currency numbers (`@number-flow/react`), `⌘K` Command Palette (`cmdk`), Recharts category breakdown, 3D hover-glow cards, and mobile-first drawers (`vaul`). |

---

## System Architecture

```mermaid
flowchart LR
    U["User Browser (Desktop & Phone)"] -->|Next.js App Router| V["Vercel (Global Edge)"]
    V -->|HTTPS + Bearer JWT + Cookies| R["Render (Fastify API - Singapore)"]
    R -->|Prisma ORM| N["Neon PostgreSQL (Singapore)"]
    R -->|Refresh Rotation & BullMQ| UP["Upstash Redis (Mumbai)"]
    R -->|Checkout & Webhooks| S["Stripe (Test Mode)"]
    R -->|Alerts| E["Email (Brevo / Resend / SMTP)"]
```

### How Security & Reliability Work Under the Hood
1. **JWT + Refresh-Token Rotation ([refreshStore.ts](apps/api/src/auth/refreshStore.ts)):**
   - Short-lived `15m` access tokens + `7d` HTTP-only refresh cookies.
   - Each refresh token belongs to a `familyId`. If an old/stolen token is ever reused, the entire token family is revoked in Postgres and flagged in Redis.
2. **Idempotent Stripe Webhooks ([billing.ts](apps/api/src/routes/billing.ts)):**
   - Every incoming Stripe event is recorded by unique `stripeEventId` in `WebhookEvent`. Duplicate deliveries return `200 { duplicate: true }` immediately; failed events can be safely retried.
3. **Deduplicated Reminder Cron ([reminderWorker.ts](apps/api/src/jobs/reminderWorker.ts)):**
   - Scans items due in `7`, `3`, or `0` (today) days and writes a unique `(recurringItemId, dueAt, windowDays)` lock in `ReminderLog` so users are never emailed twice for the same due date.

---

## Tech Stack

- **Frontend:** Next.js 15 (App Router), TypeScript, Tailwind CSS, `motion`, `recharts`, `@number-flow/react`, `cmdk`, `vaul`, `sonner`, `qrcode.react`, `lucide-react`
- **Backend & Worker:** Node.js, Fastify, TypeScript, BullMQ, `ioredis`, `nodemailer`, Stripe SDK
- **Database:** PostgreSQL + Prisma ORM
- **Infra & Hosting (100% Free Tier):** Vercel (Web), Render (API), Neon (Postgres), Upstash (Redis), Docker

---

## Run Locally

### 1. Start Postgres & Redis
```zsh
git clone https://github.com/codedbyroy/subtrack.git
cd subtrack
cp .env.example .env
docker compose up -d
```

### 2. Install Dependencies & Sync Database
```zsh
npm install
cd apps/api
npx prisma generate
npx prisma db push
```

### 3. Run API & Web
```zsh
# Terminal 1 — API (http://localhost:4000)
cd apps/api && npm run dev

# Terminal 2 — Web (http://localhost:3000)
cd apps/web && npm run dev
```

### 4. Run Tests & Typechecks
```zsh
# API unit tests (auth rotation, split-cost insights, reminder windows, Stripe idempotency)
cd apps/api && npx tsc --noEmit && node --import tsx --test test/*.test.ts

# Web typecheck & production build
cd apps/web && npx tsc --noEmit && npm run build
```

---

## Project Structure

```text
subtrack/
├── apps/
│   ├── api/                 # Fastify API, Prisma schema, BullMQ workers & unit tests
│   └── web/                 # Next.js App Router frontend, Recharts, drawers & animations
├── docker-compose.yml       # Local Postgres 16 + Redis 7
├── render.yaml              # Render Blueprint (Singapore free tier)
└── DEPLOY.md                # Free-tier deployment guide (Neon + Upstash + Render + Vercel)
```

---

<div align="center">
  Built by <a href="https://github.com/codedbyroy"><strong>Ankush Roy</strong></a> · Live at <a href="https://subtrack-ochre.vercel.app"><strong>subtrack-ochre.vercel.app</strong></a>
</div>
