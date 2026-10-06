# Bunkbuddy: finish account setup and publish the update

Updated 3 October 2026. The code is ready locally in `app/`. It has not been pushed to GitHub or deployed to Vercel. Supabase is **not yet verified**: this workspace has no real `.env.local`, and there is no connected Supabase/Vercel administration tool in this session.

## What is finished

- Separate username/password sign-in using Supabase Auth; the public demo login is removed.
- Owner-only invitations. Each friend receives a username and chooses their own password.
- Account-specific browser storage for tasks, journal, movie shelves and scrapbook.
- Phone scrapbook: one page at a time, visible folding in both directions, bigger buttons, a sticker drawer with search, and a compact More menu for backup/restore.
- Movie cassettes: select a cassette, choose **Remove cassette**, confirm, and optionally **Undo removal** while the Movies section stays open. Sample films can be removed too.

Your scrapbook theme and artwork are preserved. Account data is still saved **on that browser and device**; Supabase authenticates users but does not yet sync photos, movies, tasks or writing between devices. People who share a browser profile can access its raw local storage through developer tools. Use separate browser profiles on a shared computer. Keep scrapbook backups.

## 1. Check whether Supabase is connected

1. Open [Vercel Dashboard](https://vercel.com/dashboard), select Bunk-Buddy, and open **Settings → Environment Variables**.
2. Look for the four names below. Do not post their values in chat or put them in GitHub.
3. Open [Supabase Dashboard](https://supabase.com/dashboard). If a project exists for this site, use it. If none exists, create a project and keep its database password privately.
4. The project URL and keys must all belong to the same Supabase project. Variables being present alone does not prove the connection works.

| Vercel variable name | What goes there |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL from the project Connect/API settings |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key; the legacy `anon` key also works |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase secret key or legacy `service_role` key; server only |
| `NEXT_PUBLIC_APP_URL` | Your stable production website address, starting with `https://`, without a trailing slash |

Keep the exact variable names above even if Vercel’s integration created variables with different names. The server key must never have a `NEXT_PUBLIC_` prefix. Supabase distinguishes public keys from privileged server keys in its [API key documentation](https://supabase.com/docs/guides/getting-started/api-keys).

Find the stable site address under Vercel’s project **Settings → Domains**. The long link previously shared may identify a single deployment. Use the same stable address for future visits and authentication links. Browser data belongs to its original website address; changing domains does not copy it. Export your old scrapbook before moving to a new address.

## 2. Prepare the database

Do this before publishing the new login code.

1. In Supabase, open **SQL Editor → New query**.
2. Open `app/supabase/migrations/20261003_accounts.sql` from this repository, copy its entire contents into the SQL Editor, and run it.
3. Expect success. The script supports a fresh project or the earlier project schema and preserves existing content tables. It creates username/profile records, invitation approvals, private access rules, and login throttling.
4. Do not rerun the old `schema.sql` afterward: its old profile-edit policy is intentionally replaced by this update.

## 3. Set up your owner account

First check **Supabase → Authentication → Users** for your own email.

If your email is already there, keep that account and skip the next two steps. If it is absent:

1. Approve your email in SQL Editor. Replace the example email with your own:

```sql
insert into public.approved_emails (email)
values (lower('your-email@example.com'))
on conflict (email) do nothing;
```

2. In **Authentication → Users → Add user**, create your account with your email and a password you choose (12 or more characters). Use the dashboard’s auto-confirm option for your own account if offered. Enter the password only in Supabase; never in SQL, GitHub, or this chat.

Then run this query with your email and chosen username:

```sql
update public.profiles
set username = 'your_username', is_owner = true
where lower(email) = lower('your-email@example.com')
returning username, is_owner;
```

Expect one row with your username and `true`. If no row is returned, the email does not match an Auth user. Usernames use 3–30 lowercase letters, digits or underscores and must start with a letter or digit. Each username must be unique.

For another already-existing Auth user, assign a different username using the same query with `is_owner = false`. Do not make friends owners. Only you need owner permissions.

There is no shared test password in the deployed app. Use your chosen username and password. If an existing account has no known password, use Supabase’s password recovery email after completing the email settings below.

## 4. Configure private signup and email links

In Supabase Authentication settings:

1. Keep the email/password provider enabled.
2. Turn **Allow new users to sign up** off. Friends join through owner invitations.
3. Under **URL Configuration**, set **Site URL** to the same stable production address as `NEXT_PUBLIC_APP_URL`.
4. Add that address followed by `/account/setup` to the redirect allow list.
5. In **Email Templates → Invite user**, replace the template with this two-link email:

```html
<h2>Your Bunkbuddy invitation</h2>
<p>Your username is {{ .Data.username }}.</p>
<p><a href="{{ .SiteURL }}/account/invitation?token_hash={{ .TokenHash }}&amp;type=invite">Set up my password</a></p>
<p>This private setup link expires and can only be used once.</p>
<hr>
<p>Already set up your account?</p>
<p><a href="{{ .SiteURL }}/login">Open Bunkbuddy login</a></p>
```

6. In **Email Templates → Reset password**, use:

```html
<h2>Reset your Bunkbuddy password</h2>
<p><a href="{{ .SiteURL }}/account/invitation?token_hash={{ .TokenHash }}&amp;type=recovery">Choose a new password</a></p>
<p><a href="{{ .SiteURL }}/login">Open Bunkbuddy login</a></p>
```

The first link opens a safe confirmation page. The token is consumed only when the person presses **Continue to password setup**, which prevents email security scanners from using it first. After saving a password, the app signs the person out and sends them to the permanent login page. Entering the same username and email in the owner invitation form later sends a fresh password setup email instead of failing as a duplicate. Template variables are documented by [Supabase](https://supabase.com/docs/guides/auth/auth-email-templates).

To email invitations to friends, configure a mail provider under **Authentication → SMTP Settings**. Supabase’s default sender is restricted to project-team addresses and is intended for testing. Do not give friends access to your Supabase dashboard to bypass this restriction. Follow [Supabase’s custom SMTP guide](https://supabase.com/docs/guides/auth/auth-smtp) for the sender configuration. You can sign in with your own manually created account before configuring invitation delivery.

## 5. Publish through GitHub and Vercel

1. Add or confirm all four Vercel variables for **Production**, and Preview if you use preview deployments.
2. Confirm Vercel’s **Root Directory** is `app`, the framework is **Next.js**, and the build command is `npm run build`.
3. Open this repository in GitHub Desktop: `C:\Users\hp\OneDrive\Documents\ChatGPT\bunkbuddy`.
4. Review the Changes list. Do not include `.env.local`, passwords or keys. The new SQL migration and setup guide should be included.
5. Commit with a message such as `Add real accounts and improve mobile scrapbook` and choose **Push origin**.
6. Wait for the connected Vercel production deployment to show **Ready**, then open the stable domain. If you changed only variables after deploying, redeploy once more: environment changes apply to new deployments, not existing ones. [Vercel environment variable documentation](https://vercel.com/docs/environment-variables).

GitHub pushes and live deployment were not performed by this coding session. The current environment allows source edits but does not allow writes to the repository’s `.git` directory, and live hosting credentials are unavailable here.

## 6. Verify on the actual website

- Sign in with your username and password. You should land on Home.
- Confirm the old demo credentials no longer work.
- Open **Invite a friend** from Home’s sidebar as the owner. Choose a username and their email. They should receive an invitation and choose their own password.
- After they sign in, confirm they cannot access `/admin` and cannot see your scrapbook or movies in the app.
- On a phone, open Scrapbook. Try Next/Previous, New memory, the sticker drawer, sticker search and closing the drawer.
- Select an old cassette, remove it, try Undo, then remove it again and reload to verify it stays removed.

To recover earlier browser data, sign in as owner on the **same browser and website address used before**, open Home → **Bring back data from the old demo**, and choose **Import my previous data** before creating new account content or visiting Movies/Journal. Refresh afterward. The originals are retained. Existing account records are not overwritten. A scrapbook backup can also be restored from **Scrapbook → More → Restore backup**. No automatic migration across domains is possible with browser-local data.

## Optional: check the connection locally

In `app`, copy `.env.example` to `.env.local` only if `.env.local` does not already exist. Fill it with your own settings in a local text editor. Keep this file private. Then run one line at a time in PowerShell:

```powershell
cd "C:\Users\hp\OneDrive\Documents\ChatGPT\bunkbuddy\app"
npm.cmd run check:setup
npm.cmd run dev
```

The check prints variable names and status only, verifies Auth is reachable, checks the account columns and owner, and warns if public signup is enabled. It does not send invitations or modify the database. It cannot inspect Vercel’s variables, email delivery, or all access rules. A missing local setting does not mean the Vercel setting is missing.

## Validation completed locally

- Production build and TypeScript passed.
- Eight automated account-input/storage and scrapbook backup tests passed.
- Local HTTP smoke checks passed for protected routes, missing sessions, cross-origin rejection, invalid passwords, separate account IDs, owner access and logout cookie clearing (`app/scripts/auth-smoke.mjs`, using the synthetic fixture).
- Browser checks with two synthetic local accounts passed: valid/invalid login, logout, separate cassette shelves, owner route restriction, separate scrapbooks, saved memories, cassette deletion, Undo, deletion after reload, and phone drawer/page folds.
- Checked the narrow phone layout at 320 px and normal phone layout at 390 px; no horizontal page overflow at 320 px.
- Confirmed the two-page desktop spread at 1440 px. Verification screenshots are in `app/qa/`.
- ESLint could not run because an existing installed dependency is missing (`es-abstract/2024/AddEntriesFromIterable`). This is not a passing lint result.
- Real Supabase migration execution, invitation emails, real database RLS and live Vercel login still need verification after setup. The local mock is not evidence that those live services are connected.

The `app/scripts/auth-fixture.mjs` file is a local developer test service only. It is not used by the application and must never be configured as a production authentication provider.
