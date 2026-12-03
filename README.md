# BD BOOST — SMM / Marketing Panel starter

A bilingual (English/Bangla), dark-first React + Vite dashboard starter for legitimate advertising, content promotion and campaign-management services.

## Included
- Responsive dark dashboard UI
- English/Bangla language toggle
- Login and registration using Supabase Auth
- Customer overview, services, order creation, order history
- Manual deposit request flow (bKash / Nagad / Rocket reference capture)
- Support ticket form
- Admin preview UI for service creation and order status changes
- Supabase SQL schema with profiles, services, orders, deposits, support and wallet ledger
- Atomic `create_order` database function
- Secure provider-dispatch Edge Function placeholder

## 1. Run locally
Install Node.js 20+ then:

```bash
npm install
cp .env.example .env
npm run dev
```

Without Supabase credentials the app displays a preview/login screen. Live authentication and database operations require a Supabase project.

## 2. Configure Supabase
1. Create a Supabase project.
2. Open SQL Editor and run `supabase/schema.sql`.
3. Copy Project URL and anon/public key into `.env`.
4. Restart `npm run dev`.
5. Create your first account.
6. In SQL Editor, assign your admin role:

```sql
update public.profiles set role='admin' where email='YOUR_ADMIN_EMAIL';
```

7. Tighten profile update security before launch (see Security section).

## 3. Deploy free starter
- Push this project to a private GitHub repository.
- Create a Cloudflare Pages project connected to that repository.
- Build command: `npm run build`
- Output directory: `dist`
- Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as build environment variables.
- Add your deployed domain to Supabase Auth URL Configuration (Site URL and Redirect URLs).

Free-tier limits and terms can change. A custom domain is optional and normally costs money.

## 4. Important production work still required
This is a starter project, not a fully audited payment or API marketplace. Before accepting customers or money:
- Replace the admin preview toggle with real server-verified role checks. The current toggle is for UI preview only and is NOT authorization.
- Add a database trigger that prevents customers changing their own `role` or `balance`; ideally split privileged wallet fields into a protected table.
- Implement admin-only Edge Functions for deposit approval, wallet credit/refund, service management and provider dispatch.
- Do not update wallet balances from the browser.
- Configure actual payment instructions only after verifying business ownership and payment account details. This starter does not process payments.
- Configure provider credentials only as server-side secrets. Never expose service-role keys or provider API keys in the frontend.
- Add rate limiting, CAPTCHA, audit logs, email verification, password reset, backups and monitoring.
- Add pagination, search, proper error states and automated tests.
- Verify applicable laws, payment-provider terms and each social platform's policies. Do not sell fake engagement, bot followers, artificial views, or other inauthentic engagement.

## 5. Service model
The sample catalog contains campaign / promotion placeholders, not fake follower or view packages. Add only services that are genuinely delivered through compliant advertising, creator partnerships, content strategy or other authorized means.

## Architecture
- Frontend: React, Vite, Tailwind
- Auth + database: Supabase
- Hosting: Cloudflare Pages
- Server operations: Supabase Edge Functions
