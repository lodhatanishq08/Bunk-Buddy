"use client";

import { useActionState } from "react";
import { inviteStudent, type InviteResult } from "@/app/actions/invitations";

const initial: InviteResult = { ok: false, message: "" };

export function InviteForm() {
  const [state, action, pending] = useActionState(inviteStudent, initial);
  return <form action={action} className="invite-form"><div className="field"><label htmlFor="invite-username">Friend’s username</label><input id="invite-username" name="username" required minLength={3} maxLength={30} pattern="[A-Za-z0-9][A-Za-z0-9_]{2,29}" autoCapitalize="none" placeholder="e.g. alex_01" /><small>3–30 letters, numbers, or underscores.</small></div><div className="field"><label>Friend’s email</label><input type="email" name="email" required placeholder="friend@example.com" /></div><button className="btn" disabled={pending}>{pending ? "Sending…" : "Send invitation"}</button>{state.message && <p className={state.ok ? "success" : "error"}>{state.message}</p>}</form>;
}
