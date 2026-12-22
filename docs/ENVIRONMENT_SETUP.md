# Environment Setup

Requirements: Node.js 20+ and npm.

```bash
npm install
cp .env.example .env.local   # optional; MVP runs without it
npm run dev
```

Variables (all optional in MVP):
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Supabase client.
- `LLM_API_BASE_URL` (default `https://api.openai.com/v1`), `LLM_API_KEY`, `LLM_MODEL` (default `gpt-4o-mini`) — live Nexus Mentor, server-side only.
- `DATABASE_URL` — production PostgreSQL for Prisma.

Never commit `.env.local` or real secrets; `.gitignore` already excludes them.
