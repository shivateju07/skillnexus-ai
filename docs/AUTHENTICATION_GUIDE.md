# Authentication Guide

## MVP (current)
Local demo auth stored in the browser: sign up, login, logout, local password reset, onboarding career selection, protected app views, per-account progress. Passwords are lightly hashed for demo purposes only — this is **not** production authentication and is labelled as such in the UI.

## Production option A — Supabase Auth (recommended free)
1. Create a Supabase project; enable Email auth with verification and Google provider.
2. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
3. Replace local account handling with `supabase.auth` sign-up/sign-in/session; derive `userId` server-side from the session.
4. Create tables from the Prisma schema and enable RLS policies `auth.uid() = user_id` on user-owned tables.

## Production option B — Amazon Cognito via Amplify
Create a Cognito user pool (email verification, Google federation), configure Amplify Auth, and verify tokens server-side. See AWS_AMPLIFY_DEPLOYMENT.md.
