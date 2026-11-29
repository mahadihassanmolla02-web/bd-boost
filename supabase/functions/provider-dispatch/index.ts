// Secure Edge Function skeleton. Deploy with Supabase CLI.
// Provider API secrets belong in Supabase secrets, never in VITE_ browser variables.
// Only call providers for platform-compliant advertising/promotion services.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  const auth = req.headers.get("Authorization");
  if (!auth) return new Response("Unauthorized", { status: 401 });

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    { global: { headers: { Authorization: auth } } }
  );

  // TODO: validate the caller is an admin/service worker, validate order state,
  // load provider credentials from server-side secrets, call an approved provider,
  // store provider_order_id and audit every state transition.
  return Response.json({ ok: false, message: "Provider dispatch is not configured." }, { status: 501 });
});
