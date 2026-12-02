# SubTrack — 100% Free-Tier Production Deployment

Recommended free-tier stack tuned for **lowest latency in India + global reach**:

1. **PostgreSQL (Free):** [Neon](https://neon.tech) — choose **AWS Singapore (`ap-southeast-1`)** or Mumbai. Copy the `DATABASE_URL`.
2. **Redis (Free):** [Upstash](https://upstash.com) — choose **Mumbai (`ap-south-1`)** or Singapore. Copy the `REDIS_URL` (`rediss://...`).
3. **Backend API (Free):** [Render](https://render.com) — **New + → Blueprint** → connect `codedbyroy/subtrack` (uses `render.yaml`, **Singapore** region).
   - Set `DATABASE_URL`, `REDIS_URL`, and `FRONTEND_URL` (your Vercel URL).
   - Optional free-tier keys: `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `RESEND_API_KEY`, `GEMINI_API_KEY`.
   - Run `npx prisma migrate deploy` once from Render Shell (or locally against Neon `DATABASE_URL`).
4. **Frontend Web (Free):** [Vercel](https://vercel.com) — **Add New Project** → import `codedbyroy/subtrack`:
   - Set **Root Directory** to `apps/web`.
   - Set `NEXT_PUBLIC_API_URL` to your Render API URL (e.g. `https://subtrack-api.onrender.com`).
   - Deploy! Vercel serves Next.js from its global Edge CDN.
