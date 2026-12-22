# SKILLNEXUS AI — Architecture and Implementation Roadmap

Date: 2026-12-22
Status: Phase 1 planning complete; build route awaiting owner confirmation.

## 1. Product decision

Build SKILLNEXUS AI as a portfolio-grade learning platform in validated phases, not as one unverifiable code dump. The first build should be a working MVP that a real student can use: five career paths, hierarchical curriculum, persistent progress tracking, dashboard, study planner, assessments, projects, career-readiness analytics, and a contextual mentor interface.

Production services that need the owner's accounts or secrets — AWS Cognito, a hosted PostgreSQL database, AWS Amplify deployment, GitHub repository creation, and a paid LLM API — are integrated through configuration and documented setup steps. They must not be faked or described as deployed until they actually are.

## 2. Recommended architecture

### Application

- Next.js App Router, React, TypeScript.
- Tailwind CSS for the design system; Lucide icons; Recharts for analytics; Framer Motion used sparingly for transitions and micro-interactions.
- Server Components for curriculum and marketing pages; Client Components for tracker, planner, mentor, quizzes and other interactive state.
- Route groups: `(marketing)`, `(auth)`, `(app)` with dashboard, paths, learn, mentor, assessments, projects, analytics and settings.
- REST-style route handlers under `app/api/` for mentor, progress, assessments, projects and profile operations.

### Data

- PostgreSQL with Prisma in production.
- Curriculum is versioned seed data, separated from user data. A canonical topic graph avoids duplicating shared topics such as Python, SQL and Git across paths, while path-specific module ordering preserves each career journey.
- User-owned records always carry `userId`; every query is scoped by the authenticated user.
- Progress is stored at subtopic level. Topic, chapter, module, path and dashboard percentages are derived from subtopic completion, never stored as independent conflicting values.

Core entities:

`User`, `UserProfile`, `CareerPath`, `PathModule`, `Module`, `Chapter`, `Topic`, `Subtopic`, `PathTopic`, `UserProgress`, `StudySession`, `LearningGoal`, `Bookmark`, `Note`, `Quiz`, `Question`, `AssessmentAttempt`, `Project`, `ChatSession`, `ChatMessage`, `Achievement`.

Important constraints and indexes:

- Unique `(userId, subtopicId)` on progress.
- Unique `(userId, topicId)` on bookmarks and notes, unless multiple notes are later required.
- Indexes on `(userId, status)`, `(userId, updatedAt)`, `(pathId, order)`, `(moduleId, order)` and `(topicId, order)`.
- Foreign keys with cascade only for user-owned dependent records; curriculum deletion is restricted.

### Curriculum strategy

- Seed all five paths from the master brief: AI Engineer, Data Analyst, Software Engineer, Python Developer and Machine Learning Engineer.
- Organise each path into levels (Beginner, Intermediate, Advanced, Industry-ready), modules, chapters, topics and subtopics.
- Every topic carries: summary, learning objectives, estimated minutes, difficulty, prerequisites, practical exercise, curated resource links, assessment prompt, optional mini-project and completion state derived from subtopics.
- Shared foundations are authored once and reused; path-specific depth is added as separate topics rather than copy-pasted variants.
- Content quality gate: no empty topics, no placeholder resources, no claim that checklist completion equals job readiness.

### Authentication and authorisation

- Production: Amazon Cognito via Amplify Auth, including sign-up, login, logout, forgot/reset password, email verification and Google federation.
- The server derives `userId` from the verified session on every request; client-supplied user IDs are never trusted.
- Local/demo mode, if used before AWS is configured, must be labelled clearly and must not be presented as production authentication.

### AI mentor

- `lib/ai/` contains a provider interface, prompt builder, context builder and streaming response handling.
- Mentor context includes selected path, current topic, completed and incomplete topics, recent assessment weaknesses, goals and conversation history.
- Provider and model are environment-configured; secrets stay server-side.
- Without an LLM key, the mentor UI can offer structured study guidance, generated practice prompts and next-topic recommendations, but it must not pretend to be a live LLM.
- Rate limits, input length limits, timeout handling and error states are required before public launch.

### Analytics and career readiness

Transparent, explainable scoring. Suggested weighting:

- Curriculum completion: 35%
- Assessment performance: 25%
- Project evidence: 20%
- Consistent study activity: 10%
- Interview/DSA preparation: 10%

The UI shows each component, weak areas and next actions. It describes readiness as evidence of preparation, not a guarantee of employment or eligibility.

### Design system

- Dark navy/black base, electric purple primary, neon cyan highlights, restrained gradients and glass panels.
- Premium SaaS layout: sidebar app shell, clear hierarchy, animated progress, charts, cards and micro-interactions.
- Responsive from mobile to desktop; visible focus states, keyboard navigation, sufficient contrast and `prefers-reduced-motion` support.
- Sample testimonials, if any, are labelled as sample content.

## 3. Deployment architecture

- GitHub repository connected to AWS Amplify Hosting.
- Amplify build configuration in `amplify.yml`; environment variables documented in `.env.example`.
- PostgreSQL hosted separately (for example RDS or another managed Postgres reachable from Amplify server routes), with migrations run as a controlled release step.
- Cognito user pool and identity configuration created in the owner's AWS account.
- No secrets in frontend code, repository history or documentation examples.

## 4. Phased delivery

### Phase 1 — Foundation

Project structure, design tokens, curriculum schema and seed strategy, database schema, environment template, documentation skeleton.

### Phase 2 — Public site and onboarding

Landing page, career-path catalogue, auth screens, onboarding and career selection, responsive app shell.

### Phase 3 — Learning core

All five curricula, hierarchy browser, topic detail, subtopic tracker, notes, bookmarks, filters, resume learning and accurate progress roll-ups.

### Phase 4 — Dashboard and planner

Progress visualisations, streaks, study sessions, daily/weekly goals, calendar/planner, achievements and recent activity.

### Phase 5 — Nexus Mentor

Context-aware chat UI, streaming provider integration, history, practice generation, hints, answer feedback and next-step recommendations.

### Phase 6 — Assessments, projects and readiness

Module quizzes, coding/conceptual prompts, scoring and feedback, project portfolio CRUD and transparent readiness analytics.

### Phase 7 — Production hardening

Cognito wiring, database persistence, API authorisation, tests, accessibility checks, performance and security review, Amplify configuration.

### Phase 8 — Release

Complete documentation, production build validation, GitHub repository preparation and Amplify deployment instructions. Actual deployment only after AWS access and explicit approval.

## 5. Usage-lean build recommendation

Because the owner is on a free Muse plan and wants to avoid wasting usage, build in this order:

1. Working MVP with the learning core, dashboard, tracker, assessments, projects, analytics and mentor interface.
2. Review the live product and fix the highest-value gaps.
3. Port/wire production auth, database and LLM provider.
4. Add documentation, tests and deployment configuration.
5. Deploy to GitHub/AWS only when accounts and secrets are ready.

This produces something demonstrable early, keeps the architecture production-oriented, and avoids spending the whole allowance on boilerplate before the core learning experience is validated.

## 6. Free deployment decision (checked 2026-12-22)

Recommended ₹0 portfolio stack:

- GitHub Free for the repository.
- Vercel Hobby for Next.js hosting on a personal, non-commercial project.
- Supabase Free for PostgreSQL and authentication, accepting the free-project pause after inactivity; or Neon Free for PostgreSQL if database behaviour is preferred over bundled auth.
- Nexus Mentor in bring-your-own-key mode, with a clearly labelled non-LLM study-guidance fallback when no key is configured. A hosted LLM API is the main potential running cost and must never use a key embedded in the repository.

AWS Amplify also has a $0 Basic plan with allowances, but it requires an AWS account and carries more billing/configuration complexity because related AWS services can incur charges. Keep Amplify/Cognito as an optional production path, not the default free deployment.
