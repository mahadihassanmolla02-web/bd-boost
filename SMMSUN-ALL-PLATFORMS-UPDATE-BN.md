# BD BOOST — SMMSUN All Platforms Update

- SMMSUN API থেকে পাওয়া সব valid service import list-এ থাকবে।
- Provider category/name দেখে platform শনাক্ত হবে।
- আগের ১২টি Browse by Platform option অক্ষত থাকবে; provider-এ পাওয়া নতুন platform/category-ও স্বয়ংক্রিয়ভাবে অতিরিক্ত option হিসেবে দেখা যাবে।
- নতুন service inactive থাকবে; আগে থেকে থাকা service-এর active/inactive অবস্থা অপরিবর্তিত থাকবে।
- API key কেবল Supabase Edge Function Secret-এ থাকবে।

Provider category/name-এ platform-এর পরিচয় না থাকলে তার category নামটিই আলাদা platform option হবে, যাতে সার্ভিস হারিয়ে না যায়।
