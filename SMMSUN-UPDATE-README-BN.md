# BD BOOST — SMMSUN Integration Update

এই আপডেটে App.jsx, additive Supabase migration এবং SMMSUN Edge Functions যুক্ত করা হয়েছে।

## কী যুক্ত হয়েছে
- SMMSUN service list fetch এবং provider balance check
- SMMSUN service import (duplicate-safe; new services inactive)
- Provider rate sync
- USD→BDT rate editable and saved in Supabase
- Auto pricing: converted provider cost per 1,000 + profit tier
  - cost <= BDT 200: +50
  - cost >200 and <=1000: +100
  - cost >1000: +500
- Manual pricing override per service
- SMMSUN API orders charged per 1,000 units; manual and legacy A2Z charge formula preserved
- Automatic SMMSUN order dispatch after customer order
- Provider order ID and provider status storage
- Cancelled/partial order refund settlement (idempotent target refund)
- Admin revenue, estimated provider cost, profit/loss report and CSV export
- Status worker function for scheduled polling

## Install order — গুরুত্বপূর্ণ
1. Supabase Dashboard → SQL Editor → New query → `supabase/migrations/20261130_smmsun_integration.sql`-এর সম্পূর্ণ SQL paste করে Run করুন। পুরোনো `schema.sql` আবার Run করবেন না; migration additive।
2. Supabase Edge Function Secrets-এ নিশ্চিত করুন:
   - `SMMSUN_API_URL` = `https://my.smmsun.com/api/v2`
   - `SMMSUN_API_KEY` = আপনার SMMSUN API key (শুধু Supabase secret-এ)
   - `SMMSUN_CRON_SECRET` = নিজে তৈরি করা দীর্ঘ random secret
   - Supabase-এর `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` built-in environment variables থাকতে হবে।
3. Deploy করুন:
   - `smmsun-provider`
   - `smmsun-order-dispatch`
   - `smmsun-order-status`
   - `smmsun-order-status-worker`
4. আপনার project-এর `src/App.jsx` আপডেট করুন (এই ZIP-এ দেওয়া আছে)।
5. আগে স্থানীয়ভাবে চালিয়ে পরীক্ষা করুন। সব ঠিক হলে Netlify-তে deploy করুন।

## Automatic status polling
`smmsun-order-status-worker` function প্রতি 5 মিনিটে POST করতে হবে:
- URL: `https://YOUR_PROJECT_REF.supabase.co/functions/v1/smmsun-order-status-worker`
- Header: `x-smmsun-cron-secret: YOUR_SMMSUN_CRON_SECRET`
- Method: POST
- Body: `{}`

Supabase Cron বা বিশ্বস্ত external scheduler-এ এই schedule তৈরি করুন। Function deploy করলেই scheduler নিজে থেকে তৈরি হয় না। Secret কখনো frontend `.env`, App.jsx, GitHub বা chat-এ রাখবেন না।

## নিরাপত্তা ও আচরণ
- SMMSUN API key browser-এ যায় না।
- নতুন import করা service default inactive; Admin নিজে enable করবেন।
- Auto pricing sync Manual pricing সার্ভিসের selling price বদলায় না।
- Structured provider rejection হলে customer-এর charge একবার ফেরত দেওয়া হয়।
- Network timeout/ambiguous provider response হলে অন্ধভাবে refund বা retry করা হয় না; Admin যাচাই করবেন।
- Provider cost report estimated rate-based cost; এটি provider account-এর প্রকৃত balance deduction-এর সমান বলে দাবি করে না।
- Existing A2Z functions delete করবেন না। পুরোনো A2Z orders/status-এর জন্য সেগুলো রেখে দিন।

## Automatic SMMSUN rate sync worker (নতুন)
নতুন migration `supabase/migrations/20261201_smmsun_rate_sync_worker.sql` একবার SQL Editor-এ Run করুন। এটি sync-run log table তৈরি করে, worker-এর জন্য নিরাপদ service-role RPC অনুমতি দেয় এবং Admin-এর সর্বশেষ sync সময় দেখার RPC যোগ করে। পুরোনো migration আবার চালানোর দরকার নেই।

নতুন `smmsun-price-sync-worker` Edge Function deploy করুন। `supabase/config.toml`-এ এই function-এর `verify_jwt = false` রাখা হয়েছে, কারণ scheduled call `x-smmsun-cron-secret` দিয়ে authenticate হয়; function নিজেই secret অথবা Admin session যাচাই করে। Edge Function Secrets-এ `SMMSUN_CRON_SECRET` অবশ্যই সেট থাকতে হবে।

প্রতি ৫ মিনিটে POST schedule তৈরি করুন:
- URL: `https://YOUR_PROJECT_REF.supabase.co/functions/v1/smmsun-price-sync-worker`
- Header: `x-smmsun-cron-secret: YOUR_SMMSUN_CRON_SECRET`
- Header: `Content-Type: application/json`
- Body: `{}`

Admin Panel-এর “সব সার্ভিসের Rate Update” বাটনও এখন একই Worker ব্যবহার করে। USD/BDT ইনপুট আগে Database-এ Save হবে। সফল Sync-এর সময় Database-এ থাকবে; Manual pricing-এর selling price, অন্য Provider-এর price এবং service active/inactive অবস্থা বদলাবে না। `smmsun_sync_runs`-এ সফল/ব্যর্থ run log থাকবে।

## Accounting report pagination (নতুন)
Admin report এখন ১,০০০ করে page নিয়ে সব Order পড়বে; আগের ৫,০০০ order cap সরানো হয়েছে। বড় ডেটাবেসে রিপোর্ট লোড হতে বেশি সময় লাগতে পারে।
