"use client";
import { useState, type FormEvent } from "react";
export default function PasswordForm() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    if (form.get("password") !== form.get("confirm")) { setError("Passwords do not match."); return; }
    setPending(true); setError("");
    try {
      const response = await fetch("/api/auth/password", { method: "POST", body: form });
      const data = await response.json();
      if (!response.ok) setError(data.error ?? "Could not save your password.");
      else window.location.assign("/login?account=ready");
    } catch { setError("Could not connect. Please try again."); }
    finally { setPending(false); }
  }
  return <form onSubmit={submit} className="login-form"><label>New password<input required name="password" type="password" autoComplete="new-password" minLength={12} maxLength={128} /></label><label>Confirm password<input required name="confirm" type="password" autoComplete="new-password" minLength={12} maxLength={128} /></label><button className="btn" disabled={pending}>{pending ? "Saving…" : "Save password and enter"}</button>{error && <p role="alert" className="error">{error}</p>}</form>;
}
