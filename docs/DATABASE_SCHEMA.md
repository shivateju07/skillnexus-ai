# Database Schema

Production design: `prisma/schema.prisma` (PostgreSQL).

Entities: User, UserProfile, CareerPath, Module, PathModule, Chapter, Topic, Subtopic, UserProgress, StudySession, LearningGoal, Bookmark, Note, Quiz, Question, AssessmentAttempt, Project, ChatSession, ChatMessage, Achievement, UserAchievement.

Key rules:
- `UserProgress` unique on `(userId, subtopicId)`; indexes on `(userId, status)` and `(userId, updatedAt)`.
- Curriculum tables are seeded/versioned separately from user data; shared topics are authored once and ordered per path via PathModule.
- Every user-owned query is scoped by the authenticated user id; enable row-level security in Supabase.
- Topic/module/path progress is derived from subtopic completion, never stored redundantly.
