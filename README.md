# RideShareU

RideShareU is a full-stack carpooling platform built as a final year university project. It features authentication, real-time join requests, cost-sharing payments, ratings, and more. This repository is a cleaned-up showcase for employers, with deployment-specific files removed.

---

## 🏆 My Personal Contributions

**Requirements & Implementation**
- Set up Supabase authentication and password recovery, resolving issues like Outlook Safe Links token expiry and session handling.
- Implemented join request service with backend logic and frontend UI, including restrictions for full or self-owned commutes.
- Integrated Stripe for cost-sharing payments, handling backend services, frontend components, and transaction tracking.
- Built rating and review system with backend services, modal UI, and profile integration.
- Added favourite commute functionality with backend endpoints, UI icons, and dashboard filters.
- Developed a reusable toast notification system for consistent real-time feedback.

**Design**
- Created and maintained the box and line diagram, updating it for new workflows.
- Designed initial and extended database schema to support payments, ratings, and favourites.
- Built UI components for join requests, toast notifications, ratings, favourites, and payments.

**Testing & Evaluation**
- Designed and implemented Playwright test suite for key frontend flows.
- Wrote backend unit tests for all personally developed features.
- Created structured manual testing template, coordinated testing, and resolved multiple bugs linked to requirement IDs.
- Organised and analysed Round 2 SUS usability testing using Microsoft Forms.
- Performed manual exploratory testing, logged and verified bug fixes.
- Ran Lighthouse audits and documented performance results.

**Project Management**
- Tracked and documented all tasks via Trello and GitLab merge requests.
- Created structured tickets, acceptance criteria, and evidence for contributions.

---

## Project Structure

- `apps/backend` – NestJS backend API
- `apps/frontend` – Next.js frontend

## Getting Started

1. Clone the repository:
   ```bash
   git clone <your-new-github-repo-url>
   cd RideShareU
   pnpm install
   ```
2. Copy `.env.example` to `.env` and fill in required values (see below).
3. Start both apps in development mode:
   ```bash
   pnpm run dev
   ```

## Environment Variables

Create a `.env` file in the root with:

```
STRIPE_API_KEY_GLOBAL=
STRIPE_API_KEY_PER_REQUEST=
STRIPE_WEBHOOK_SECRET=
SUPABASE_ANON_KEY=
SUPABASE_URL=
RESEND_API_KEY=
NEXT_PUBLIC_BACKEND_URL=http://localhost:8000
FRONTEND_URL=http://localhost:3000
SERVER_PORT=8000
NODE_ENV=production
```

## Testing

- **Frontend E2E:** `pnpm test:e2e` (requires backend running)
- **Backend Unit:** `pnpm test` (from `apps/backend`)

## Payments (Stripe Test Cards)

Use Stripe test cards for payment flows. See [Stripe docs](https://docs.stripe.com/testing?locale=en-GB).

## Notes

- This repo is for demonstration and code review only. Deployment scripts and university-specific configs have been removed.
- For any questions, please contact me via GitHub.
