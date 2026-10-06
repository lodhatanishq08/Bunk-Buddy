import { NextRequest, NextResponse } from "next/server";
import { sameOrigin, validNewPassword } from "@/lib/auth-input";
import { getSupabaseServerClient } from "@/lib/supabase/server";
export async function POST(request: NextRequest) {
  const fail = (error: string, status: number) => NextResponse.json({ error }, { status });
  if (!sameOrigin(request.headers.get("origin"), request.url)) return fail("Invalid request.", 403);
  const client = await getSupabaseServerClient();
  if (!client) return fail("Account service is unavailable.", 503);
  const { data: { user } } = await client.auth.getUser();
  if (!user) return fail("Sign in again or request a new invitation link.", 401);
  const form = await request.formData();
  const password = form.get("password");
  if (!validNewPassword(password) || password !== form.get("confirm")) return fail("Use matching passwords of 12–128 characters.", 400);
  const { error } = await client.auth.updateUser({ password });
  if (error) return fail("Could not update your password. It may be too common; try a different one.", 400);
  const { error: signOutError } = await client.auth.signOut();
  if (signOutError) return fail("Your password was saved, but sign-out failed. Return to the login page and try signing in.", 500);
  return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "private, no-store" } });
}
