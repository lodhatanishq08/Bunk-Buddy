# Live authentication repair — 6 October 2026

The Supabase Invite user and Reset password templates were saved in the live dashboard and reloaded to verify persistence.

- Setup links now use `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&amp;type=invite` (or `type=recovery`). This route already exists in the deployed application.
- Both templates now include the permanent `{{ .SiteURL }}/login` link.
- Removed the invitation template's hard-coded old deployment URL (`bunk-buddy-j86sw35c6-node-c821.vercel.app`) and default `ConfirmationURL` redirect, which the server-side app did not handle.
- Production is `https://bunk-buddy-delta.vercel.app`. Its login page was opened and verified to have username/password inputs and no demo credentials.
- Vercel currently serves commit `a3c1cf35fb6ef72774638ad496fd8e9649743643`.

Previously sent emails do not change. Existing invited users need a fresh recovery email from Supabase Authentication → Users; do not delete their accounts.

No real invitation or password-reset email was sent during this repair, and no user's password was changed. A fresh-email setup test is still needed to verify delivery and successful token redemption.

The additional local source changes (scanner-protection landing page, resend logic, sign-out after password creation and redirect to login) remain uncommitted and undeployed. Do not change the live templates to `/account/invitation` until that route is deployed. ACCOUNT-SETUP.md currently describes those pending changes.
