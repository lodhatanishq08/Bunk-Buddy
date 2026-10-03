# Bunkbuddy

A personal workspace with Home, Tasks, Journal, Movies and Scrapbook. Attendance, Courses and Bunk Planner have been retired.

## Accounts and deployment

Start with [ACCOUNT-SETUP.md](../ACCOUNT-SETUP.md). It covers checking or creating Supabase, running the username migration, creating the owner account, invitation emails, and publishing through GitHub Desktop and Vercel.

The app uses separate username/password accounts through Supabase Auth. Demo login has been removed. Tasks, writing, movie shelves and scrapbook content remain local to each browser, separated by account ID. There is no cloud content sync yet.

## Run locally in PowerShell

Use a supported Node.js installation. From this folder, run one line at a time:

```powershell
npm.cmd install
npm.cmd run check:setup
npm.cmd run dev
```

Open http://localhost:3000 and keep the terminal open. Account login requires real Supabase settings in `.env.local`; use `.env.example` as a template. Do not commit secrets. The setup check does not inspect Vercel’s settings.

## Checks

```powershell
npm.cmd test
npm.cmd run build
npm.cmd run lint
```

The local developer service in `scripts/auth-fixture.mjs` is used only for isolated authentication UI tests. It is never used by the app by default and must not be configured on Vercel.

For production, Vercel’s repository root directory is `app`. Follow the setup guide before committing and pushing the authentication update.
