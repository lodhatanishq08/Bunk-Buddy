import Link from "next/link";
export default function ExpiredLink() {
  return <main className="auth-shell"><section className="auth-card"><h1>This link has expired.</h1><p>Ask the site owner for a new invitation or password reset email.</p><Link href="/login">Return to sign in</Link></section></main>;
}
