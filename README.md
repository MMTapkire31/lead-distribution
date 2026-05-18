# Prowider Mini Lead Distribution System

A full-stack lead distribution system built with Next.js, PostgreSQL, and Prisma.

## Live Demo
https://lead-distribution-6xix.vercel.app

## GitHub
https://github.com/MMTapkire31/lead-distribution

## Tech Stack
- Frontend + Backend: Next.js (App Router)
- Database: PostgreSQL (Neon)
- ORM: Prisma
- Real-time: Server-Sent Events (SSE)
- Deployment: Vercel

## Setup Instructions
1. Clone the repository
2. Run `npm install`
3. Create `.env` file with `DATABASE_URL=your_neon_connection_string`
4. Run `npx prisma migrate dev`
5. Run `npx prisma db seed`
6. Run `npm run dev`

## Allocation Algorithm
Each new lead is assigned to exactly 3 providers:
1. Mandatory providers are assigned first based on service type:
   - Service 1 → Provider 1 always receives
   - Service 2 → Provider 5 always receives
   - Service 3 → Provider 1 and Provider 4 always receive
2. Remaining slots are filled using round-robin from a predefined pool per service
3. Round-robin state is persisted in the `AllocationState` table so rotation survives server restarts
4. Providers with zero monthly quota are skipped

## Concurrency Handling
All allocation logic runs inside a Prisma `$transaction` with a 15 second timeout. This ensures that when multiple leads are created simultaneously, each transaction locks the relevant rows and completes fully before the next one reads provider quota or allocation state. This prevents double assignment and quota overflow.

## Webhook Idempotency
Every webhook call must include a unique `eventId`. Before processing, the system checks the `WebhookEvent` table for that `eventId`. If it already exists, the request is ignored and returns `alreadyProcessed: true`. If not, it processes the quota reset and saves the `eventId` to prevent future duplicates. This ensures calling the webhook multiple times has no additional effect.

## Pages
- `/request-service` — Customer form to submit service enquiry
- `/dashboard` — Provider dashboard with real-time updates
- `/test-tools` — Webhook simulation and stress testing panel
