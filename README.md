# SKILLNEXUS AI

An AI-powered career learning management platform for students, freshers and aspiring technology professionals. SKILLNEXUS AI turns a career goal into a guided system: detailed roadmaps, a subtopic learning tracker, daily study planning, an AI mentor, assessments, a project portfolio and transparent career-readiness analytics.

> **MVP status:** This repository is a working, portfolio-grade MVP. It runs fully in the browser with clearly labelled local demo auth and localStorage persistence. Production authentication, hosted database and live LLM answers are wired through configuration (Supabase / Cognito / bring-your-own LLM key) and documented — they are not faked.

## Problem statement

Learners drown in scattered tutorials with no sequence, no tracking and no proof of skill. SKILLNEXUS AI provides one structured path per career — Beginner → Intermediate → Advanced → Industry-ready — with every topic broken into subtopics, practice, assessment and projects.

## Features

- **Five career paths:** AI Engineer, Data Analyst, Software Engineer, Python Developer, Machine Learning Engineer — organised Level → Module → Topic → Subtopic.
- **Learning tracker:** subtopic status, derived progress, notes, bookmarks, difficult flags, target dates, time logging, search and filters, resume-next-topic, reset with confirmation.
- **Dashboard:** progress, streak, study time, weekly activity chart, skills in progress/mastered, upcoming tasks, achievements — all from real local activity, with honest empty states.
- **Study planner:** daily/weekly goals and a 7-day topic planner.
- **Nexus Mentor:** context-aware chat (path, current topic, progress, weak areas) with persisted history, typing indicator and code formatting. Live answers via any OpenAI-compatible LLM with your own server-side key; otherwise a clearly labelled local study-guidance fallback.
- **Assessments:** topic checks, module tests and a curated question bank (Python, SQL, ML, DSA, Web, Generative AI) with scoring, explanations, attempt history and weak-area detection.
- **Project portfolio:** add/edit/delete projects with technologies, GitHub/live URLs, skills and completion date, with validation.
- **Career readiness:** transparent weighted scoring (curriculum 35, assessments 25, projects 20, consistency 10, interview/DSA 10). Readiness is evidence of preparation, not a job guarantee.
- **Design:** premium dark navy/black theme, electric purple + neon cyan, glassmorphism, responsive, keyboard focus states, reduced-motion support.

## Screenshots

_Add screenshots here after first deployment (landing, dashboard, tracker, mentor, analytics)._

## Tech stack

- Next.js (App Router), React, TypeScript
- Tailwind CSS v4, Lucide icons, custom SVG/CSS charts and animations (Recharts/Framer Motion intentionally deferred in the MVP to keep the bundle lean)
- Supabase-ready client (`@supabase/supabase-js`, env-gated)
- Prisma schema for the production PostgreSQL design (`prisma/schema.prisma`)
- Mentor API route with OpenAI-compatible provider abstraction

## Architecture overview

```
app/            Routes: landing/app shell page + /api/mentor
components/     SkillNexusApp (landing, auth, dashboard, tracker, planner,
                mentor, assessments, projects, analytics, settings)
lib/            curriculum.ts (5 paths), logic.ts (progress, readiness,
                quizzes, mentor fallback), supabase.ts (env-gated client)
prisma/         Production database schema design
docs/           Full documentation set
scripts/        Validation script
```

Progress is stored per subtopic; topic/module/path percentages are always derived, never stored separately, so they cannot disagree.

## Running locally

```bash
npm install
npm run dev
# open http://localhost:3000
```

Create a local demo account, choose a career path, and start tracking. Data stays in your browser (localStorage), separately per local account.

## Environment setup

Copy `.env.example` to `.env.local`. Everything is optional for the MVP:

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Enable Supabase client |
| `LLM_API_BASE_URL` / `LLM_API_KEY` / `LLM_MODEL` | Live Nexus Mentor (server-side only) |
| `DATABASE_URL` | Production PostgreSQL for Prisma |

Never commit real secrets. The LLM key is only read in the server API route.

## Database setup (production)

1. Create a free Supabase project (PostgreSQL + Auth).
2. Apply `prisma/schema.prisma` with Prisma migrations, or create tables from `docs/DATABASE_SCHEMA.md`.
3. Enable row-level security so each user only accesses their own rows.
4. Replace local demo auth with Supabase Auth (email verification + Google) — see `docs/AUTHENTICATION_GUIDE.md`.

## Testing

```bash
npm run validate   # curriculum integrity + progress/analytics logic checks
npm run typecheck  # TypeScript
npm run build      # production build
```

## Free deployment (recommended: Vercel + Supabase, ₹0)

1. Push this repo to GitHub (free).
2. Import it into Vercel Hobby and deploy — Next.js needs no extra config.
3. Optionally create a Supabase free project and set the env vars in Vercel.
4. Optionally set `LLM_API_KEY` in Vercel for live mentor answers.

AWS Amplify is supported as an alternative (`amplify.yml`, `docs/AWS_AMPLIFY_DEPLOYMENT.md`), but Vercel + Supabase is the simpler ₹0 route. Note free-tier limits (e.g. Supabase free projects pause after inactivity; Vercel Hobby is for personal/non-commercial use).

## Future enhancements

- Supabase Auth + database persistence with row-level security
- Streaming mentor responses and conversation sessions in the database
- Richer curated content per topic and coding challenges with execution
- Certificates, leaderboards and cohort features
- Recharts/Framer Motion polish, PWA support, custom domain
