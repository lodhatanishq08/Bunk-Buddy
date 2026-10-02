import { NextRequest, NextResponse } from "next/server";
import { createDemoSession } from "@/lib/demo-session";
export async function POST(request: NextRequest) {
  if (request.headers.get("origin") !== request.nextUrl.origin) return new NextResponse("Forbidden", {status:403});
  const form = await request.formData();
  if (form.get("action") === "logout") {
    const response = NextResponse.redirect(new URL("/login", request.url),303);
    response.cookies.delete("bunkbuddy-demo");
    return response;
  }
  if (form.get("email") !== "demo@bunkbuddy.test" || form.get("password") !== "BunkBuddy@123") {
    return NextResponse.json({error:"That email or password is incorrect."},{status:401});
  }
  const response = NextResponse.json({ok:true});
  response.cookies.set("bunkbuddy-demo",createDemoSession(),{httpOnly:true,sameSite:"lax",secure:request.nextUrl.protocol === "https:",path:"/",maxAge:28800});
  return response;
}
