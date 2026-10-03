import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { sameOrigin } from "@/lib/auth-input";
export async function POST(request: NextRequest) {
  if (!sameOrigin(request.headers.get("origin"), request.url)) return new NextResponse("Forbidden", { status: 403 });
  const client = await getSupabaseServerClient();
  if (client) await client.auth.signOut({ scope: "local" });
  const response = NextResponse.redirect(new URL("/login", request.url), 303);
  response.cookies.delete("bunkbuddy-demo");
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}
