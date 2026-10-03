import { redirect } from "next/navigation";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import PasswordForm from "./password-form";
export const dynamic = "force-dynamic";
export default async function AccountSetup() {
  const client = await getSupabaseServerClient();
  if (!client) redirect("/login");
  const { data: { user } } = await client.auth.getUser();
  if (!user) redirect("/login");
  const { data: profile } = await client.from("profiles").select("username").eq("id", user.id).maybeSingle();
  return <main className="auth-shell"><section className="auth-card"><h1>Make yourself at home.</h1>{profile?.username ? <><p>Your username is <strong>{profile.username}</strong>. Choose a password of at least 12 characters.</p><PasswordForm /></> : <p>Your account needs a username. Ask the site owner to finish setting it up.</p>}</section></main>;
}
