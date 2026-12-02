# SubTrack — Agent Context

Unified Subscription, Mobile Recharge & Bill Reminder SaaS.

## Stack
- **Web:** Next.js (App Router), TypeScript, Tailwind CSS
- **API & Worker:** Node.js + Fastify (TypeScript), BullMQ + Redis
- **DB:** PostgreSQL + Prisma ORM
- **Free-Tier Services:** Stripe (test mode), Resend (email), Gemini API (free tier), Upstash Redis, Neon/Supabase Postgres

## Conventions
- Keep `RecurringItem` unified (`SUBSCRIPTION` | `BILL` | `MOBILE_RECHARGE`).
- All Stripe webhooks must use `stripe_event_id` + `idempotency_key`.
- Log SMS alerts in DB/console in dev (no paid DLT/Twilio required).
