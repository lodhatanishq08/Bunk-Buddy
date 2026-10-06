import { redirect } from "next/navigation";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import Link from "next/link";
import { InviteForm } from "./invite-form";
export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const client = await getSupabaseServerClient();
  if (!client) redirect("/login");
  const { data: { user } } = await client.auth.getUser();
  if (!user) redirect("/login");
  const { data: profile } = await client.from("profiles").select("is_owner").eq("id", user.id).maybeSingle();
  if (!profile?.is_owner) redirect("/");
  return <main className="auth-shell"><section className="auth-card"><Link className="back-link" href="/">← Dashboard</Link><span className="badge">Owner only</span><h1>Invite your friends</h1><p className="sub">Choose a username for your friend. They will receive an email to set their own password. If that username and email were invited before, this sends a fresh setup link.</p><InviteForm /></section></main>;
}
