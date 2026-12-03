
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
    },
  });
}

async function readJson(response: Response) {
  const text = await response.text();
  try {
    return JSON.parse(text);
  } catch {
    throw new Error(
      `Invalid provider response (HTTP ${response.status})`
    );
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return json({ success: false, error: "Method not allowed" }, 405);
  }

  try {
    const authHeader = req.headers.get("Authorization");

    if (!authHeader) {
      return json({
        success: false,
        error: "Authentication required",
      }, 401);
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!supabaseUrl || !anonKey || !serviceKey) {
      return json({
        success: false,
        error: "Supabase environment configuration is incomplete",
        missing: {
          SUPABASE_URL: !supabaseUrl,
          SUPABASE_ANON_KEY: !anonKey,
          SUPABASE_SERVICE_ROLE_KEY: !serviceKey,
        },
      }, 500);
    }

    const userClient = createClient(supabaseUrl, anonKey, {
      global: {
        headers: { Authorization: authHeader },
      },
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });

    const {
      data: { user },
      error: userError,
    } = await userClient.auth.getUser();

    if (userError || !user) {
      return json({
        success: false,
        error: "Invalid or expired login session",
        details: userError?.message ?? null,
      }, 401);
    }

    const adminClient = createClient(supabaseUrl, serviceKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });

    const {
      data: profile,
      error: profileError,
    } = await adminClient
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    if (profileError) {
      console.error("Admin profile check failed:", profileError);

      return json({
        success: false,
        error: "Admin profile check failed",
        details: profileError.message,
      }, 500);
    }

    if (profile?.role !== "admin") {
      return json({
        success: false,
        error: "Admin access required",
        user_id: user.id,
        profile_found: !!profile,
        profile_role: profile?.role ?? null,
      }, 403);
    }

    const apiUrl = Deno.env.get("SMMSUN_API_URL");
    const apiKey = Deno.env.get("SMMSUN_API_KEY");

    if (!apiUrl || !apiKey) {
      return json({
        success: false,
        error: "SMMSUN secrets are not configured",
        missing: {
          SMMSUN_API_URL: !apiUrl,
          SMMSUN_API_KEY: !apiKey,
        },
      }, 500);
    }

    const serviceResponse = await fetch(apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        key: apiKey,
        action: "services",
      }),
    });

    const payload = await readJson(serviceResponse);

    if (!serviceResponse.ok || !Array.isArray(payload)) {
      return json({
        success: false,
        error: payload?.error || "SMMSUN service list request failed",
        provider_status: serviceResponse.status,
      }, 502);
    }

    const platformAliases: Array<[string, string[]]> = [
      ["Facebook", ["facebook", "fb"]],
      ["YouTube", ["youtube", "yt"]],
      ["Instagram", ["instagram", "ig"]],
      ["TikTok", ["tiktok", "tik tok"]],
      ["Telegram", ["telegram", "tg"]],
      ["X (Twitter)", ["twitter", "x.com", "x (twitter)", "tweet"]],
      ["LinkedIn", ["linkedin"]],
      ["Discord", ["discord"]],
      ["Spotify", ["spotify"]],
      ["Twitch", ["twitch"]],
      ["SoundCloud", ["soundcloud"]],
      ["Web Traffic", ["web traffic", "website", "seo", "domain", "backlink"]],
    ];

    const classifyPlatform = (name: string, category: string) => {
      const raw = ` ${name} ${category} `.toLowerCase();
      for (const [platform, aliases] of platformAliases) {
        if (aliases.some((alias) => raw.includes(alias))) return platform;
      }
      // Provider categories often start with the platform name, e.g.
      // "Instagram Followers" or "Google Maps Reviews". Preserve other
      // meaningful provider category names instead of silently grouping them.
      // Do not invent a platform from an arbitrary category label. The original
      // provider category remains untouched in the category field for filtering.
      return "Other";
    };

    const services = payload.map((x: any) => {
      const name = String(x.name ?? "");
      const category = String(x.category ?? "Uncategorized").trim() || "Uncategorized";
      return {
        service: String(x.service ?? ""),
        name,
        category,
        rate: Number(x.rate ?? 0),
        min: Number(x.min ?? 1),
        max: Number(x.max ?? 100000),
        type: String(x.type ?? ""),
        description: String(x.description ?? ""),
        platform: classifyPlatform(name, category),
      };
    }).filter((x: any) =>
      x.service &&
      Number.isFinite(x.rate) &&
      x.rate >= 0
    );

    let balance = null;

    try {
      const balanceResponse = await fetch(apiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          key: apiKey,
          action: "balance",
        }),
      });

      const balanceData = await readJson(balanceResponse);

      if (balanceResponse.ok && !balanceData?.error) {
        balance = {
          value: Number(balanceData.balance),
          currency: String(balanceData.currency || "USD"),
        };
      }
    } catch (error) {
      console.error("SMMSUN balance check failed:", error);
    }

    return json({
      success: true,
      provider: "SMMSUN",
      total_services: services.length,
      services,
      balance,
      message: "SMMSUN connection successful",
    });

  } catch (error) {
    console.error("SMMSUN provider function error:", error);

    return json({
      success: false,
      error: error instanceof Error
        ? error.message
        : "Unexpected provider error",
    }, 500);
  }
});
