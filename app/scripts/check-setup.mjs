// Read-only setup check. Run from app/; prints no keys, passwords or user records.
import { createClient } from '@supabase/supabase-js';
import { existsSync } from 'node:fs';

if (existsSync('.env.local')) process.loadEnvFile('.env.local');
const names = ['NEXT_PUBLIC_SUPABASE_URL', 'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'SUPABASE_SERVICE_ROLE_KEY', 'NEXT_PUBLIC_APP_URL'];
let failed = false;
for (const name of names) {
  const value = process.env[name];
  const ready = !!value && !value.includes('your-') && !value.startsWith('local-fixture');
  console.log(`${ready ? 'SET' : 'MISSING'}: ${name}`);
  if (!ready) failed = true;
}
if (failed) {
  console.log('Add the missing settings to app/.env.local for a local check. Vercel has separate settings; this result does not inspect them. See ACCOUNT-SETUP.md.');
  process.exit(1);
}
try {
  const url = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const appUrl = new URL(process.env.NEXT_PUBLIC_APP_URL);
  if (url.protocol !== 'https:' || !['https:', 'http:'].includes(appUrl.protocol)) throw new Error('invalid-url');
  const response = await fetch(new URL('/auth/v1/settings', url), {
    headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY },
    signal: AbortSignal.timeout(15000),
    redirect: 'error',
  });
  if (!response.ok) throw new Error('auth-unavailable');
  const settings = await response.json();
  console.log('PASS: Supabase Auth accepts the public key.');
  if (settings.disable_signup !== true) {
    failed = true;
    console.log('ACTION: Disable public signups in Supabase Authentication settings for this invite-only app.');
  }
  const client = createClient(url.href, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
  const { count, error } = await client.from('profiles').select('username,is_owner', { count: 'exact', head: true }).eq('is_owner', true).not('username', 'is', null);
  if (error) {
    failed = true;
    console.log('ACTION: Check the server key and run supabase/migrations/20261003_accounts.sql. The account table could not be verified.');
  } else if (!count) {
    failed = true;
    console.log('ACTION: Assign your owner account a username using ACCOUNT-SETUP.md.');
  } else {
    console.log('PASS: Username columns exist and an owner with a username is configured.');
  }
  console.log('This check does not verify email delivery, RLS policies, the throttle function, or Vercel settings. Complete the SQL and two-account checks in ACCOUNT-SETUP.md.');
} catch {
  failed = true;
  console.log('CHECK FAILED: Verify the project URL, keys, internet connection, and that the Supabase project is active. No credentials have been printed.');
}
process.exitCode = failed ? 1 : 0;
