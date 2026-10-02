# Bunkbuddy update — 21 September 2026

The updated application is in `app` beside this file. The Desktop application was outside this task's writable workspace and has not been modified.

## Changes

- Removed Attendance, Courses, and Bunk Planner from navigation, Home shortcuts, dashboard state, and application calculation code.
- Home now links to Tasks, Journal, and Movies.
- Changed login and everyday workspace to charcoal, olive, brass, and warm neutral colors with stronger typography and simpler corners.
- Kept movie genre themes, using darker muted colors, including burgundy for romance.
- Preserved scrapbook code, artwork, storage, and styles.
- Existing tasks and legacy journal text are read from the original browser storage key; obsolete attendance fields are no longer saved.

## Run with your existing browser data

1. Stop the old server in its PowerShell window with Ctrl+C.
2. Double-click `app/RUN-UPDATED-APP.cmd`, or run:

```powershell
cd "C:\Users\hp\OneDrive\Documents\ChatGPT\bunkbuddy\app"
node node_modules/next/dist/bin/next start -p 3012
```

3. Open http://localhost:3012 in the same browser you previously used. Keep the terminal open.

The temporary preview uses http://localhost:3013. Browser storage is separate for each port, so this preview will not show memories saved on port 3012. This does not mean they were deleted.

Demo login: `demo@bunkbuddy.test` / `BunkBuddy@123`.

## Verification

- Production build and TypeScript passed.
- Four scrapbook backup/validation tests passed.
- Browser checked login, the remaining navigation, Home, Journal, Movies, romance theme, and original scrapbook cover.
- No live Supabase database tables were deleted. Existing cloud schema is legacy scaffolding; these removed features are no longer part of the application UI or calculations.
