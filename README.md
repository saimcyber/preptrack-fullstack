# PrepTrack — Full-Stack Coding Interview Prep Tracker

**CS4032 Web Programming — Semester Project (Full-Stack Next.js Application)**

| | |
|---|---|
| Group | G20 |
| Topic | #28 — Coding Interview Prep Tracker (Education) |

| Member | Roll number |
|---|---|
| Saim Zaib | 24I-2023 |
| Abdullah Sajid | 24I-2101 |
| Muhammad Amish | 24I-2099 |

## About the app

PrepTrack helps students prepare for coding interviews. It started as our Assignment 3 frontend with mock data. In this project we replaced the mock data with a real MongoDB database (through Prisma), added API endpoints, login and logout, three roles, and a proxy that protects the private pages.

- **Students (USER)** browse 24 interview problems, mark them solved (saved in the database), see their progress and book mock interviews.
- **Admins (ADMIN)** add, edit and delete problems, see every booking, change booking status and assign an interviewer.
- **Interviewers (INTERVIEWER)** see only the mock interviews assigned to them, confirm or complete them and leave feedback. This is our third role (bonus).

## Tech stack

- Next.js 16 (App Router) + React 19 + TypeScript
- Tailwind CSS v4
- MongoDB Atlas + Prisma ORM 6
- Auth.js (next-auth v5) with the Credentials provider, JWT sessions and bcrypt password hashing
- Zod for input validation

## Setup

You need Node.js 20.9 or newer and a MongoDB Atlas database. Atlas works out of the box; a plain local MongoDB does not, because Prisma needs a replica set.

```bash
npm install
cp .env.example .env        # then fill in DATABASE_URL and AUTH_SECRET
npx prisma db push          # creates the collections and indexes (see note below)
npx prisma db seed          # adds test users, 8 topics, 24 problems, companies, bookings
npm run dev
```

Open http://localhost:3000. `npx prisma studio` opens the database in the browser.

> **Note about migrations:** The project brief asks for MongoDB and also for `prisma migrate dev`. Prisma Migrate does **not** support MongoDB (MongoDB has no SQL schema to migrate), so there is no `prisma/migrations` folder. For MongoDB the correct command is `npx prisma db push`. It syncs `prisma/schema.prisma` to the database, including the unique indexes.

### Environment variables (`.env.example`)

| Variable | What it is |
|---|---|
| `DATABASE_URL` | MongoDB Atlas connection string, including the database name `preptrack` |
| `AUTH_SECRET` | Random secret that signs the login cookie (`npx auth secret` makes one) |
| `AUTH_TRUST_HOST` | `true`, needed for `next start` and Vercel |

## Test logins

| Role | Email | Password |
|---|---|---|
| Admin | admin@test.com | Admin@123 |
| User | user@test.com | User@123 |
| User 2 (for ownership tests) | user2@test.com | User@123 |
| Interviewer | interviewer@test.com | Interviewer@123 |

## How the security works

1. **`proxy.ts`** is the first check. Before a page loads, it sends logged-out users from `/dashboard/*`, `/admin/*`, `/interviewer/*` and `/mock-interview` to `/login?callbackUrl=...`. It sends logged-in users away from `/login` and `/register` to their own dashboard, and it sends users with the wrong role to `/forbidden` (403).
2. **Every Server Component, Route Handler and Server Action checks the session and role again** with `getSessionUser()` from `lib/session.ts`. The proxy is never the only check.
3. **Ownership:** a booking is only returned to its owner, the assigned interviewer or an admin. Changing the ID in the URL shows a 404/403 instead of someone else's booking.
4. **Passwords** are hashed with bcrypt. API responses use Prisma `select`, so the password hash is never sent.
5. **Errors** use one JSON shape: `{ "error": "message" }`. Friendly `error.tsx` pages are shown instead of stack traces.

## Pages

| Route | Access | What it shows |
|---|---|---|
| `/` | Public | Home: stats, topics and featured problems from the database |
| `/about` | Public | About the app and the team |
| `/problems` | Public | All problems with search, topic/difficulty filters and sort |
| `/problems/[slug]` | Public | One problem: statement, examples, constraints, hints, mark solved |
| `/login`, `/register` | Logged out only | Login and register forms |
| `/forbidden` | Public | 403 page for the wrong role |
| `/dashboard` | Logged in | My progress (solved problems) and my bookings |
| `/dashboard/bookings/[id]` | Logged in, owner only | One of my bookings |
| `/mock-interview` | Logged in | Book a mock interview |
| `/admin` | Admin only | Admin dashboard: stats and problems table |
| `/admin/problems/new`, `/admin/problems/[id]/edit` | Admin only | Add or edit a problem |
| `/admin/bookings` | Admin only | All bookings, change status, assign interviewer |
| `/interviewer` | Interviewer only | Bookings assigned to me, confirm/complete, feedback |

## API endpoints

All responses are JSON. Errors are `{ "error": "..." }`. The status codes are 200/201 on success, 400 for invalid input, 401 when not logged in, 403 when the role or owner is wrong, 404 when the item is not found (or the id is invalid) and 500 for server errors.

| Method | Path | Auth | Role | Request body | Response |
|---|---|---|---|---|---|
| GET | `/api/problems?q=&topic=&difficulty=&page=&limit=` | No | Public | – | `{ problems, page, totalPages, total }` |
| POST | `/api/problems` | Yes | ADMIN | `{ slug, title, difficulty, summary, description, topicId, estimatedMinutes, hints[], constraints[], examples[] }` | `201` created problem |
| GET | `/api/problems/[id]` | No | Public | – | the problem with its topic and companies |
| PUT | `/api/problems/[id]` | Yes | ADMIN | same fields as POST | updated problem |
| DELETE | `/api/problems/[id]` | Yes | ADMIN | – | `{ message }` |
| GET | `/api/topics` | No | Public | – | list of topics with problem counts |
| GET | `/api/bookings` | Yes | Any | – | USER: own bookings, INTERVIEWER: assigned, ADMIN: all |
| POST | `/api/bookings` | Yes | USER | `{ topicId, date, timeSlot, level, notes? }` | `201` created booking |
| GET | `/api/bookings/[id]` | Yes | Owner / assigned interviewer / ADMIN | – | the booking |
| PATCH | `/api/bookings/[id]` | Yes | ADMIN or assigned INTERVIEWER (owner may only cancel) | `{ status, feedback? }` | updated booking |
| DELETE | `/api/bookings/[id]` | Yes | Owner or ADMIN | – | `{ message }` |
| GET | `/api/me/progress` | Yes | Any | – | `{ solvedCount, total, solved[] }` |
| GET/POST | `/api/auth/*` | – | – | – | Auth.js login/session endpoints |

## Server Actions

| Action | File | Who can run it |
|---|---|---|
| `registerUser`, `loginUser`, `logoutUser` | `lib/actions/auth.ts` | Anyone |
| `createProblem`, `updateProblem`, `deleteProblem`, `updateBookingAdmin` | `lib/actions/admin.ts` | ADMIN |
| `toggleSolved` | `lib/actions/progress.ts` | Logged in |
| `createBooking`, `cancelBooking` | `lib/actions/bookings.ts` | Logged in (owner) |
| `updateInterview` | `lib/actions/interviewer.ts` | Assigned INTERVIEWER |

## Database

The schema is in `prisma/schema.prisma` and the ERD is `docs/erd.png`. There are 6 models: User, Topic, Problem, Company, Solved and Booking.

- **One-to-many:** User → Bookings, Topic → Problems, Topic → Bookings
- **Many-to-many:** Problem ↔ Company, and User ↔ Problem through `Solved`

The seed script `prisma/seed.ts` uses our Assignment 3 mock data (`data/`) as input. It creates 4 users (one per role, plus a second user), 8 topics, 24 problems, the companies, solved records and 6 bookings.

## Folder structure

```
app/            pages, layouts, loading/error pages and app/api route handlers
components/     reusable components (server and client)
lib/            prisma client, session helpers, validation, server actions
prisma/         schema.prisma and seed.ts
data/           Assignment 3 mock data, now only used by the seed script
docs/           erd.png
auth.ts         Auth.js setup (Credentials provider)
auth.config.ts  shared Auth.js settings used by auth.ts and proxy.ts
proxy.ts        route protection (runs before pages load)
```

## Contributions

| Member | Work |
|---|---|
| Saim Zaib | Project setup and copy of A3, Prisma schema, `lib/prisma.ts`, seed script, Auth.js setup (`auth.ts`, `auth.config.ts`), register / login / logout with Server Actions, `proxy.ts`, Navbar with session, public pages reading from the database (home, about, problems, problem detail), error pages, 403 page, ERD, README, Vercel deployment |
| Abdullah Sajid | Problems API (`/api/problems`, `/api/problems/[id]`, `/api/topics`) with search, filters and pagination, the admin area (`/admin`, add/edit/delete problems, `/admin/bookings`), admin Server Actions, admin loading/error pages |
| Muhammad Amish | Solved progress saved in the database (`toggleSolved`), `/dashboard` and booking detail with ownership checks, mock interview booking with a Server Action, bookings API (`/api/bookings`, `/api/bookings/[id]`, `/api/me/progress`), interviewer area (`/interviewer`), dashboard loading/error pages |

## Links

- GitHub repository: https://github.com/saimcyber/preptrack-fullstack
- Video demo: _to be added (Google Drive, anyone with the link can view)_
- Live deployment (Vercel): https://preptrack-fullstack.vercel.app

## AI tools used

Claude was used for help. Every member did their own part and understands it well.
