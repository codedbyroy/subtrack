# SubTrack — Architecture & Roadmap

## 1. High-Throughput Stack (100% Free-Tier Friendly)
- **Frontend:** Next.js (App Router) + TypeScript + Tailwind CSS (Vercel free tier)
- **Backend API + Worker:** Node.js + **Fastify** (faster & lower overhead than Express) + **BullMQ** (Redis-backed job queues for retries & scale)
- **Database:** PostgreSQL + **Prisma ORM** (Neon or Supabase free tier, or local Docker)
- **Cache & Queues:** **Redis** (Upstash free tier or local Docker)
- **Payments:** **Stripe** (Test Mode — free)
- **Email:** **Resend** (3,000 emails/month free)
- **SMS (Dev/Demo):** Mocked/logged SMS provider interface (ready to swap for Twilio/MSG91 later without DLT fees)
- **AI:** **Gemini API** (free tier for structured JSON categorization + monthly "you wasted ₹X" insights)

## 2. Dual-Forge Execution Model (Codex-Heavy)
- **Antigravity (Team Leader):** Writes concise specs/contracts, dispatches work to Codex via `dual-forge`, runs typecheck/tests, merges `.worktrees/codex-*` branches, and deploys.
- **Codex / GPT (Builders):** Executes all heavy implementation (scaffolding, Prisma schema, Fastify routes, BullMQ workers, Next.js UI, tests) in isolated Git worktrees.

## 3. Milestones
- [x] **Phase 1: Foundation** *(Codex)* — Monorepo (`apps/web`, `apps/api`), `docker-compose.yml` (Postgres + Redis), Prisma schema (`User`, `RefreshToken`, `RecurringItem`, `PaymentLog`, `WebhookEvent`, `ReminderLog`).
- [x] **Phase 2: Auth** *(Codex)* — JWT access tokens + HTTP-only refresh-token rotation with reuse detection in Redis.
- [x] **Phase 3: Core CRUD & AI** *(Codex)* — Unified `RecurringItem` (Subscriptions, Bills, Mobile Recharges), 1-click "Mark as Paid", split-cost calculator, Gemini structured categorization.
- [x] **Phase 4: Background Jobs** *(Codex)* — BullMQ daily cron scanning 7d/3d/1d renewals + retry queue + Resend email alerts + UPI deep-link generation.
- [ ] **Phase 5: Stripe & Idempotency** *(Codex)* — Pro tier checkout + idempotent webhook handler (`WebhookEvent` table).
- [ ] **Phase 6: Polish & Deploy** *(Codex + Antigravity)* — "Try Live Demo" seeded guest mode, Lighthouse 96+ audit, GitHub Actions CI/CD, Render/Railway + Vercel deploy.
