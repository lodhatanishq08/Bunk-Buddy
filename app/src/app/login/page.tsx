"use client";
import { FormEvent, useEffect, useState } from "react";
export default function LoginPage() {
  const [error,setError] = useState("");
  const [pending,setPending] = useState(false);
  const [notice,setNotice] = useState("");
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("account") === "ready") {
      setNotice("Your password is ready. Sign in with your username and new password.");
      window.history.replaceState({}, "", "/login");
    }
  }, []);
  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault(); setPending(true); setError("");
    try {
      const response = await fetch("/api/auth/login",{method:"POST",body:new FormData(event.currentTarget)});
      if (!response.ok) { const data = await response.json().catch(()=>null); setError(data?.error || "Could not sign in. Please try again."); return; }
      window.location.assign("/");
    } catch { setError("Could not connect. Please try again."); }
    finally { setPending(false); }
  }
  return <main className="login-layout"><section className="login-story"><div className="brand"><span className="brand-mark">b.</span>bunkbuddy</div><div className="story-copy"><span className="pill">FOCUS. CREATE. UNWIND.</span><h1>A little focus.<br /><em>A lot more freedom.</em></h1><p>Your plans, your thoughts, your downtime.<br />One space to make it all feel lighter.</p></div><div className="desk-scene login-desk" aria-hidden="true"><div className="notebook"><span>THE DAILY<br />EDIT.</span><small>ONE DAY AT A TIME</small></div><div className="pencil" /><div className="coffee"><div /></div><div className="paper-note">make today<br />a good one.</div></div><span className="story-footer">BUILT AROUND YOUR EVERYDAY.</span></section><section className="login-side"><div className="login-box"><span className="eyebrow">YOUR PERSONAL WORKSPACE</span><h2>Good to see you.</h2><p className="sub">Log in and pick up where you left off.</p>{notice && <p role="status" className="success">{notice}</p>}<form onSubmit={submit} className="login-form"><div className="field"><label htmlFor="username">Username</label><input id="username" name="username" autoComplete="username" autoCapitalize="none" spellCheck={false} pattern="[A-Za-z0-9][A-Za-z0-9_]{2,29}" maxLength={30} placeholder="Your username" required /></div><div className="field"><label htmlFor="password">Password</label><input id="password" name="password" type="password" autoComplete="current-password" placeholder="Enter your password" required /></div><button className="btn" disabled={pending}>{pending ? "Signing in…" : "Enter my space ↗"}</button>{error && <p role="alert" className="error">{error}</p>}</form><p className="account-help">New here? Ask the owner for an invitation. Forgotten your password? Ask the owner for a reset link.</p><p className="login-footnote">A little more intention. A little less overwhelm.</p></div></section></main>;
}
