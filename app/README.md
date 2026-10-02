# Campus Compass

A private student dashboard for attendance, bunk planning, daily tasks, and reflections.

## Start locally

1. Install Node.js 24 LTS with npm available in your terminal.
2. From this folder, run `npm install` and then `npm run dev`.
3. Open `http://localhost:3000`.

The dashboard runs in demo mode first and stores your changes in this browser. Use **Restore demo data** to reset it.

Use npm and commit `package-lock.json` to keep dependency installs consistent. Run `npm audit`, `npm run lint`, `npm test`, and `npm run build` to verify changes. For a reproducible reinstall, use `npm ci`; there is no need to manually delete `node_modules`.

## Attendance rules

- Course percentage = `(classes attended / total classes) × 100`, rounded to one decimal.
- Class-type percentage = average of its course percentages, rounded to one decimal.
- Overall percentage = average of populated RTU, Lab, and Training percentages, rounded to one decimal.
- The bunk planner changes one selected course at a time and keeps that course's class-type average at or above its class-type target.

## Enable private accounts and cloud data

1. Create a Supabase project and copy `.env.example` to `.env.local`.
2. Add the project URL, publishable key, service-role key, and app URL. Never expose the service-role key in browser code or commit `.env.local`.
3. Run `supabase/schema.sql` in the Supabase SQL Editor.
4. Use server-side owner actions to add approved email addresses and send invitation emails. The schema keeps every course, task, target, and reflection private through row-level security.

## GitHub workflow

Use GitHub Desktop: **File → Add Local Repository**, select this folder, then **Publish repository** with **Keep this code private** selected. Make focused commits such as `add attendance calculations`, `build dashboard`, and `add Supabase schema`.

No GitHub extensions are required for the first version.
