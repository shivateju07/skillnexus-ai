import { allTopics, type CareerPath, type Topic } from "./curriculum";

export type Status = "not-started" | "in-progress" | "completed";

export interface Project {
  id: string; name: string; description: string; technologies: string;
  githubUrl: string; liveUrl: string; skills: string; completionDate: string;
}
export interface QuizAttempt {
  id: string; date: string; label: string; topicId?: string;
  score: number; total: number; weakTags: string[];
}
export interface ChatMsg { role: "user" | "mentor"; text: string; ts: number; mode?: string }

export interface UserData {
  progress: Record<string, Status>;
  notes: Record<string, string>;
  bookmarks: string[];
  difficult: string[];
  targets: Record<string, string>;
  timeLog: { date: string; minutes: number; topicId?: string }[];
  activity: { date: string; type: string }[];
  goals: { dailyMinutes: number; weeklyTopics: number };
  plan: Record<string, string[]>;
  attempts: QuizAttempt[];
  projects: Project[];
  chat: ChatMsg[];
  lastTopicId?: string;
}

export const emptyUserData = (): UserData => ({
  progress: {}, notes: {}, bookmarks: [], difficult: [], targets: {},
  timeLog: [], activity: [], goals: { dailyMinutes: 60, weeklyTopics: 5 },
  plan: {}, attempts: [], projects: [], chat: [],
});

export const todayKey = (d = new Date()) => d.toISOString().slice(0, 10);

export function topicProgress(topic: Topic, progress: Record<string, Status>) {
  const done = topic.subtopics.filter((s) => progress[s.id] === "completed").length;
  const started = topic.subtopics.filter((s) => progress[s.id] === "in-progress").length;
  return {
    done, started, total: topic.subtopics.length,
    pct: topic.subtopics.length ? Math.round((done / topic.subtopics.length) * 100) : 0,
    status: (done === topic.subtopics.length && done > 0 ? "completed" : done + started > 0 ? "in-progress" : "not-started") as Status,
  };
}

export function pathProgress(path: CareerPath, progress: Record<string, Status>) {
  const topics = allTopics(path);
  const totalSubs = topics.reduce((n, t) => n + t.subtopics.length, 0);
  const doneSubs = topics.reduce((n, t) => n + t.subtopics.filter((s) => progress[s.id] === "completed").length, 0);
  const completedTopics = topics.filter((t) => topicProgress(t, progress).status === "completed").length;
  const inProgressTopics = topics.filter((t) => topicProgress(t, progress).status === "in-progress").length;
  return {
    pct: totalSubs ? Math.round((doneSubs / totalSubs) * 100) : 0,
    doneSubs, totalSubs, completedTopics, inProgressTopics,
    remainingTopics: topics.length - completedTopics, totalTopics: topics.length,
  };
}

export function moduleProgress(moduleTopics: Topic[], progress: Record<string, Status>) {
  const total = moduleTopics.reduce((n, t) => n + t.subtopics.length, 0);
  const done = moduleTopics.reduce((n, t) => n + t.subtopics.filter((s) => progress[s.id] === "completed").length, 0);
  return total ? Math.round((done / total) * 100) : 0;
}

export function nextTopic(path: CareerPath, progress: Record<string, Status>): Topic | null {
  const topics = allTopics(path);
  return topics.find((t) => topicProgress(t, progress).status === "in-progress")
    ?? topics.find((t) => topicProgress(t, progress).status === "not-started")
    ?? null;
}

export function streakDays(data: UserData): number {
  const days = new Set(data.activity.map((a) => a.date));
  let streak = 0;
  const d = new Date();
  if (!days.has(todayKey(d))) d.setDate(d.getDate() - 1);
  while (days.has(todayKey(d))) { streak++; d.setDate(d.getDate() - 1); }
  return streak;
}

export function weeklyActivity(data: UserData) {
  const out: { label: string; minutes: number; date: string }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const key = todayKey(d);
    out.push({
      label: d.toLocaleDateString("en-GB", { weekday: "short" }),
      date: key,
      minutes: data.timeLog.filter((x) => x.date === key).reduce((n, x) => n + x.minutes, 0),
    });
  }
  return out;
}

export interface Readiness {
  total: number;
  components: { label: string; weight: number; pct: number; points: number; hint: string }[];
  weakAreas: string[];
  nextSteps: string[];
}

export function readiness(path: CareerPath, data: UserData): Readiness {
  const pp = pathProgress(path, data.progress);
  const quizPct = data.attempts.length
    ? Math.round((data.attempts.reduce((n, a) => n + a.score / Math.max(1, a.total), 0) / data.attempts.length) * 100)
    : 0;
  const projectPct = Math.min(100, data.projects.length * 25);
  const activeDays = new Set(
    data.activity.filter((a) => Date.now() - new Date(a.date).getTime() < 14 * 864e5).map((a) => a.date),
  ).size;
  const consistencyPct = Math.min(100, activeDays * 10);
  const prepTopics = allTopics(path).filter((t) => /dsa|algorithm|data structures|interview|problem-solving/i.test(t.name));
  const prepPct = prepTopics.length
    ? Math.round(prepTopics.reduce((n, t) => n + topicProgress(t, data.progress).pct, 0) / prepTopics.length)
    : pp.pct;

  const components = [
    { label: "Curriculum completion", weight: 35, pct: pp.pct, hint: "Complete subtopics in your selected path." },
    { label: "Assessment performance", weight: 25, pct: quizPct, hint: "Take module quizzes and topic checks." },
    { label: "Project evidence", weight: 20, pct: projectPct, hint: "Add up to four portfolio projects with links." },
    { label: "Study consistency", weight: 10, pct: consistencyPct, hint: "Be active on at least 10 of the last 14 days." },
    { label: "Interview / DSA preparation", weight: 10, pct: prepPct, hint: "Work through DSA and interview topics." },
  ].map((c) => ({ ...c, points: Math.round((c.pct / 100) * c.weight) }));

  const weak = new Set<string>();
  data.attempts.filter((a) => a.score / Math.max(1, a.total) < 0.6).forEach((a) => a.weakTags.forEach((w) => weak.add(w)));
  data.difficult.forEach((id) => {
    const t = allTopics(path).find((x) => x.id === id);
    if (t && topicProgress(t, data.progress).status !== "completed") weak.add(t.name);
  });

  const next = nextTopic(path, data.progress);
  const nextSteps: string[] = [];
  if (next) nextSteps.push(`Continue with “${next.name}” (${next.moduleTitle}).`);
  if (!data.attempts.length) nextSteps.push("Take your first topic check to establish an assessment baseline.");
  if (data.projects.length < 2) nextSteps.push("Build and add a small project that proves your current skills.");
  if (activeDays < 4) nextSteps.push("Set a daily study goal and log time to build consistency.");
  if (!nextSteps.length) nextSteps.push("Keep going: deepen projects and repeat assessments to raise scores.");

  return {
    total: components.reduce((n, c) => n + c.points, 0),
    components, weakAreas: [...weak].slice(0, 8), nextSteps,
  };
}

// ---------- Assessments ----------
export interface Question {
  q: string; options: string[]; answer: number; explanation: string; tag: string;
}

export const QUESTION_BANK: Question[] = [
  { q: "In Python, which type is immutable?", options: ["list", "dict", "tuple", "set"], answer: 2, explanation: "Tuples cannot be changed after creation; lists, dicts and sets are mutable.", tag: "Python" },
  { q: "What does a Python decorator do?", options: ["Deletes a function", "Wraps a function to extend its behaviour", "Compiles Python to C", "Creates a class"], answer: 1, explanation: "A decorator takes a function and returns a wrapped version with added behaviour.", tag: "Python" },
  { q: "Which Python structure gives average O(1) key lookup?", options: ["list", "dict", "tuple", "string"], answer: 1, explanation: "Dictionaries are hash maps, so average lookup is constant time.", tag: "Python" },
  { q: "What is the output type of a generator function call?", options: ["list", "iterator", "tuple", "None"], answer: 1, explanation: "Calling a function containing yield returns a generator iterator.", tag: "Python" },
  { q: "Which SQL join returns only matching rows from both tables?", options: ["LEFT JOIN", "RIGHT JOIN", "INNER JOIN", "CROSS JOIN"], answer: 2, explanation: "INNER JOIN keeps only rows that match the join condition in both tables.", tag: "SQL" },
  { q: "Which clause filters groups after GROUP BY?", options: ["WHERE", "HAVING", "ORDER BY", "LIMIT"], answer: 1, explanation: "HAVING filters aggregated groups; WHERE filters rows before grouping.", tag: "SQL" },
  { q: "What does an index mainly improve?", options: ["Insert speed", "Read/query speed", "Disk size", "Backup speed"], answer: 1, explanation: "Indexes speed up lookups at the cost of extra storage and slower writes.", tag: "SQL" },
  { q: "A window function differs from GROUP BY because it…", options: ["Deletes rows", "Keeps individual rows while computing over a window", "Only works on text", "Requires a join"], answer: 1, explanation: "Window functions compute across related rows without collapsing them.", tag: "SQL" },
  { q: "Overfitting means a model…", options: ["Is too simple", "Memorises training data and generalises poorly", "Trains too fast", "Has no features"], answer: 1, explanation: "Overfit models fit noise in training data and perform worse on new data.", tag: "Machine Learning" },
  { q: "Which metric suits imbalanced classification best?", options: ["Accuracy only", "Precision/recall or F1", "Mean squared error", "R-squared"], answer: 1, explanation: "Accuracy hides minority-class failure; precision, recall and F1 expose it.", tag: "Machine Learning" },
  { q: "Cross-validation is used to…", options: ["Speed up training", "Estimate generalisation more reliably", "Clean data", "Deploy models"], answer: 1, explanation: "Rotating validation folds gives a more reliable performance estimate.", tag: "Machine Learning" },
  { q: "Gradient descent updates parameters by…", options: ["Random guessing", "Moving opposite the gradient of the loss", "Copying the best model", "Increasing the loss"], answer: 1, explanation: "Parameters move in the direction that most reduces the loss.", tag: "Machine Learning" },
  { q: "Binary search requires the array to be…", options: ["Reversed", "Sorted", "Unique", "Small"], answer: 1, explanation: "Binary search halves a sorted search space, giving O(log n).", tag: "DSA" },
  { q: "Which structure is LIFO?", options: ["Queue", "Stack", "Heap", "Graph"], answer: 1, explanation: "Stacks are last-in, first-out.", tag: "DSA" },
  { q: "Average time complexity of hash map lookup?", options: ["O(n)", "O(log n)", "O(1)", "O(n log n)"], answer: 2, explanation: "Hash maps give average constant-time lookup.", tag: "DSA" },
  { q: "Dynamic programming applies when a problem has…", options: ["No subproblems", "Overlapping subproblems and optimal substructure", "Only one input", "Random output"], answer: 1, explanation: "DP stores subproblem results to avoid recomputation.", tag: "DSA" },
  { q: "In React, state updates should be treated as…", options: ["Synchronous mutations", "Immutable replacements that trigger re-render", "Global variables", "DOM edits"], answer: 1, explanation: "React re-renders when state is replaced, not mutated in place.", tag: "Web" },
  { q: "Which HTTP method is idempotent and replaces a resource?", options: ["POST", "PUT", "PATCH", "CONNECT"], answer: 1, explanation: "PUT replaces a resource and repeating it has the same effect.", tag: "Web" },
  { q: "TypeScript mainly adds…", options: ["A new runtime", "Static types checked at compile time", "Faster loops", "Built-in hosting"], answer: 1, explanation: "TypeScript types are checked during development and erased at runtime.", tag: "Web" },
  { q: "A REST API should be…", options: ["Stateful per client session on the server", "Stateless, resource-oriented", "Only XML", "One endpoint for everything"], answer: 1, explanation: "REST is stateless and models resources with standard HTTP methods.", tag: "Web" },
  { q: "In RAG, chunking is done to…", options: ["Make PDFs smaller", "Split documents into retrievable, embeddable pieces", "Encrypt data", "Train the LLM"], answer: 1, explanation: "Chunks are embedded and retrieved as relevant context for the model.", tag: "Generative AI" },
  { q: "Embeddings represent text as…", options: ["Compressed files", "Vectors capturing semantic similarity", "SQL rows", "Images"], answer: 1, explanation: "Nearby vectors have similar meaning, enabling semantic search.", tag: "Generative AI" },
  { q: "A system prompt primarily…", options: ["Sets the model's role and rules", "Stores user passwords", "Speeds up GPUs", "Replaces evaluation"], answer: 0, explanation: "System prompts define behaviour, constraints and output style.", tag: "Generative AI" },
  { q: "Hallucination in LLMs means…", options: ["Slow responses", "Confident but false output", "Long answers", "Refusing to answer"], answer: 1, explanation: "Hallucinations are plausible-sounding but incorrect generations; evaluation and grounding reduce them.", tag: "Generative AI" },
];

export function topicQuestions(topic: Topic): Question[] {
  const subs = topic.subtopics.map((s) => s.name);
  const pick = (arr: string[], i: number) => arr[i % arr.length];
  return [
    {
      q: `Which of these is a subtopic of “${topic.name}”?`,
      options: [pick(subs, 0), "Underwater basket weaving", "Astrology for engineers", "None of the above"],
      answer: 0, explanation: `“${pick(subs, 0)}” is part of ${topic.name}.`, tag: topic.name,
    },
    {
      q: `What is the best first step when starting “${topic.name}”?`,
      options: ["Skip to the hardest exercise", `Work through “${pick(subs, 0)}” and take notes`, "Memorise definitions only", "Wait until you feel ready"],
      answer: 1, explanation: "Start with the first subtopic, practise actively, and record notes.", tag: topic.name,
    },
    {
      q: `Which objective belongs to “${topic.name}”?`,
      options: [topic.objectives[0], "Avoid practising", "Never build anything", "Ignore mistakes"],
      answer: 0, explanation: topic.objectives[0], tag: topic.name,
    },
    {
      q: `How should you prove you understand “${topic.name}”?`,
      options: ["Only re-read notes", "Complete the practical exercise and explain it back", "Watch one video", "Skip the assessment"],
      answer: 1, explanation: topic.exercise, tag: topic.name,
    },
    {
      q: `Which subtopic should you revisit if “${topic.name}” feels difficult?`,
      options: [pick(subs, subs.length - 1), "A random unrelated topic", "Nothing — move on", "Only the title"],
      answer: 0, explanation: `Revisit “${pick(subs, subs.length - 1)}”, mark the topic difficult, and ask Nexus Mentor for a hint-first explanation.`, tag: topic.name,
    },
  ];
}

// ---------- Mentor fallback (clearly labelled, not a live LLM) ----------
export interface MentorContext {
  pathName: string; progressPct: number; currentTopic?: string;
  nextTopic?: string; weakAreas: string[]; completedTopics: number;
}

export function mentorFallback(message: string, ctx: MentorContext): string {
  const m = message.toLowerCase();
  const lines: string[] = [];
  if (/plan|today|daily|schedule|study/.test(m)) {
    lines.push(`Here is a focused plan for today on the ${ctx.pathName} path (you are ${ctx.progressPct}% through it):`);
    lines.push(`1. Warm up (10 min): review notes from your last topic.`);
    lines.push(`2. Main block (45 min): ${ctx.nextTopic ? `work on “${ctx.nextTopic}”` : "continue your current topic"}, completing at least two subtopics.`);
    lines.push(`3. Practice (20 min): do the topic's practical exercise without looking at notes.`);
    lines.push(`4. Check (10 min): take the topic quiz in Assessments and log your study time.`);
  } else if (/quiz|test|question|practice|exercise/.test(m)) {
    lines.push(`Practice prompt${ctx.currentTopic ? ` for “${ctx.currentTopic}”` : ""}:`);
    lines.push(`Explain the core idea in your own words, then write a tiny example that uses it. Try first — ask me for a hint before asking for the solution.`);
    lines.push(`When you are ready, take the matching topic check in Assessments so it feeds your readiness score.`);
  } else if (/next|recommend|should i|what now/.test(m)) {
    lines.push(ctx.nextTopic
      ? `Your next best step is “${ctx.nextTopic}”. It follows your completed work (${ctx.completedTopics} topics done) and keeps the ${ctx.pathName} sequence intact.`
      : `You have covered the visible sequence — deepen it with a project and repeat assessments to raise your scores.`);
    if (ctx.weakAreas.length) lines.push(`Also revisit weak areas: ${ctx.weakAreas.join(", ")}.`);
  } else if (/project|portfolio|build/.test(m)) {
    lines.push(`A strong portfolio project at your stage: build something small that uses your most recent completed topics, deploy it free (Vercel), and write a README explaining the problem, stack and what you learned.`);
    lines.push(`Add it in the Projects section with GitHub and live links — projects carry 20% of your readiness score.`);
  } else if (/interview|job|resume|cv/.test(m)) {
    lines.push(`For interviews: practise explaining each completed topic aloud, keep DSA/problem-solving warm, and prepare two project stories (problem, approach, result, lesson).`);
    lines.push(`Your readiness page shows exactly which component is holding your score back.`);
  } else {
    lines.push(`Let us break that down${ctx.currentTopic ? ` in the context of “${ctx.currentTopic}”` : ""}.`);
    lines.push(`Start from the definition, then a tiny concrete example, then the common mistake to avoid. Work through the subtopics in order and use the practical exercise to prove it.`);
    if (ctx.nextTopic) lines.push(`After that, your next topic is “${ctx.nextTopic}”.`);
    lines.push(`Tip: ask me for a “daily plan”, a “practice question”, or “what should I study next?” for structured guidance.`);
  }
  lines.push("");
  lines.push("— Local study-guidance mode (no LLM key configured). Add LLM_API_KEY in .env.local for live AI answers.");
  return lines.join("\n");
}
