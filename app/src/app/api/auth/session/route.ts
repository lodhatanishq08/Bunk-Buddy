import { NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase/server";
export async function GET() {
  const client = await getSupabaseServerClient();
  const user = client ? (await client.auth.getUser()).data.user : null;
  return NextResponse.json({ userId: user?.id ?? null }, { status: user ? 200 : 401, headers: { "Cache-Control": "private, no-store" } });
}
