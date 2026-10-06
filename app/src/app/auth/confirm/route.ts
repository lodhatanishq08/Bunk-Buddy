import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase/server";

type SupportedEmailType = "invite" | "recovery";

function supportedType(value: string | null): value is SupportedEmailType {
  return value === "invite" || value === "recovery";
}

async function verify(request: NextRequest, tokenHash: string | null, type: string | null) {
  const client = await getSupabaseServerClient();
  if (client && tokenHash && supportedType(type)) {
    const { error } = await client.auth.verifyOtp({ token_hash: tokenHash, type });
    if (!error) {
      const response = NextResponse.redirect(new URL("/account/setup", request.url), 303);
      response.headers.set("Cache-Control", "private, no-store");
      response.headers.set("Referrer-Policy", "no-referrer");
      return response;
    }
  }
  return NextResponse.redirect(new URL("/account/link-expired", request.url), 303);
}

export async function GET(request: NextRequest) {
  return verify(request, request.nextUrl.searchParams.get("token_hash"), request.nextUrl.searchParams.get("type"));
}

export async function POST(request: NextRequest) {
  const form = await request.formData();
  return verify(request, String(form.get("token_hash") ?? ""), String(form.get("type") ?? ""));
}
