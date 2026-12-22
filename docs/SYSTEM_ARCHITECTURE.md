# System Architecture

- **Frontend:** Next.js App Router + React + TypeScript, Tailwind CSS v4, Lucide icons, custom SVG/CSS charts.
- **App structure:** `app/page.tsx` renders `components/SkillNexusApp.tsx` (landing, auth, shell and all views). Curriculum data lives in `lib/curriculum.ts`; domain logic (progress, readiness, quizzes, mentor fallback) in `lib/logic.ts`.
- **State (MVP):** localStorage store keyed per local account. Progress is stored per subtopic; all percentages are derived.
- **API:** `app/api/mentor` — provider abstraction for any OpenAI-compatible LLM via env vars; labelled local fallback without a key.
- **Production:** Supabase (Postgres + Auth, RLS) or AWS Cognito + RDS; Prisma schema in `prisma/schema.prisma`; deploy on Vercel (recommended free) or AWS Amplify.
