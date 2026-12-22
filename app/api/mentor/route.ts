import { NextResponse } from "next/server";
import { mentorFallback, type MentorContext } from "@/lib/logic";

/**
 * Nexus Mentor API.
 * Provider abstraction: any OpenAI-compatible chat-completions endpoint,
 * configured server-side via LLM_API_BASE_URL / LLM_API_KEY / LLM_MODEL
 * (bring your own key). Without a key, returns the clearly labelled
 * local study-guidance fallback. Secrets never reach the browser.
 */
export async function POST(req: Request) {
  let body: { message?: string; context?: MentorContext; history?: { role: string; text: string }[] };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const message = (body.message ?? "").toString().slice(0, 4000).trim();
  if (!message) return NextResponse.json({ error: "Message is required" }, { status: 400 });

  const ctx: MentorContext = body.context ?? {
    pathName: "AI Engineer", progressPct: 0, weakAreas: [], completedTopics: 0,
  };

  const apiKey = process.env.LLM_API_KEY;
  const base = (process.env.LLM_API_BASE_URL ?? "https://api.openai.com/v1").replace(/\/$/, "");
  const model = process.env.LLM_MODEL ?? "gpt-4o-mini";

  if (!apiKey) {
    return NextResponse.json({ reply: mentorFallback(message, ctx), mode: "local-guidance" });
  }

  const system = [
    "You are NEXUS MENTOR, a personal AI tutor and career mentor inside SKILLNEXUS AI.",
    `Student path: ${ctx.pathName}. Progress: ${ctx.progressPct}% (${ctx.completedTopics} topics completed).`,
    ctx.currentTopic ? `Current topic: ${ctx.currentTopic}.` : "",
    ctx.nextTopic ? `Next recommended topic: ${ctx.nextTopic}.` : "",
    ctx.weakAreas.length ? `Weak areas: ${ctx.weakAreas.join(", ")}.` : "",
    "Explain from beginner to advanced as needed. Give hints before solutions.",
    "Use code examples with fenced code blocks when helpful. Be concise, encouraging and specific.",
    "Never claim checklist completion makes the student job-ready.",
  ].filter(Boolean).join("\n");

  try {
    const res = await fetch(`${base}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: system },
          ...(body.history ?? []).slice(-10).map((h) => ({
            role: h.role === "user" ? "user" : "assistant",
            content: h.text.slice(0, 2000),
          })),
          { role: "user", content: message },
        ],
        temperature: 0.4,
      }),
      signal: AbortSignal.timeout(30000),
    });
    if (!res.ok) {
      return NextResponse.json({
        reply: mentorFallback(message, ctx),
        mode: "local-guidance",
        note: `Live LLM request failed (${res.status}); showing local guidance.`,
      });
    }
    const data = await res.json();
    const reply = data?.choices?.[0]?.message?.content;
    if (!reply) throw new Error("Empty LLM response");
    return NextResponse.json({ reply, mode: "llm" });
  } catch {
    return NextResponse.json({
      reply: mentorFallback(message, ctx),
      mode: "local-guidance",
      note: "Live LLM unavailable; showing local guidance.",
    });
  }
}
