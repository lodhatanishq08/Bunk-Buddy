import { redirect } from "next/navigation";
import Dashboard from "./dashboard";
import { getSupabaseServerClient } from "@/lib/supabase/server";
export const dynamic = "force-dynamic";
export default async function Page() {
  const client = await getSupabaseServerClient();
  if (!client) redirect("/login");
  const { data: { user } } = await client.auth.getUser();
  if (!user) redirect("/login");
  const { data: profile } = await client.from("profiles").select("username, is_owner").eq("id", user.id).maybeSingle();
  if (!profile?.username) redirect("/account/setup");
  return <Dashboard key={user.id} userId={user.id} username={profile.username} isOwner={profile.is_owner} />;
}
