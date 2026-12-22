# AI Chatbot Architecture — Nexus Mentor

- UI: chat with persisted local history, typing indicator, code-block formatting, quick prompts.
- Context sent with each message: selected path, progress %, current topic, next topic, weak areas, completed topic count, recent history.
- Server route `app/api/mentor` builds a system prompt from that context and calls any OpenAI-compatible provider (`LLM_API_BASE_URL`, `LLM_API_KEY`, `LLM_MODEL`) — bring your own key, server-side only.
- Without a key, a deterministic local study-guidance fallback (`lib/logic.ts: mentorFallback`) generates daily plans, practice prompts, next-step and project/interview guidance from curriculum and progress data. It is labelled in the UI and in every reply; it never pretends to be a live LLM.
- Production hardening: streaming responses, rate limits, input caps (already applied), chat sessions persisted per user, evaluation of mentor answer quality.
