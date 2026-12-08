# Milestone 2: email-first workflow (plan)

Goal: morning, two-hourly and evening emails you can answer by replying, plus secure one-tap web links, all on free tiers. Checked December 2026.

## Why a backend is needed
The site is static (GitHub Pages) and the database is Firebase Firestore on the free Spark plan, so nothing runs when the app is closed. Scheduled emails and parsing replies need a small always-on service. **Cloudflare Workers (free plan)** does this:

| Need | Cloudflare free plan |
|---|---|
| Scheduler | Cron Triggers: 5 per account. One `*/15 * * * *` trigger is enough |
| Webhook / secure link pages | 100,000 requests/day |
| CPU | 10 ms per invocation (waiting on network doesn't count) |
| Database | The Worker talks to the existing Firestore over REST with a Firebase service account. Spark quota: 50k reads / 20k writes per day |

A day is about 9 outgoing emails plus replies, so every limit has plenty of headroom.

## Email provider: two options

**Option A: no domain, £0.** Resend's free plan allows 100 emails/day and 3,000/month, *counting inbound and outbound together* (~18/day here). Without your own domain Resend only sends to your own account address, which is fine for a single-user setup. Inbound replies arrive at the Worker as a webhook. To check at build time: receiving without a custom domain, and webhook signing on the free plan.

**Option B: a domain on Cloudflare (about €10/year, everything else free). Recommended for reliability.** Cloudflare Email Routing and Email Workers receive replies directly in the Worker (unlimited inbound on the free plan). Cloudflare's Email Service can send **free to verified destination addresses**, i.e. your own Gmail, so the whole loop stays on Cloudflare with one fewer account and no third party holding journal replies. Sending to *other* people would need the Workers Paid plan.

Either way, AMP for Email (Milestone 4) needs Google sender registration and a domain with SPF/DKIM/DMARC. Option B is a prerequisite for it.

## Design

### Scheduler (idempotent)
- Every 15 minutes the Worker reads each opted-in user's `pd/settings` and works out, in **their timezone** (`Intl.DateTimeFormat`, so DST is automatic), which slots are due: morning at wake time, check-ins every `interval` minutes, evening at bedtime (it includes the last check-in), and the weekly report on `weeklyDay`.
- Before sending, it creates `users/{uid}/emailDeliveries/{date}_{slot}` with a Firestore *create-only* precondition. If the document already exists, the slot was already sent, so retries, overlapping runs, restarts and timezone changes can't send duplicates.
- Pause modes and quiet hours are checked before anything is created. The delivery record stores provider message id, status and failure reason.
- The Worker can also settle yesterday's slip server-side at local midnight. Today, days without an app visit never settle, so this closes that gap.

### Submissions
- Every email carries a check-in id, both in the reply-to address (`checkin+{deliveryId}@…`) and in a hidden footer token.
- **Reply parsing:** strip quoted text and signatures, read `Key: value` lines (`Mood: 4`, `Emotions: calm, hopeful`, `Meditation: 10 minutes`, `Affirmations: done`), validate, and **merge** into the record without wiping earlier answers. Accept only the expected sender, verify the webhook signature, and dedupe on Message-ID. Invalid lines get one reply with a correction link.
- **Secure links:** `EmailSubmissionToken` documents store only a SHA-256 of a random token, plus scope (one check-in), expiry (e.g. 36 h) and a revoked flag. The link opens a small form served by the Worker. Opening it never marks anything complete; only submitting does. History, settings and analytics still need a normal sign-in.
- **Privacy mode** (already in Grow settings) sends reminders with a link only, and replies are not parsed.

### Bet integration (already modelled)
`checkins`, `morning` and `evening` join `BET_HABITS` with the defaults from the spec: 75% of scheduled check-ins, a 60-minute grace period, statuses upcoming/pending/completed on time/completed late/missed/excused. A failed delivery marks its slot `excused`, so it can never cost money.

### New data
`users/{uid}/emailDeliveries/{id}`, `users/{uid}/emailTokens/{hash}`, `users/{uid}/checkins/{id}` (mood, emotions, thought, reframe, original + reframed text, source, scheduled / submitted / edited times). Firestore rules: owner can read; only the Worker's service account writes deliveries and tokens.

## Setup you'll need to do (one-off)
1. Cloudflare account (free) → Workers. Option B: add a domain and switch on Email Routing.
2. Firebase console → Project settings → Service accounts → generate key. Store it as a Worker secret (`wrangler secret put FIREBASE_SA`), never in the repo.
3. Option A: Resend account and API key (`RESEND_API_KEY`) plus a webhook secret.
4. Install Node + `wrangler` locally to deploy (`npx wrangler deploy`).

Environment variables / secrets: `FIREBASE_PROJECT_ID`, `FIREBASE_SA`, `TOKEN_PEPPER`, `SITE_URL`, and for Option A `RESEND_API_KEY`, `RESEND_WEBHOOK_SECRET`.
