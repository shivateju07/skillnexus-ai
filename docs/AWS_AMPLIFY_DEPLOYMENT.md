# AWS Amplify Deployment (optional alternative)

Recommended free deployment is Vercel + Supabase (see README). Amplify is supported for teams preferring AWS:

1. Push the repo to GitHub and connect it in AWS Amplify Hosting. `amplify.yml` in the repo root defines the build.
2. Set environment variables in Amplify (Supabase or Cognito config, `LLM_API_KEY`, `DATABASE_URL`).
3. For auth, create an Amazon Cognito user pool with email verification and Google federation; wire Amplify Auth per AUTHENTICATION_GUIDE.md.
4. For data, use RDS PostgreSQL or Aurora Serverless with the Prisma schema; run migrations as a controlled release step.
5. Watch billing: Amplify has a $0 Basic plan with allowances, but related AWS services can incur charges. Set AWS Budgets alerts before deploying.

Nothing in this repo has been deployed to AWS; these are instructions only.
