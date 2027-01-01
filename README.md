# BODA FITNESS

An Arabic-first fitness and nutrition site: a library of explained exercises, diet plans, training
programs, articles and a calorie calculator, with an English toggle and an admin panel that runs from
a phone. It installs as a PWA.

**Live site:** https://boda-fitness.vercel.app

منصة رياضية وتغذية عربية بالكامل: مكتبة تمارين مشروحة، أنظمة غذائية بوجباتها وسعراتها، جداول تدريب،
مقالات، وحاسبة احتياج. كل صفحة موجودة بالعربي مع تبديل للإنجليزي، ولوحة إدارة كاملة.

![Home](docs/screenshots/01-home.png)

## What it does

- **Exercise library, 36 exercises.** Every exercise has its own page: start position, steps,
  breathing, common mistakes, injury prevention, a beginner version, alternatives, the muscles
  worked, and sets/reps/rest. The list page filters by muscle group, level, place (home or gym) and
  equipment, and has search.
- **8 diet plans.** Each plan carries its meals, per-meal calories and totals, and is written as
  education rather than a personal prescription.
- **7 training programs.** Day-by-day items, with the exercises linked to their library pages.
- **10 articles** on training and nutrition, plus 12 fat-loss workout posters and an image library.
- **Calorie calculator.** Mifflin-St Jeor BMR, activity factor, TDEE, a goal adjustment, a macro
  split and a per-meal split, with the chosen plan's numbers applied in place.
- **Accounts.** Register, log in, reset a password, save favourites, log activity, get notifications,
  and a dashboard with a 7-day activity chart and targets computed from the profile.
- **Admin panel** at `/admin`. One config-driven CRUD covers every entity (exercises, diets, programs,
  articles, videos, categories, messages, settings), including image and video upload.
- **Arabic RTL by default**, English on a cookie switch, light/dark theme, and a PWA (manifest,
  service worker, offline fallback, install prompt).

![Exercises](docs/screenshots/02-exercises.png)
![Exercise page](docs/screenshots/03-exercise-detail.png)
![Diet plans](docs/screenshots/05-diets.png)
![Calculator](docs/screenshots/04-calculator.png)

## Stack

| Layer | What I used |
| --- | --- |
| Framework | Next.js 15 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS 3, Cairo + Inter via `next/font`, custom design tokens |
| Database | PostgreSQL with Prisma 6 (19 models) |
| Auth | My own: scrypt password hashes, random session tokens stored as SHA-256 hashes, httpOnly cookie |
| Media | Uploaded files stored in Postgres and streamed from `/api/media-file/[id]` |
| PWA | `public/manifest.webmanifest` and `public/sw.js` (cache-first images, offline navigation fallback) |

## Run it locally

You need Node 20+ (tested on Node 22) and a PostgreSQL database (Neon, Supabase or a local one).

```bash
npm install
cp .env.example .env      # then set DATABASE_URL and ADMIN_EMAIL / ADMIN_PASSWORD
npx prisma generate
npx prisma db push        # creates the tables
node prisma/seed.mjs      # loads the content and creates the admin account
npm run dev               # http://localhost:3000
```

Production: `npm run build && npm start`.

Environment variables are documented in `.env.example`. Nothing in the repo is a real secret.

## Training sessions (new)

- **Start a session from a program day.** Every non-rest day on a program page has «ابدأ التمرين».
  The session screen shows one exercise at a time with a checkbox per set, a rest timer you can start,
  pause, add 15 seconds to or skip, and next/previous between exercises.
- **It survives a reload.** The checked sets are saved to the server as you tap (plus a `sendBeacon` on
  tab hide), so closing the tab, locking the phone or reloading returns to the same place. An unfinished
  session shows as «كمّل التمرين» on the dashboard and on the program day.
- **Finishing writes a real record.** `WorkoutSession` keeps the user, the program, the day, a snapshot
  of the exercises, which sets were completed, the start and finish time and the duration. It also writes
  an `Activity` row of kind `training`, the same kind the dashboard already reads, so the weekly minutes
  chart moves with no extra wiring.
- **Activity history** under the chart: date, type, minutes, the session note, and a delete button per row.

## Email (placeholder, not wired)

Password reset and signup verification are hooked but send nothing: the sending account has to be created
by the site owner. See `docs/email-setup.md` and `src/lib/email.ts`. Signup is not gated on verification,
so accounts behave exactly as before.

## Where the content lives

`content/*.json` holds the exercises, diets, programs and articles, and `prisma/seed.mjs` reads those
files and writes them to the database. The seed upserts by slug, so running it again updates instead of
duplicating. Editing content means editing the JSON (or the admin panel) and re-running the seed.

Exercise photographs on the live site are stored in the database, so a fresh clone seeds the exercise
pages with the generated SVG artwork instead. That is expected, not a bug.

## What I built

Everything in this repo:

- The Prisma schema for the whole domain (exercises, diet plans and meals, programs and their days and
  items, articles, videos, media, favourites, activity, notifications, messages, settings).
- The content pipeline: JSON content files plus an idempotent seed script.
- Every page in `src/app`, the RTL Arabic layout, the bilingual `i18n` layer, the theme switch and the
  PWA.
- The exercise page layout that turns one record into start position, steps, breathing, mistakes,
  safety, alternatives and muscles.
- The calorie calculator and the meal-splitting logic in `src/lib/nutrition.ts`.
- The auth layer (`src/lib/password.ts`, `src/lib/session.ts`) with scrypt and hashed session tokens.
- The config-driven admin panel: adding a field to an entity is a change in `src/lib/admin-config.ts`,
  and the list, form and server action follow it.
- The media pipeline: upload into the `Media` table, stream back through a route handler.

## Notes

- The nutrition and training content is educational. The site carries a medical disclaimer page and
  says plainly that a personal plan needs a qualified nutritionist or doctor.
- Image sources are listed in `content/credits.json`.
