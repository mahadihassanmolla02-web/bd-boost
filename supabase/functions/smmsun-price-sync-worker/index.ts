import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-smmsun-cron-secret",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { ...corsHeaders, "Content-Type": "application/json" },
});

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ success: false, error: "Method not allowed" }, 405);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const cronSecret = Deno.env.get("SMMSUN_CRON_SECRET");
  const suppliedCronSecret = req.headers.get("x-smmsun-cron-secret");
  if (!supabaseUrl || !anonKey || !serviceRoleKey) {
    return json({ success: false, error: "Supabase environment configuration is incomplete" }, 500);
  }

  const isCron = Boolean(cronSecret && suppliedCronSecret && suppliedCronSecret === cronSecret);
  if (!isCron) {
    const authorization = req.headers.get("Authorization");
    if (!authorization) return json({ success: false, error: "Authentication required" }, 401);
    const userClient = createClient(supabaseUrl, anonKey, { global: { headers: { Authorization: authorization } } });
    const { data: { user }, error: userError } = await userClient.auth.getUser();
    if (userError || !user) return json({ success: false, error: "Invalid or expired login session" }, 401);
    const adminClient = createClient(supabaseUrl, serviceRoleKey);
    const { data: profile, error: profileError } = await adminClient.from("profiles").select("role").eq("id", user.id).maybeSingle();
    if (profileError) return json({ success: false, error: "Could not verify admin permission" }, 500);
    if (profile?.role !== "admin") return json({ success: false, error: "Admin access required" }, 403);
  }

  const db = createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const startedAt = new Date().toISOString();
  let usdBdtRate = 0;
  let received = 0;
  try {
    const { data: setting, error: settingError } = await db.from("bdboost_settings")
      .select("setting_value").eq("setting_key", "usd_bdt_rate").maybeSingle();
    if (settingError) throw new Error(`Could not read USD/BDT rate: ${settingError.message}`);
    usdBdtRate = Number(setting?.setting_value);
    if (!Number.isFinite(usdBdtRate) || usdBdtRate <= 0) throw new Error("A valid USD/BDT rate is not saved in settings");

    const apiUrl = Deno.env.get("SMMSUN_API_URL");
    const apiKey = Deno.env.get("SMMSUN_API_KEY");
    if (!apiUrl || !apiKey) throw new Error("SMMSUN API secrets are not configured");

    const providerResponse = await fetch(apiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ key: apiKey, action: "services" }),
      signal: AbortSignal.timeout(45000),
    });
    const responseText = await providerResponse.text();
    let providerPayload: any;
    try { providerPayload = JSON.parse(responseText); }
    catch { throw new Error(`SMMSUN returned invalid JSON (HTTP ${providerResponse.status})`); }
    if (!providerResponse.ok || !Array.isArray(providerPayload)) {
      throw new Error(String(providerPayload?.error || `SMMSUN service list failed (HTTP ${providerResponse.status})`));
    }

    const services = providerPayload.map((item: any) => ({
      service: String(item?.service ?? "").trim(),
      rate: Number(item?.rate),
    })).filter((item: any) => item.service && Number.isFinite(item.rate) && item.rate >= 0);
    received = services.length;
    if (!received) throw new Error("SMMSUN returned no valid services; existing rates were not changed");

    const { data: updated, error: updateError } = await db.rpc("admin_sync_smmsun_service_prices", {
      p_services: services,
      p_usd_bdt: usdBdtRate,
    });
    if (updateError) throw new Error(`Database rate update failed: ${updateError.message}`);

    const completedAt = new Date().toISOString();
    const updatedCount = Number(updated) || 0;
    if (updatedCount === 0) throw new Error("SMMSUN rates were received, but no imported SMMSUN services matched the provider service IDs");
    const settings = [
      { setting_key: "smmsun_last_rate_sync_at", setting_value: completedAt, updated_at: completedAt },
      { setting_key: "smmsun_last_rate_sync_count", setting_value: String(updatedCount), updated_at: completedAt },
      { setting_key: "smmsun_last_rate_sync_status", setting_value: "success", updated_at: completedAt },
    ];
    const { error: saveError } = await db.from("bdboost_settings").upsert(settings, { onConflict: "setting_key" });
    if (saveError) throw new Error(`Rates updated but sync metadata could not be saved: ${saveError.message}`);
    await db.from("smmsun_sync_runs").insert({
      started_at: startedAt, completed_at: completedAt, status: "success",
      services_received: received, services_updated: updatedCount, usd_bdt_rate: usdBdtRate,
    });
    return json({ success: true, provider: "SMMSUN", services_received: received, services_updated: updatedCount, usd_bdt_rate: usdBdtRate, synced_at: completedAt });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected rate sync error";
    const failedAt = new Date().toISOString();
    await db.from("bdboost_settings").upsert([
      { setting_key: "smmsun_last_rate_sync_status", setting_value: "failed", updated_at: failedAt },
    ], { onConflict: "setting_key" });
    await db.from("smmsun_sync_runs").insert({
      started_at: startedAt, completed_at: failedAt, status: "failed",
      services_received: received, services_updated: 0, usd_bdt_rate: usdBdtRate || null, error_message: message.slice(0, 1000),
    });
    console.error("SMMSUN rate sync failed:", message);
    return json({ success: false, error: message, services_received: received }, 502);
  }
});
