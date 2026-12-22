# Requirements

## Functional
- Five complete career curricula, Level → Module → Topic → Subtopic, every topic with summary, objectives, time estimate, difficulty, prerequisites, exercise, resources, assessment and mini-project where applicable.
- Auth: sign up, login, logout, password reset, onboarding path selection, protected views, profile/settings, independent progress per account. (MVP: local demo; production: Supabase/Cognito with email verification and Google.)
- Tracker: subtopic status, derived progress, notes, bookmarks, difficult flags, target dates, time logging, filters, search, resume, reset with confirmation.
- Dashboard, planner, mentor chat with context and history, assessments with feedback and weak areas, project CRUD with validation, transparent readiness analytics.

## Non-functional
- Responsive, accessible (labels, focus states, reduced motion), premium dark design.
- No secrets in frontend code; LLM key server-side only.
- Honest empty states; no fake analytics; readiness never presented as a job guarantee.
