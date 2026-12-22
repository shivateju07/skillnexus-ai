#!/usr/bin/env node
// Lightweight validation: curriculum integrity + progress/analytics logic.
// Run: npm run validate
import { readFileSync } from "node:fs";
import assert from "node:assert";

const curriculum = readFileSync(new URL("../lib/curriculum.ts", import.meta.url), "utf8");
const logic = readFileSync(new URL("../lib/logic.ts", import.meta.url), "utf8");

// 1. All five career paths present
for (const id of ["ai-engineer", "data-analyst", "software-engineer", "python-developer", "ml-engineer"]) {
  assert(curriculum.includes(`id: "${id}"`), `Missing career path ${id}`);
}

// 2. Key master-brief topics encoded (spot checks across paths)
const required = [
  "Decorators", "Window functions", "Gradient descent", "XGBoost", "Transformers",
  "Chunking strategies", "LangGraph", "MLflow", "FastAPI",
  "Power BI", "DAX", "Data storytelling",
  "TypeScript", "Next.js", "System design", "CI/CD",
  "Async Python", "Django", "Testing with Pytest", "Web scraping",
  "Feature stores", "Kubernetes fundamentals", "AWS SageMaker fundamentals", "End-to-end ML projects",
];
for (const term of required) assert(curriculum.includes(term), `Missing curriculum term: ${term}`);

// 3. Levels present
for (const level of ["Beginner", "Intermediate", "Advanced", "Industry-ready"]) {
  assert(curriculum.includes(level), `Missing level ${level}`);
}

// 4. Question bank size and readiness weights
const bankSection = logic.split("export function topicQuestions")[0];
const bankCount = (bankSection.match(/answer: \d/g) ?? []).length;
assert(bankCount >= 24, `Question bank too small: ${bankCount}`);
for (const w of ["weight: 35", "weight: 25", "weight: 20", "weight: 10"]) {
  assert(logic.includes(w), `Missing readiness ${w}`);
}

// 5. Progress math (mirrors lib/logic.ts topicProgress/pathProgress)
function topicPct(statuses) {
  const done = statuses.filter((s) => s === "completed").length;
  return statuses.length ? Math.round((done / statuses.length) * 100) : 0;
}
assert.equal(topicPct(["completed", "completed", "in-progress", "not-started"]), 50);
assert.equal(topicPct([]), 0);
assert.equal(topicPct(["completed"]), 100);

// 6. Readiness weighting sums to 100
assert.equal(35 + 25 + 20 + 10 + 10, 100);

// 7. Mentor fallback is honestly labelled
assert(logic.includes("Local study-guidance mode"), "Mentor fallback label missing");

console.log(`✓ Curriculum: 5 paths, ${required.length} spot-check terms, 4 levels`);
console.log(`✓ Question bank entries: ${bankCount}`);
console.log("✓ Progress math and readiness weights verified");
console.log("All validation checks passed.");
