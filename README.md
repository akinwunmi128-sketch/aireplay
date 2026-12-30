# AI Replay

AI Replay turns an AI assistant's self-reported 2026 conversation summary into a shareable recap. The app does **not** connect to AI accounts and does **not** store raw user reports.

## Stack

- Next.js 15 (App Router) + TypeScript
- Tailwind CSS v4 + Framer Motion
- Zod for report validation
- Supabase (Postgres + RPC) for anonymous analytics storage
- Upstash Redis for rate limiting and public-stats caching
- Vercel hosting (`vercel.json` pins region to `lhr1`)

## Local setup

```powershell
npm install
Copy-Item .env.example .env.local   # then fill in values
npm run dev
```

Open http://localhost:3000.

### Verification commands

```powershell
npm test
npm run lint
npm run typecheck
npm run build
```

## Backend connection (required for analytics/counter)

The UI and report parsing work without a backend. The analytics endpoint (`POST /api/analytics`) and public counter (`GET /api/public-stats`) require Supabase + Upstash.

### 1) Environment variables

Copy `.env.example` to `.env.local` (local) and add the same values in Vercel (Preview/Production). Never expose these in client code.

| Variable | Where it comes from | Notes |
|---|---|---|
| `SUPABASE_URL` | Supabase Project Settings > API | Server-side only in this app |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase Project Settings > API keys | **Secret. Server-side only. Never commit or use in frontend.** |
| `UPSTASH_REDIS_REST_URL` | Upstash Redis REST API | Server-side only |
| `UPSTASH_REDIS_REST_TOKEN` | Upstash Redis REST API | **Secret. Server-side only.** |

When env vars are missing, analytics returns `503` and the homepage counter shows `—` (the rest of the app still works).

### 2) Supabase (database)

1. Create a Supabase project (choose a region near Vercel `lhr1` / London when possible).
2. Open SQL Editor and run the full contents of [`supabase/schema.sql`](supabase/schema.sql).
3. Verify in Table Editor:
   - `analytics_events` table exists.
   - RLS is enabled on `analytics_events` (no public read/write policies are created by the schema).
   - `public_stats()` exists and is executable only by `service_role` (not `public`/`anon`/`authenticated`).

The schema is the source of truth. Do not create replacement tables manually.

### 3) Upstash Redis

1. Create an Upstash Redis database in a region suitable for the Vercel backend.
2. Copy the REST URL/token into the env vars.
3. Redis is used for:
   - sliding-window rate limiting (`200` requests/min per IP on analytics)
   - public stats cache (`stats`, 60s TTL)

### 4) Vercel

1. Import the GitHub repo into Vercel (framework: Next.js).
2. Add the 4 env vars to Preview and Production (use separate Supabase/Upstash resources for Preview vs Production when possible).
3. Keep the install/build commands compatible with the lockfile (`npm install`, `npm run build`).
4. Deploy as a Preview first; verify before promoting to Production.

`vercel.json` sets `"regions": ["lhr1"]`. Keep Supabase/Upstash in the same or nearest region to avoid extra latency.

## How the backend behaves

- **Analytics events**: `POST /api/analytics` accepts only allowlisted event names, validates UUIDs/fields with Zod, rejects non-same-origin requests, blocks obvious bot user agents, rate-limits per IP, and stores only event metadata (no report content).
- **Deduplication**: `event_id` is unique; `wrapped_generated` is also unique per `replay_id` (SHA-256 of the parsed report computed in the browser).
- **Public stats**: `GET /api/public-stats` reads aggregate counts via Supabase RPC (`public_stats`) and caches the result in Redis for 60 seconds.
- **Privacy**: raw reports are parsed in the browser (`lib/schema.ts`) and are not sent to backend endpoints.

## Analytics events

`landing_page_viewed`, `get_wrapped_clicked`, `platform_selected`, `prompt_copied`, `report_submitted`, `report_validated`, `report_validation_failed`, `wrapped_generated`, `wrapped_shared`, `recap_downloaded`.

The homepage “AI recaps created” counter is driven by successful `wrapped_generated` events.

## Load testing

```powershell
k6 run -e URL=https://YOUR-PREVIEW -e VUS=100 load/k6.js
k6 run -e URL=https://YOUR-PREVIEW -e VUS=250 load/k6.js
k6 run -e URL=https://YOUR-PREVIEW -e VUS=500 load/k6.js
k6 run -e URL=https://YOUR-PREVIEW -e VUS=500 -e BURST=1 load/k6.js
```

Notes:
- Use a Preview deployment with its own database (the script writes test analytics events).
- The script hits `/`, `/start`, `/api/public-stats` and posts `report_submitted`/`report_validated` events. It does **not** exercise the full client-side report parsing/generation flow.
- All k6 traffic comes from one IP, so expect `429`s (rate limit: 200/min/IP). To measure DB write capacity, temporarily raise the limit on Preview only and restore it after.

## Not yet built

PDF export, share links, score and career/business/creative slides, event batching, dedicated error monitoring (e.g. Sentry), integration and end-to-end tests.
