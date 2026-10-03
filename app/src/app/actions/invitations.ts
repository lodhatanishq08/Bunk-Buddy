"use server";

import { createClient } from "@supabase/supabase-js";
import { normalizeUsername } from "@/lib/auth-input";
import { revalidatePath } from "next/cache";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export type InviteResult = { ok: boolean; message: string };

export async function inviteStudent(_: InviteResult, formData: FormData): Promise<InviteResult> {
  const username = normalizeUsername(formData.get("username"));
  if (!username) return { ok: false, message: "Use a username with 3–30 letters, numbers, or underscores." };
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(email)) return { ok: false, message: "Enter a valid email address." };
  const sessionClient = await getSupabaseServerClient();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!sessionClient || !serviceKey || !url) return { ok: false, message: "Supabase is not configured yet." };

  const { data: { user } } = await sessionClient.auth.getUser();
  if (!user) return { ok: false, message: "Sign in as the owner before sending invitations." };
  const { data: profile } = await sessionClient.from("profiles").select("is_owner").eq("id", user.id).maybeSingle();
  if (!profile?.is_owner) return { ok: false, message: "Only the site owner can send invitations." };

  const admin = createClient(url, serviceKey, { auth: { autoRefreshToken: false, persistSession: false } });
  const { data: existing, error: lookupError } = await admin.from("profiles").select("id").eq("username", username).maybeSingle();
  if (lookupError) return { ok: false, message: "Apply the account setup migration before inviting friends." };
  if (existing) return { ok: false, message: "That username is already in use." };
  const { error: approvalError } = await admin.from("approved_emails").upsert({ email, invited_by: user.id });
  if (approvalError) return { ok: false, message: "Could not approve that email. Try again." };
  const { error: inviteError } = await admin.auth.admin.inviteUserByEmail(email, {
    data: { username },
    redirectTo: `${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/account/setup`
  });
  if (inviteError) return { ok: false, message: inviteError.message };
  revalidatePath("/admin");
  return { ok: true, message: `Invitation sent to ${email}.` };
}
