# Testing Guide

```bash
npm run validate   # curriculum integrity, question bank, progress/readiness logic
npm run typecheck  # tsc --noEmit
npm run build      # Next.js production build
```

Manual smoke test:
1. Sign up → onboarding → pick a path → dashboard shows honest empty states.
2. Tracker: change subtopic statuses; verify topic/module/path percentages; add note, bookmark, difficult flag, target date; log time; filter and search.
3. Planner: set goals, add/remove planned topics.
4. Mentor: send messages with and without `LLM_API_KEY`; verify mode labelling.
5. Assessments: complete a topic check and a core quiz; verify scoring, explanations, history, weak areas.
6. Projects: add/edit/delete with validation errors for bad input.
7. Analytics: verify component points sum to the total and wording is honest.
8. Log out/in; confirm progress persists per account; test a second account for isolation.
