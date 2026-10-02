import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Dashboard from "./dashboard";
import { validDemoSession } from "@/lib/demo-session";
export default async function Page() {
  if (!validDemoSession((await cookies()).get("bunkbuddy-demo")?.value)) redirect("/login");
  return <Dashboard />;
}
