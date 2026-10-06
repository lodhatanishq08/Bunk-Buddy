import Link from "next/link";

type InvitationPageProps = {
  searchParams: Promise<{ token_hash?: string; type?: string }>;
};

export default async function InvitationPage({ searchParams }: InvitationPageProps) {
  const { token_hash = "", type = "" } = await searchParams;
  const valid = token_hash.length > 0 && (type === "invite" || type === "recovery");
  const heading = type === "recovery" ? "Reset your password" : "Finish setting up your account";

  return <main className="auth-shell"><section className="auth-card">
    <span className="badge">Bunkbuddy account</span>
    <h1>{heading}</h1>
    {valid ? <>
      <p className="sub">Continue when you are ready. This protects your private setup link from automatic email scanners.</p>
      <form action="/auth/confirm" method="post" className="login-form">
        <input type="hidden" name="token_hash" value={token_hash} />
        <input type="hidden" name="type" value={type} />
        <button className="btn" type="submit">Continue to password setup</button>
      </form>
    </> : <>
      <p className="error">This setup link is incomplete or invalid. Ask the owner to send a fresh account setup email.</p>
      <Link href="/login">Open the login page</Link>
    </>}
  </section></main>;
}
