import { createHash } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { normalizeUsername, sameOrigin } from "@/lib/auth-input";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";

const reply = (error: string, status: number) => NextResponse.json({ error }, { status, headers: { "Cache-Control": "private, no-store" } });
export async function POST(request: NextRequest) {
  if (!sameOrigin(request.headers.get("origin"), request.url)) return reply("Invalid request.", 403);
  try {
    const form = await request.formData();
    const username = normalizeUsername(form.get("username"));
    const password = form.get("password");
    if (!username || typeof password !== "string" || !password || password.length > 128) return reply("Incorrect username or password.", 401);
    const client = await getSupabaseServerClient();
    const admin = getSupabaseAdminClient();
    if (!client || !admin) return reply("Account sign-in is not set up yet. Please contact the site owner.", 503);
    // Shared, database-backed throttling also works across Vercel instances.
    const bucket = createHash("sha256").update(username).digest("hex");
    const { data: allowed, error: limitError } = await admin.rpc("allow_login_attempt", { bucket });
    if (limitError) return reply("Sign-in is temporarily unavailable. Please contact the site owner.", 503);
    if (!allowed) return reply("Too many attempts. Please wait 10 minutes before trying again.", 429);
    const { data: profile, error: profileError } = await admin.from("profiles").select("email").eq("username", username).maybeSingle();
    if (profileError) return reply("Sign-in is temporarily unavailable. Please try again later.", 503);
    // Always ask Auth to verify a password; never disclose the account email.
    const { error } = await client.auth.signInWithPassword({ email: profile?.email ?? "unknown@invalid.example", password });
    if (error || !profile) return reply("Incorrect username or password.", 401);
    const response = NextResponse.json({ ok: true }, { headers: { "Cache-Control": "private, no-store" } });
    response.cookies.delete("bunkbuddy-demo");
    return response;
  } catch { return reply("Could not sign in. Please try again.", 503); }
}
