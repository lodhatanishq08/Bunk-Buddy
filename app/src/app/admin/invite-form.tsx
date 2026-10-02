"use client";

import { useActionState } from "react";
import { inviteStudent, type InviteResult } from "@/app/actions/invitations";

const initial: InviteResult = { ok: false, message: "" };

export function InviteForm() {
  const [state, action, pending] = useActionState(inviteStudent, initial);
  return <form action={action} className="invite-form"><div className="field"><label>Friend’s email</label><input type="email" name="email" required placeholder="friend@example.com" /></div><button className="btn" disabled={pending}>{pending ? "Sending…" : "Send invitation"}</button>{state.message && <p className={state.ok ? "success" : "error"}>{state.message}</p>}</form>;
}
