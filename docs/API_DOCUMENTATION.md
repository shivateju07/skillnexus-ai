# API Documentation

## POST /api/mentor
Request JSON:
```json
{
  "message": "Explain Python decorators",
  "history": [{ "role": "user", "text": "..." }],
  "context": {
    "pathName": "AI Engineer", "progressPct": 12,
    "currentTopic": "Advanced Python", "nextTopic": "Data Structures",
    "weakAreas": ["SQL"], "completedTopics": 4
  }
}
```
Response JSON: `{ "reply": "...", "mode": "llm" | "local-guidance", "note?": "..." }`

- With `LLM_API_KEY` set, calls the configured OpenAI-compatible endpoint server-side.
- Without a key (or on provider failure), returns clearly labelled local study guidance.
- Errors: `400` for invalid JSON or empty message. Message length is capped; history is truncated.

Future production APIs (progress, assessments, projects) should be REST route handlers scoped by authenticated user id, mirroring the Prisma schema.
