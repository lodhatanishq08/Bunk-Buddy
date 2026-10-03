# Bunkbuddy — Complete Project Handoff

**Prepared:** 21 September 2026  
**Updated:** 3 October 2026
**Scope:** Project decisions, requests, implementation, troubleshooting, and current state from the complete conversation. This is a structured handoff, not a verbatim chat transcript.

> **Current direction:** Attendance, Courses, and Bunk Planner have been retired completely from the active application. Their formulas, screenshots, and original requirements remain later in this document only as historical context. The current product is a private personal workspace containing Home, Tasks, Journal, Movies, and Scrapbook.

> **Latest implementation:** See [ACCOUNT-SETUP.md](ACCOUNT-SETUP.md) for the new Supabase username/password login, owner invitations, account-specific browser storage, phone scrapbook drawer/page folding and cassette deletion with Undo. Supabase connectivity is unverified, and the new changes have not been pushed or deployed. Demo credentials mentioned later are historical and have been removed from the current code.

## 1. What this project is

Bunkbuddy began as a private website for a student and a few friends to manually track attendance, calculate how many classes they could miss, and plan their days. It expanded into a personal space with movies, a minimalist journal, and a magical scrapbook. The user later removed the attendance-related product entirely and chose to continue with the personal workspace features.

The owner is new to frontend, backend, GitHub, and running a website. Instructions should be practical, beginner-friendly, and specific to Windows PowerShell.

**Current reality:** the user has deployed the previous version to Vercel. The latest code in `app` implements real Supabase accounts and has passed local tests with synthetic accounts. The real database migration, owner configuration and live deployment still require setup/verification. Content remains stored in the current browser under each account ID; cloud synchronization is not implemented.

## 2. Project locations — important

| Purpose | Path |
| --- | --- |
| **Latest active application** | `C:\Users\hp\OneDrive\Documents\ChatGPT\bunkbuddy\app` |
| Current Codex workspace and location of this handoff | `C:\Users\hp\OneDrive\Documents\ChatGPT\bunkbuddy` |
| Previous Desktop application, now superseded | `C:\Users\hp\OneDrive\Desktop\attendance-planner` |
| Earlier, stale project location | `C:\Users\hp\Documents\Codex\2026-09-12\new-chat\attendance-planner` |
| Generated artwork originals | `C:\Users\hp\.codex\generated_images\01a091c7-cf5b-7653-9dc5-792f3cc584f5` |

The latest application is now inside the current Codex workspace at `bunkbuddy\app`. Make future website changes there. The older Desktop copy is retained but does not contain the latest removals and redesign.

Usual local address: **http://localhost:3012**  
Login address: **http://localhost:3012/login**

These addresses work only while the local server is running. During the latest verification, the updated copy was previewed successfully on port 3013. Use port 3012 for normal use so existing browser-local data remains available.

## 3. Current application state — 23 September 2026

The current left navigation contains exactly:

- Home
- Tasks
- Journal
- Movies
- Scrapbook

Attendance, Courses, and Bunk Planner were removed from navigation, dashboard rendering, home shortcuts, saved dashboard state, calculation imports, source modules, and active tests. No live Supabase database tables were deleted; the old SQL schema remains legacy scaffolding and is not used by the current UI.

The non-scrapbook interface now uses an understated, more masculine visual direction:

- Charcoal and near-black page surfaces.
- Olive and muted brass accents.
- Warm neutral text and reduced decorative styling.
- Stronger typography, sharper corners, and restrained shadows.
- Darker movie genre palettes. Romance/romcom uses muted burgundy rather than bright pink.

The scrapbook was deliberately preserved. Its vintage leather book, pastel palette, fairies, botanical artwork, lotuses, stickers, page-fold animation, photo entries, captions, dates, profile details, backup, restore, and browser storage behavior were not redesigned.

The Home dashboard now points to Tasks, Journal, and Movies. Journal retains its minimalist daily writing experience. Movies retains cassette hover/popup interaction, horizontal scrolling, genre moods, personal ratings, notes, watch status, adding movies, and random selection.

### Latest verification

- TypeScript completed with no errors.
- The optimized Next.js production build completed successfully.
- All four scrapbook backup, restore, migration, and validation tests passed.
- Browser verification covered login, Home, Tasks/remaining navigation, Journal, Movies, the romance theme, and the preserved scrapbook cover.
- The temporary verified preview ran at `http://localhost:3013`.

### How to run the latest application

Stop any older server with **Ctrl+C**, then run:

```powershell
cd "C:\Users\hp\OneDrive\Documents\ChatGPT\bunkbuddy\app"
node node_modules/next/dist/bin/next start -p 3012
```

Alternatively, double-click:

`C:\Users\hp\OneDrive\Documents\ChatGPT\bunkbuddy\app\RUN-UPDATED-APP.cmd`

Keep the PowerShell or Command Prompt window open and visit `http://localhost:3012`. Browser storage is separated by origin and port, so using the familiar port 3012 is important for seeing data previously saved there.

Demo credentials remain:

- Email: `demo@bunkbuddy.test`
- Password: `BunkBuddy@123`

## 4. Original accepted plan — historical

The original plan called for:

- Next.js, TypeScript, Tailwind CSS, and Supabase.
- Attendance overview, course records, bunk planner, and daily tasks/reflections.
- Supabase email authentication and an owner-managed approved-email invitation list.
- Each user reading and editing only their own data.
- Separate course records with name, code, RTU/Lab/Training category, attended count, total count, and an editable target starting at 75%.
- Editable class-type targets starting at 75%.
- Manual attendance entry from the college portal.
- Task titles, notes, priorities, due dates, and completion status.
- One editable private reflection per calendar day.
- No reminders in the first release.
- A private GitHub repository managed with GitHub Desktop and small checkpoint commits.
- No GitHub extensions initially.
- GPT-5.6 Terra for ordinary coding and GPT-6 Astra for difficult debugging or large design changes.

The model names above record the accepted plan at the time; they are not a newly researched recommendation.

**Implementation difference:** the current UI uses custom CSS stylesheets. Tailwind is not listed in the inspected package dependencies.

## 5. College portal and attendance rules — retired historical context

Portal supplied by the user:

http://103.73.181.92:3535/auth/student/login

Attendance is copied manually. The app does not automate that portal or store college login credentials.

### Formulas supplied by the user

1. **Course percentage:** `(attended ÷ total) × 100`, rounded to one decimal.
2. **Class-type percentage:** average of the rounded course percentages within that class type, rounded to one decimal.
3. **Overall percentage:** average of populated class-type percentages, rounded to one decimal.

For example:

- Course: 80 attended out of 100 = 80%.
- Class type: `(83.9 + 78.6 + 60.0 + 87.9 + 79.3) ÷ 5 = 77.9%`.
- Overall: `(80 + 90 + 90) ÷ 3 = 86.7%`.

Overall attendance is **not** calculated by dividing all attended classes by all conducted classes. Class types receive equal weight in the final average regardless of their class counts. Empty class types are excluded.

The portal identifies categories from names/codes, including “lab” and “training.” The app stores an explicit category on each course. Theory and lab are separate course records.

### Historical screenshot data

The screenshots showed:

- Overall attendance: 71.5%.
- Classes attended: 124.
- Total classes: 189.
- Active courses: 10.
- RTU performance: 60.0%, with 38 present and 27 absent.
- Software Engineering Lab: 14/18 = 77.8%.
- 3CS2-01: 10/20 = 50.0%.
- Technical Communication: 8/14 = 57.1%.
- Software Engineering: 8/11 = 72.7%.
- Digital Electronics: displayed 60.0%.
- TRA SATKAAM: displayed 100.0%.

These were historical references, not a complete or current attendance dataset. Do not overwrite the user's newer records with these numbers. The app's sample data need not match these screenshots.

### Bunk planner

The user chooses one course. A projected missed class increases that course's total while leaving its attended count unchanged.

The implemented limit protects the **class-type target**, not necessarily the selected course's own target. The preview recalculates course, class-type, and overall percentages.

The calculation searches for the largest whole number of consecutive missed classes meeting the target. It can return an unbounded result when the other subjects keep that class-type average above target even as the selected course approaches zero percent. That is a mathematical result under this formula, not confirmation of college eligibility or permission to miss unlimited classes.

### Validation

Course entry checks include:

- Name and code required.
- Attended count must be a nonnegative whole number.
- Total count must be a positive whole number.
- Attended cannot exceed total.
- Course target must be above 0 and at most 100.

Historical implementation: `src/lib/attendance.ts`. This file was removed from the latest active application when the attendance product was retired.

## 6. UI evolution and preferences

The user disliked the original blue attendance-portal appearance and requested:

- A login screen first.
- A useful home dashboard after login, rather than opening directly on attendance.
- Navigation on the left.
- A warmer theme with more realistic visual depth.
- Separate sections that feel appropriate to their content.

The dashboard subsequently used warm cream, charcoal, olive, and terracotta styling, with a left sidebar and a home screen.

Current navigation includes Home, Attendance, Courses, Bunk planner, Tasks, Journal, Movies, and Scrapbook.

“Campus Compass” appears in older naming, the README, and a storage key. The current visible product name is Bunkbuddy.

## 7. Login and account status

### Shared test credentials

- Email: `demo@bunkbuddy.test`
- Password: `BunkBuddy@123`

These are intentionally visible demo credentials, not production account credentials.

### Implemented demo flow

- Login form submits to `/api/demo-session`.
- A signed, HTTP-only `bunkbuddy-demo` cookie gates the dashboard.
- The demo session expires after eight hours.
- Sign out clears the cookie.
- The signing key uses `DEMO_SESSION_SECRET` if configured, otherwise a process-generated value. A restart can therefore require signing in again.

### Supabase scaffolding

Existing files include browser/server clients, SQL schema, an admin page, an invitation form, and a server invitation action.

The schema defines profiles, approved emails, class-type targets, courses, tasks, and reflections. Row-level security policies are present for several user-owned records.

The invitation action checks that a Supabase-authenticated user is the owner, approves an email, and calls the Supabase invitation API.

**Still required:** complete the actual user authentication/registration flow, connect the dashboard to cloud data, and test invitation restrictions and cross-user isolation. The current dashboard entry point validates the demo cookie.

Do not assume that simply entering environment variables makes the current demo a fully private multi-user product. Movies and scrapbook also need their own cloud storage/data design.

## 8. Implemented personal sections

### Home and attendance

The home screen includes attendance/task summaries and shortcuts into planning and reflection. Attendance, courses, and bunk planning are implemented as dashboard panels.

### Tasks

Task functionality includes titles, notes, priority, optional due date, and completion status. The accepted first release has no reminders.

### Movies

The user first referenced a book website where items pop outward on hover, then requested cassettes instead of books.

The movie section now includes:

- VHS-style cassette cards with depth, reels, screws, and hover/focus animation.
- A horizontally scrolling shelf and directional controls.
- Movie search and filtering.
- Genre-dependent backgrounds, including romantic and thriller moods.
- Personal star ratings from 0 to 5; 0 represents unrated.
- Watch status and personal notes.
- Adding movies.
- Browser-local persistence.

The Romcom filter includes Romance; Thriller includes Mystery.

Sample films include Interstellar, Spirited Away, The Grand Budapest Hotel, La La Land, 3 Idiots, The Truman Show, Dune, Knives Out, Paddington, and Your Name.

### Journal

The user asked for a very minimalist space saying “What's on your mind?” with only one or two additional features.

Implemented:

- “What's on your mind?” heading.
- A writing area.
- A date selector.
- Browser save status.
- Separate entries by local calendar date.
- Migration of the older dashboard reflection into the journal when appropriate.

### Paintings / Art Studio

The user asked how to add a place for paintings. A dedicated painting gallery was not implemented or verified in this conversation. The scrapbook accepts pictures, but it is not a separate Art Studio.

## 9. Scrapbook — original request and implementation

The requested scrapbook was a vintage leather book with pastel colours, photos, writing underneath pictures, and a date on each entry.

The front pages were to contain name, birth date, phone number, and hobbies. Opening the book was to release fairies, flowers, and butterflies. Every page was to contain a lotus.

Implemented features include:

- A pastel leather-style cover, stitching, ribbon, and book shadows.
- Opening profile pages with optional personal details.
- An opening-page dedication/note.
- Dated memories with a title and longer story.
- Up to four pictures per memory, each with its own caption.
- JPG, PNG, and WebP input, with an 8 MB per-picture limit.
- A sticker drawer with categories and search.
- Adding, dragging, resizing, rotating, and removing stickers.
- Arrow-key movement of focused stickers.
- Page navigation and a memory selector.
- Browser storage through IndexedDB.
- JSON backup download and restore.
- Restore confirmation and backup validation.
- A reduced-motion alternative.

The current backup importer has a 150 MB file limit. The code also limits a book to 500 memories and a page to 100 placed stickers.

## 10. Latest scrapbook redesign

The user rejected the initial simplified stickers and supplied eight visual references featuring:

- Vintage storybook fairies.
- Botanical flowers and trailing greenery.
- Mushroom houses, woodland animals, and fairy ephemera.
- Ornate frames, birdcages, lantern trees, butterflies, and antique suns.
- Floral paper, bows, tapes, bookmarks, and seals.
- Detailed pink and red lotuses.
- A winding pink lotus vine against dark green.

The new request was to remove the old sticker collection, use those images as references, add folding page animation, and place the final reference's lotus vine on every page.

### Current replacement artwork

The active catalogue now contains **101 stickers**:

- 20 fairies.
- 20 lotuses.
- 20 enchanted-garden objects.
- 20 flowers/botanicals.
- 20 keepsakes, including tapes and bookmarks.
- 1 trailing pink lotus vine.

The 100 illustrated stickers are displayed as individual cells from **five transparent PNG sprite sheets**. The vine is a separate transparent PNG. There are not 101 standalone PNG files.

The active files are:

```text
public/stickers-v2/
  fairies.png
  lotuses.png
  garden.png
  botanicals.png
  keepsakes.png
  lotus-vine.png
```

The built-in image generation tool produced the reference-inspired artwork and removed backgrounds. All six active PNG files were checked for alpha transparency.

A woodland sheet was attempted but repeatedly retained a painted checkerboard. It was excluded from the active collection rather than shipped with that background.

The 120 older vector-style PNG files and their generation script were removed. The legacy sticker IDs remain only for compatibility: loading a book removes retired sticker placements while preserving the user's memories, photos, dates, captions, and new sticker placements.

### Page folds and lotus borders

Code now includes:

- Forward and backward folding animations.
- A visual copy of the outgoing page, including live form values.
- A moving crease/shadow and paper reverse side.
- Controls temporarily disabled during the turn.
- Timer cleanup on unmount.
- Immediate navigation when reduced motion is requested.
- The reference-derived lotus vine along each page's outer margin, replacing the small footer lotus.

The animation was integrated and type-checked, but final visual/interaction verification of the latest folding update was interrupted. Do not claim that a full final browser QA pass has been completed.

Artwork prompts and implementation notes are recorded in `scripts/scrapbook-artwork.md`.

## 11. Where data is stored

| Area | Storage |
| --- | --- |
| Attendance, targets, tasks, legacy reflection | localStorage: `campus-compass-demo-v1` |
| Movies | localStorage: `bunkbuddy-movies-v1` |
| Journal | localStorage: `bunkbuddy-journal-v1` |
| Scrapbook | IndexedDB database `bunkbuddy-scrapbook`, store `books`, key `personal` |
| Login | HTTP-only `bunkbuddy-demo` cookie |

This is browser-local demo storage, not cloud synchronization or separate per-person storage within one browser.

Browser data is associated with the origin. Changing from localhost:3012 to localhost:3000, a network-IP URL, another browser, or another browser profile can show a different empty store even though the old data still exists at its original origin.

Scrapbook backup exports its profile, memories, pictures, captions, and placements. It does not back up attendance, tasks, movies, or the journal.

## 12. Technology and files

Inspected package declarations:

- Next.js: `^16.3.5`.
- React and React DOM: `^19.0.0`.
- TypeScript: `^5.0.0`.
- Supabase SSR: `^0.7.0`.
- Supabase JS: `^2.49.4`.
- ESLint: `^9.39.5`.
- eslint-config-next: `^16.3.5`.

Next.js 16.3.5 was reported by earlier server/build output. The user reported Node v24.21.0 and npm 11.19.0 during setup.

Important paths below are relative to the actual application folder:

| File | Purpose |
| --- | --- |
| `src/app/page.tsx` | Dashboard authentication gate |
| `src/app/dashboard.tsx` | Current sidebar, Home, and Tasks; routes to Journal, Movies, and Scrapbook |
| `src/app/login/page.tsx` | Demo login page |
| `src/app/api/demo-session/route.ts` | Login/sign-out endpoint |
| `src/lib/demo-session.ts` | Signed demo session |
| `src/lib/attendance.ts` | Retired and removed from the latest app; existed in the earlier attendance version |
| `src/lib/attendance.test.ts` | Retired and removed from the latest app |
| `src/app/fieldwork.css` | Current charcoal, olive, brass, and warm-neutral styling outside Scrapbook |
| `src/app/movies.tsx` | Movie collection |
| `src/app/journal.tsx` | Minimal daily journal |
| `src/app/scrapbook.tsx` | Scrapbook UI and interactions |
| `src/lib/scrapbook.ts` | IndexedDB storage and backup validation |
| `src/lib/scrapbook.test.ts` | Backup and migration tests |
| `src/app/vintage-sticker.tsx` | Individual sprite-sheet sticker rendering |
| `src/lib/stickers.json` | Active sticker catalogue |
| `src/lib/legacy-sticker-ids.json` | Retired artwork compatibility |
| `src/app/scrapbook-vintage.css` | New artwork layout, vine borders, page folds |
| `src/app/layout.tsx` | Shared metadata and stylesheet imports |
| `src/app/actions/invitations.ts` | Supabase owner invitation action |
| `supabase/schema.sql` | Database schema and security scaffolding |

Other stylesheets include globals.css, studio.css, movies.css, tapes-journal.css, and scrapbook.css.

The project AGENTS.md says to read the relevant installed Next.js documentation under `node_modules/next/dist/docs/` before changing Next-specific implementation.

## 13. Running the website in PowerShell

Run each line separately. Do not paste multiple commands together without line breaks.

### Run the existing production build

```powershell
cd "C:\Users\hp\OneDrive\Documents\ChatGPT\bunkbuddy\app"
node node_modules/next/dist/bin/next start -p 3012
```

Then open:

http://localhost:3012/login

Keep the terminal running. Closing it or stopping the process can stop the website.

### Development mode

```powershell
cd "C:\Users\hp\OneDrive\Documents\ChatGPT\bunkbuddy\app"
node node_modules/next/dist/bin/next dev -p 3012
```

Development mode normally updates as source files change. It previously hit an access-denied error creating/acquiring a lockfile; production mode was used successfully as a workaround.

### Build after code changes

Stop the current server with Ctrl+C in its own terminal before rebuilding/restarting:

```powershell
cd "C:\Users\hp\OneDrive\Documents\ChatGPT\bunkbuddy\app"
node node_modules/next/dist/bin/next build
node node_modules/next/dist/bin/next start -p 3012
```

Production mode serves the built version. It does not automatically rebuild when source files change.

### npm and installation

PowerShell blocked `npm.ps1` under the user's execution policy. Calling `npm.cmd` worked without changing that policy:

```powershell
node --version
npm.cmd --version
```

If a dependency install is actually needed, use the project's package-lock.json and npm. Do not reinstall dependencies just to start an already working app.

```powershell
npm.cmd ci
```

Earlier npm installation failed with dependency-resolution conflicts. Avoid treating `--force` or `--legacy-peer-deps` as the default fix.

## 14. Troubleshooting history

| Symptom | Finding / outcome |
| --- | --- |
| `pnpm` and `node` not recognized | Node was initially unavailable on PATH; the user later installed Node successfully. |
| `npm.ps1 cannot be loaded` | PowerShell execution policy blocked the script; `npm.cmd` worked. |
| npm `ERESOLVE` | Dependency conflict involving ESLint-related packages during installation. |
| Long-path errors deleting node_modules | Manual recursive cleanup encountered nested pnpm paths. Avoid repeating broad deletion attempts. |
| Next could not find `app` or `pages` | An earlier project copy/root was incomplete or incorrectly selected. Use the current `bunkbuddy\app` folder. |
| Warning about `C:\Users\hp\package-lock.json` | Next detected a lockfile outside the current repository. |
| Browser connection refused on port 3012 | No server was listening. |
| Restarting development mode failed | Next reported access denied while creating/acquiring a lockfile. Exact underlying permission cause was not resolved. |
| Production restart | `next start -p 3012` succeeded; TCP connectivity and HTTP 200 for /login were verified. |
| Old in-app error tab would not reload through automation | A fresh tab loaded the working login page. |
| Backup download event timed out in browser automation | The JSON file was nevertheless found in Downloads and inspected successfully. |

The earlier statement “the code is fine” meant the server outage did not require a source-code change to restore /login. It does not establish that every feature has passed final QA.

## 15. Tests and verification performed

Historical successful checks:

- Production builds completed for earlier UI/scrapbook versions.
- TypeScript checks passed after the new sticker renderer and folding logic were integrated.
- Nine tests passed after adding the retired-sticker migration test.
- All six active replacement artwork files had PNG alpha channels.
- The initial scrapbook was tested for photo upload, caption saving, sticker keyboard movement, and persistence when leaving/reopening the section.
- The original scrapbook cover was checked at a 390-pixel phone viewport.
- The earlier desktop spread was checked at a 1440-pixel viewport without horizontal overflow.
- Backup download produced a valid JSON file.
- Temporary test name and memory were cleared before the later redesign.
- Movies and journal received earlier browser checks for ratings/filtering and date-specific persistence.
- The final server recovery produced a successful /login response and a visibly rendered login page.

Limitations:

- Latest vintage artwork/page-fold visual QA is not fully recorded as completed.
- The last build command after migration tests showed successful compilation and reached TypeScript; its final tool session result was later unavailable. A production build existed and subsequently served /login.
- ESLint had previously failed because an existing dependency was missing. No later successful lint result is established.
- Supabase invitation registration and cross-user access isolation were not tested end to end.
- No public deployment was completed.

### Useful verification commands

```powershell
cd "C:\Users\hp\OneDrive\Documents\ChatGPT\bunkbuddy\app"
node node_modules/typescript/bin/tsc --noEmit
node --experimental-strip-types --test src/lib/scrapbook.test.ts
node node_modules/next/dist/bin/next build
```

The current `npm test` script runs `src/lib/scrapbook.test.ts`. The retired attendance test and calculation module have been removed from the latest application copy.

## 16. GitHub status

The accepted workflow was GitHub Desktop with a private repository and small commits.

As inspected on 21 September 2026:

- The application files were listed as untracked in Git status.
- `git remote -v` returned no configured remote.
- A published GitHub repository or saved commit history is not established.

Suggested first steps when ready:

1. Select `C:\Users\hp\OneDrive\Documents\ChatGPT\bunkbuddy` in GitHub Desktop.
2. Review the files and make a first checkpoint commit.
3. Exclude node_modules, build output, local secrets, and private user backups.
4. Publish with the private repository option selected.
5. Make small commits for future changes.

No GitHub extension is required for this workflow.

## 17. Supabase environment template

The inspected .env.example contains these variable names:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Use a local .env.local file for real values and align APP_URL with the actual origin. Keep the service-role key server-side and out of Git. No real secret values were included in this handoff.

Configuring these variables and applying schema.sql are preparatory steps; the missing app integration and security tests still need completion.

## 18. Remaining work and next priorities

1. Run the latest application on port 3012 and confirm that the user’s existing browser-local scrapbook, journal, movies, and tasks appear there.
2. Finish a detailed scrapbook QA pass: inspect sprite boundaries, vine placement, both page-fold directions, mobile behaviour, keyboard access, and reduced motion.
3. Test backup restore with realistic pictures and existing books, including retired sticker migration.
4. Resolve the development lockfile permission issue only if ongoing hot-reload development requires it; production build/start already works.
5. Connect real Supabase sign-in, invitation acceptance, and user-owned data if multi-user access is still wanted.
6. Add and verify cloud persistence for tasks, movies, journal, scrapbook metadata, and uploaded pictures.
7. Test that unapproved users cannot register and that one user cannot access another user's data.
8. Set up Git commits and a private GitHub remote.
9. Implement a separate painting gallery if the user still wants that distinct section.
10. Choose and configure hosting when the user requests an online site for friends.

## 19. Instructions for continuing in another chat

> Continue the current Bunkbuddy project at C:\Users\hp\OneDrive\Documents\ChatGPT\bunkbuddy\app. Read BUNKBUDDY_COMPLETE_HANDOFF.md before making changes and inspect the current files. Attendance, Courses, and Bunk Planner were deliberately removed and must not be restored unless the user explicitly requests them. The active local demo contains Home, Tasks, Movies, a minimalist Journal, and a Scrapbook. The everyday UI uses a charcoal, olive, brass, and warm-neutral theme; keep the scrapbook’s vintage pastel design separate and unchanged unless the user asks. The scrapbook uses 101 vintage stickers from five transparent PNG atlases plus a separate lotus vine, and includes forward/backward page folds. Preserve browser-local user data. Real Supabase multi-user functionality and GitHub publishing remain unfinished. Prefer clear, beginner-friendly Windows PowerShell instructions and use npm.cmd when needed.
