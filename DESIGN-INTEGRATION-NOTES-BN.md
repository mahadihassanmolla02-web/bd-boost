# BD BOOST — Design Integration Notes

এই কপিতে `BD BOOST.html`-এর Dark Navy + Gold visual style বর্তমান React/Vite অ্যাপে প্রয়োগ করা হয়েছে।

## পরিবর্তন
- Gold/ivory palette, Hind Siliguri + Cormorant Garamond font, gradient background।
- Header-এ supplied logo ও signed-in user's wallet balance।
- Desktop sidebar ও mobile bottom navigation।
- Existing React routes/components এবং Supabase data flow রাখা হয়েছে।
- Login screen-এ Google OAuth button যোগ হয়েছে; button `signInWithOAuth` ব্যবহার করে।

## গুরুত্বপূর্ণ
- Google button কাজ করতে Supabase Authentication > Providers > Google-এ Google Client ID/Secret যোগ করে Provider Enable করতে হবে। Supabase Auth URL Configuration-এ Site URL `https://bdboost.netlify.app` এবং Redirect URL allowlist-এ production URL যোগ করতে হবে।
- `.env` ফাইল এই ZIP-এ নেই। নিজের local project-এর `.env` আলাদা করে নিরাপদে কপি করতে হবে; কখনো GitHub-এ commit করবেন না। Netlify-এর Environment Variables আগের মতোই রাখতে হবে।
- Supabase schema, RPC functions, Edge Functions, provider secrets পরিবর্তন করা হয়নি।
- `BD BOOST.html`-এর demo service/order/balance state ব্যবহার করা হয়নি; live React app-এর Supabase-backed feature-গুলোই রাখা হয়েছে।
- এই পরিবেশে dependency install timeout হওয়ায় production build সফলভাবে চালিয়ে যাচাই করা যায়নি। নিজের কম্পিউটারে `npm install` এবং `npm run build` চালিয়ে পরীক্ষা করুন। PowerShell policy সমস্যা হলে `npm.cmd install` ও `npm.cmd run build` ব্যবহার করুন।
