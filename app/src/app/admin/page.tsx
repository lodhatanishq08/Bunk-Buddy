import Link from "next/link";
import { InviteForm } from "./invite-form";

export default function AdminPage() {
  return <main className="auth-shell"><section className="auth-card"><Link className="back-link" href="/">← Dashboard</Link><span className="badge">Owner only</span><h1>Invite your study group</h1><p className="sub">Approved friends receive a private registration email. The action is protected by your owner account.</p><InviteForm /></section></main>;
}
