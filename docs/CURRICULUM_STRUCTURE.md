# Curriculum Structure

Hierarchy: CareerPath → Module (with Level) → Topic → Subtopic, defined in `lib/curriculum.ts`.

- AI Engineer encodes the master brief's detailed subtopics exactly, grouped into topics.
- Other paths encode every named topic; subtopics are generated from a keyword-aware template (SQL, Python, ML, web, DevOps, BI, DSA, AI…) so each topic has at least four meaningful, topic-specific steps.
- Topic metadata (summary, objectives, estimated minutes, difficulty, prerequisites, exercise, resources, assessment, mini-project) is generated programmatically from structured data and level, keeping content consistent and files manageable.
- Validation: `npm run validate` spot-checks paths, levels and key topics. Future work: hand-curated lessons and resources per topic, shared canonical topic graph across paths.
