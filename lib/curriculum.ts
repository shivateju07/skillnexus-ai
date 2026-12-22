// Curriculum data for SKILLNEXUS AI.
// Structure: CareerPath -> Module (with level) -> Topic -> Subtopic.
// AI Engineer subtopics are encoded exactly as specified in the master brief.
// Other paths encode every named topic; subtopics are generated from a
// keyword-aware template so each topic has meaningful, topic-specific steps.

export type Level = "Beginner" | "Intermediate" | "Advanced" | "Industry-ready";

export interface Subtopic { id: string; name: string }
export interface Topic {
  id: string; name: string; moduleTitle: string; level: Level;
  subtopics: Subtopic[];
  summary: string; objectives: string[]; estimatedMinutes: number;
  difficulty: "Easy" | "Medium" | "Hard"; prerequisites: string[];
  exercise: string; resources: { label: string; url: string }[];
  assessment: string; miniProject?: string;
}
export interface Module { id: string; title: string; level: Level; topics: Topic[] }
export interface CareerPath {
  id: string; name: string; tagline: string; description: string;
  accent: string; modules: Module[];
}

type RawTopic = [string, string[]?];
interface RawModule { title: string; level: Level; topics: RawTopic[] }
interface RawPath { id: string; name: string; tagline: string; description: string; accent: string; modules: RawModule[] }

const KEYWORD_SUBTOPICS: [RegExp, string[]][] = [
  [/sql|database|postgres|mongodb|joins|window function|cte|indexing/i, ["Core syntax and mental model", "Filtering, sorting and aggregating data", "Joins and relationships in practice", "Query optimisation and indexing basics", "Real dataset practice set"]],
  [/python|pandas|numpy|pytest|flask|django|fastapi/i, ["Setup and core syntax", "Data structures and control flow", "Functions, modules and error handling", "Hands-on coding exercises", "Build a small script or API"]],
  [/machine learning|supervised|unsupervised|regression|classification|clustering|decision tree|random forest|xgboost|svm|knn|gradient boosting|scikit/i, ["Intuition and when to use it", "Data preparation for the algorithm", "Train, evaluate and tune the model", "Interpret results and failure modes", "End-to-end notebook project"]],
  [/deep learning|neural|pytorch|tensorflow|cnn|rnn|lstm|transformer|computer vision/i, ["Architecture and intuition", "Forward and backward pass mechanics", "Training loop and optimisation", "Regularisation and debugging training", "Train a model on a real dataset"]],
  [/react|next\.js|javascript|typescript|html|css|frontend|responsive|ui/i, ["Core concepts and syntax", "Components, state and props", "Data fetching and forms", "Styling and responsive layout", "Build and deploy a small app"]],
  [/node|express|backend|rest api|authentication/i, ["Server and routing fundamentals", "Request/response lifecycle", "Validation, errors and auth", "Database integration", "Build and test a REST API"]],
  [/git|github/i, ["Repositories, commits and history", "Branching and merging", "Pull requests and code review", "Resolving conflicts", "Collaborate on a shared repo"]],
  [/docker|kubernetes|ci\/cd|aws|cloud|deployment|mlops|mlflow|dvc|monitoring|serving|pipelines/i, ["Core concepts and tooling", "Local setup and first deployment", "Configuration and secrets handling", "Monitoring, logs and rollback", "Ship a project end to end"]],
  [/excel|power bi|tableau|dax|power query|dashboard|visualization|storytelling|kpi|business/i, ["Interface and core operations", "Cleaning and shaping data", "Calculations and measures", "Building clear visual reports", "Dashboard case study"]],
  [/statistics|probability|mathematics|linear algebra|calculus|gradient/i, ["Core definitions and intuition", "Worked examples by hand", "Visualising the concepts", "Applying it to real data", "Practice problem set"]],
  [/data structures|algorithms|dsa|sorting|searching|dynamic programming|linked|stacks|queues|trees|graphs|hash/i, ["Concept and complexity analysis", "Implementation from scratch", "Common problem patterns", "Timed practice problems", "Mock interview round"]],
  [/nlp|text|embedding|tokenization|rag|llm|generative|prompt|agent|langchain|langgraph|mcp|openai|anthropic|hugging/i, ["Core concepts and architecture", "Hands-on API or library usage", "Building a working prototype", "Evaluation and failure modes", "Ship a small AI feature"]],
  [/testing|unit|integration|debugging|logging/i, ["Testing mindset and tooling", "Writing focused test cases", "Mocks, fixtures and coverage", "Debugging failing tests", "Add tests to an existing project"]],
  [/system design|low-level|high-level|operating systems|networks|architecture/i, ["Fundamental building blocks", "Trade-offs and bottlenecks", "Worked design walkthroughs", "Scaling and reliability patterns", "Design exercise with review"]],
  [/interview|portfolio|projects|real-world|end-to-end/i, ["Planning and scoping", "Building with best practices", "Documentation and presentation", "Review, polish and publish", "Reflect and plan next iteration"]],
];

function genSubtopics(topic: string): string[] {
  for (const [re, subs] of KEYWORD_SUBTOPICS) {
    if (re.test(topic)) return subs.map((s) => `${topic}: ${s.charAt(0).toLowerCase()}${s.slice(1)}`);
  }
  return [
    `${topic} fundamentals and vocabulary`,
    `Guided practice: ${topic}`,
    `Common mistakes in ${topic} and how to avoid them`,
    `Applying ${topic} in a realistic scenario`,
    `${topic} checkpoint: explain it back and self-test`,
  ];
}

const RESOURCE_POOL: [RegExp, { label: string; url: string }[]][] = [
  [/python|pandas|numpy|fastapi|flask|django/i, [{ label: "Python documentation", url: "https://docs.python.org/3/" }, { label: "Real Python tutorials", url: "https://realpython.com/" }]],
  [/sql|postgres|database/i, [{ label: "PostgreSQL documentation", url: "https://www.postgresql.org/docs/" }, { label: "SQLBolt interactive lessons", url: "https://sqlbolt.com/" }]],
  [/machine learning|scikit|regression|classification|clustering/i, [{ label: "Scikit-learn user guide", url: "https://scikit-learn.org/stable/user_guide.html" }, { label: "Google ML crash course", url: "https://developers.google.com/machine-learning/crash-course" }]],
  [/deep learning|pytorch|neural|transformer/i, [{ label: "PyTorch tutorials", url: "https://pytorch.org/tutorials/" }, { label: "Dive into Deep Learning", url: "https://d2l.ai/" }]],
  [/react|next|javascript|typescript|html|css/i, [{ label: "MDN Web Docs", url: "https://developer.mozilla.org/" }, { label: "React documentation", url: "https://react.dev/" }]],
  [/git|github/i, [{ label: "Git documentation", url: "https://git-scm.com/doc" }, { label: "GitHub Skills", url: "https://skills.github.com/" }]],
  [/docker|aws|cloud|deployment/i, [{ label: "Docker documentation", url: "https://docs.docker.com/" }, { label: "AWS training", url: "https://aws.amazon.com/training/" }]],
  [/excel|power bi|tableau|dashboard/i, [{ label: "Microsoft Power BI learning", url: "https://learn.microsoft.com/en-us/power-bi/" }, { label: "Tableau learning", url: "https://www.tableau.com/learn" }]],
  [/rag|llm|agent|prompt|generative|hugging/i, [{ label: "Hugging Face course", url: "https://huggingface.co/learn" }, { label: "LangChain documentation", url: "https://python.langchain.com/docs/introduction/" }]],
];

function resourcesFor(topic: string) {
  for (const [re, r] of RESOURCE_POOL) if (re.test(topic)) return r;
  return [
    { label: "freeCodeCamp curriculum", url: "https://www.freecodecamp.org/learn/" },
    { label: "Roadmap.sh guides", url: "https://roadmap.sh/" },
  ];
}

const LEVEL_DIFFICULTY: Record<Level, Topic["difficulty"]> = {
  Beginner: "Easy", Intermediate: "Medium", Advanced: "Hard", "Industry-ready": "Hard",
};
const LEVEL_MINUTES: Record<Level, number> = {
  Beginner: 90, Intermediate: 150, Advanced: 240, "Industry-ready": 360,
};

function buildPath(raw: RawPath): CareerPath {
  return {
    id: raw.id, name: raw.name, tagline: raw.tagline, description: raw.description, accent: raw.accent,
    modules: raw.modules.map((m, mi) => ({
      id: `${raw.id}:m${mi}`, title: m.title, level: m.level,
      topics: m.topics.map(([name, subs], ti) => {
        const subNames = subs && subs.length ? subs : genSubtopics(name);
        const prev = ti > 0 ? m.topics[ti - 1][0] : mi > 0 ? raw.modules[mi - 1].title : "None — start here";
        return {
          id: `${raw.id}:m${mi}:t${ti}`, name, moduleTitle: m.title, level: m.level,
          subtopics: subNames.map((s, si) => ({ id: `${raw.id}:m${mi}:t${ti}:s${si}`, name: s })),
          summary: `${name} is a core part of ${m.title} on the ${raw.name} path. You will build working understanding through guided practice, not just theory, and finish able to apply it in a small project.`,
          objectives: [
            `Explain the key ideas behind ${name} in your own words`,
            `Apply ${name} to a realistic, hands-on task`,
            `Recognise common mistakes with ${name} and fix them`,
          ],
          estimatedMinutes: LEVEL_MINUTES[m.level] + subNames.length * 15,
          difficulty: LEVEL_DIFFICULTY[m.level],
          prerequisites: [prev],
          exercise: `Complete a focused practice task on ${name}: work through each subtopic, write notes in the tracker, and produce one small artefact (code, query, dashboard, diagram or write-up) that proves you can use it.`,
          resources: resourcesFor(name),
          assessment: `Take the ${name} topic check in Assessments, then explain the hardest subtopic aloud without notes.`,
          miniProject: m.level === "Beginner" ? undefined : `Mini-project: build a small, shareable piece of work centred on ${name} and add it to your Projects portfolio.`,
        } satisfies Topic;
      }),
    })),
  };
}

const t = (name: string, subs?: string[]): RawTopic => [name, subs];
const topics = (...names: string[]): RawTopic[] => names.map((n) => [n]);

const AI_ENGINEER: RawPath = {
  id: "ai-engineer", name: "AI Engineer",
  tagline: "From Python basics to production LLM systems",
  description: "The complete route to building, evaluating and deploying modern AI applications: foundations, ML/DL, NLP, generative AI, RAG, agents and MLOps.",
  accent: "#8b5cf6",
  modules: [
    { title: "Computer Science Fundamentals", level: "Beginner", topics: [
      t("How computers work", ["Computer architecture", "Operating systems", "Networking fundamentals"]),
      t("Thinking like a programmer", ["Problem-solving", "Computational thinking"]),
    ]},
    { title: "Python Programming", level: "Beginner", topics: [
      t("Python basics", ["Python installation and environment setup", "Variables and data types", "Operators", "Conditional statements", "Loops"]),
      t("Functions and data structures", ["Functions", "Recursion", "Lists, tuples, sets, dictionaries", "Strings and string manipulation", "List comprehensions", "Lambda functions"]),
      t("Robust Python", ["Exception handling", "File handling", "OOP", "Modules and packages"]),
      t("Advanced Python", ["Decorators", "Generators", "Iterators", "Virtual environments", "pip and package management", "Type hints", "Async programming"]),
    ]},
    { title: "Data Structures and Algorithms", level: "Beginner", topics: [
      t("Linear structures", ["Arrays", "Strings", "Linked lists", "Stacks", "Queues", "Hash maps"]),
      t("Non-linear structures and algorithms", ["Trees", "Graphs", "Sorting", "Searching", "Recursion", "Dynamic programming", "Time and space complexity"]),
    ]},
    { title: "Git and GitHub", level: "Beginner", topics: [
      t("Version control essentials", ["Git fundamentals", "Branching", "Merging", "Pull requests", "GitHub repositories", "Collaboration"]),
    ]},
    { title: "SQL and Databases", level: "Intermediate", topics: [
      t("SQL core", ["SQL fundamentals", "CRUD", "Joins", "Subqueries", "CTEs", "Window functions"]),
      t("Database engineering", ["Indexing", "Database design", "PostgreSQL", "MongoDB", "Database optimization"]),
    ]},
    { title: "Mathematics for AI", level: "Intermediate", topics: [
      t("Math foundations", ["Linear algebra", "Vectors and matrices", "Calculus", "Gradient descent"]),
      t("Probability and statistics", ["Probability", "Statistics"]),
    ]},
    { title: "Data Analysis", level: "Intermediate", topics: [
      t("Data toolkit", ["NumPy", "Pandas", "Matplotlib", "Seaborn"]),
      t("Analysis workflow", ["Data cleaning", "EDA", "Feature engineering"]),
    ]},
    { title: "Machine Learning", level: "Intermediate", topics: [
      t("ML foundations", ["Supervised learning", "Unsupervised learning", "Model evaluation", "Cross-validation", "Scikit-learn"]),
      t("Core algorithms", ["Regression", "Classification", "Decision trees", "Random forests", "SVM", "KNN", "Clustering", "XGBoost"]),
      t("Shipping ML", ["Model deployment"]),
    ]},
    { title: "Deep Learning", level: "Advanced", topics: [
      t("Neural network mechanics", ["Neural networks", "Forward propagation", "Backpropagation", "Activation functions"]),
      t("Architectures and frameworks", ["CNN", "RNN", "LSTM", "Transformers", "PyTorch", "TensorFlow"]),
    ]},
    { title: "NLP", level: "Advanced", topics: [
      t("Text to vectors", ["Text preprocessing", "Tokenization", "Embeddings", "Word2Vec"]),
      t("Modern NLP", ["Attention mechanisms", "Transformer architecture", "Hugging Face"]),
    ]},
    { title: "Generative AI", level: "Advanced", topics: [
      t("LLM fundamentals", ["LLM fundamentals", "GPT architecture", "Open-source LLMs"]),
      t("Prompt and API engineering", ["Prompt engineering", "System prompts", "Few-shot learning", "Function calling", "Structured outputs", "Model APIs", "OpenAI APIs", "Anthropic APIs"]),
    ]},
    { title: "RAG Engineering", level: "Advanced", topics: [
      t("RAG pipeline", ["RAG architecture", "Document loading", "PDF processing", "Chunking strategies", "Embeddings"]),
      t("Vector search", ["Vector databases", "FAISS", "ChromaDB", "Pinecone", "Semantic search", "Hybrid search", "Reranking"]),
      t("Advanced RAG", ["Retrieval evaluation", "Advanced RAG", "Multimodal RAG"]),
    ]},
    { title: "AI Agents", level: "Industry-ready", topics: [
      t("Agent building blocks", ["Agent architecture", "Tool calling", "Memory", "Planning"]),
      t("Agent frameworks", ["Multi-agent systems", "LangChain", "LangGraph", "MCP", "Agent orchestration"]),
    ]},
    { title: "AI Evaluation and MLOps", level: "Industry-ready", topics: [
      t("Evaluation", ["Model evaluation", "RAG evaluation", "Hallucination detection", "Observability"]),
      t("MLOps practice", ["MLflow", "Experiment tracking", "Model monitoring", "CI/CD"]),
    ]},
    { title: "Backend and Deployment", level: "Industry-ready", topics: [
      t("APIs and auth", ["FastAPI", "REST APIs", "Authentication"]),
      t("Cloud delivery", ["Docker", "AWS", "Cloud deployment", "Production monitoring"]),
    ]},
    { title: "AI Engineering Projects", level: "Industry-ready", topics: [
      t("Portfolio projects", ["AI chatbot", "Document Q&A system", "RAG application", "AI research assistant", "Multi-agent AI system", "Production-grade AI application"]),
    ]},
  ],
};

const DATA_ANALYST: RawPath = {
  id: "data-analyst", name: "Data Analyst",
  tagline: "Excel, SQL, Python and BI dashboards that drive decisions",
  description: "Learn to clean, query, analyse and present data with Excel, SQL, Python, Power BI and Tableau — then prove it with portfolio projects.",
  accent: "#22d3ee",
  modules: [
    { title: "Excel Foundations", level: "Beginner", topics: topics("Excel fundamentals", "Advanced Excel", "Data cleaning") },
    { title: "SQL for Analysts", level: "Beginner", topics: topics("SQL fundamentals", "Advanced SQL", "Joins and subqueries", "Window functions") },
    { title: "Python for Analysis", level: "Intermediate", topics: topics("Python fundamentals", "NumPy", "Pandas") },
    { title: "Visualisation and Statistics", level: "Intermediate", topics: topics("Data visualization", "Matplotlib", "Seaborn", "Statistics", "Probability", "Exploratory data analysis") },
    { title: "Business Intelligence", level: "Advanced", topics: topics("Power BI", "DAX", "Power Query", "Dashboard development", "Tableau", "Business intelligence") },
    { title: "Business Analytics", level: "Advanced", topics: topics("Business analytics", "KPI development", "Data storytelling", "Reporting automation") },
    { title: "Career Launch", level: "Industry-ready", topics: topics("Git and GitHub", "Portfolio development", "Real-world analytics projects", "Interview preparation") },
  ],
};

const SOFTWARE_ENGINEER: RawPath = {
  id: "software-engineer", name: "Software Engineer",
  tagline: "Full-stack engineering, DSA and system design",
  description: "Programming, web development, backend systems, databases, testing, DevOps and interview preparation for software engineering roles.",
  accent: "#34d399",
  modules: [
    { title: "Programming Foundations", level: "Beginner", topics: topics("Programming fundamentals", "Python fundamentals", "Java fundamentals", "OOP") },
    { title: "Data Structures and Algorithms", level: "Beginner", topics: topics("Data structures", "Algorithms", "DSA problem-solving", "Git and GitHub") },
    { title: "Frontend Development", level: "Intermediate", topics: topics("HTML", "CSS", "JavaScript", "TypeScript", "React", "Next.js", "Responsive UI development") },
    { title: "Backend Development", level: "Intermediate", topics: topics("Backend development", "Node.js", "Express.js", "REST APIs", "Authentication") },
    { title: "Databases", level: "Intermediate", topics: topics("SQL", "PostgreSQL", "MongoDB", "Database design") },
    { title: "Design and CS Core", level: "Advanced", topics: topics("System design", "Low-level design", "High-level design", "Operating systems", "Computer networks") },
    { title: "Testing and DevOps", level: "Advanced", topics: topics("Software testing", "Unit testing", "Integration testing", "Docker", "CI/CD", "AWS fundamentals", "Cloud deployment") },
    { title: "Career Launch", level: "Industry-ready", topics: topics("Full-stack projects", "Interview preparation") },
  ],
};

const PYTHON_DEVELOPER: RawPath = {
  id: "python-developer", name: "Python Developer",
  tagline: "Master Python from syntax to deployed APIs",
  description: "A dedicated Python route: language mastery, databases, FastAPI/Flask/Django, testing, automation and deployment.",
  accent: "#facc15",
  modules: [
    { title: "Python Basics", level: "Beginner", topics: topics("Python setup", "Python syntax", "Variables and data types", "Operators", "Conditional statements", "Loops", "Functions") },
    { title: "Data Structures in Python", level: "Beginner", topics: topics("Strings", "Lists", "Tuples", "Dictionaries", "Sets", "Comprehensions") },
    { title: "Object-Oriented and Robust Python", level: "Intermediate", topics: topics("OOP", "Exception handling", "File handling", "Modules and packages", "Decorators", "Generators", "Iterators") },
    { title: "Professional Python", level: "Intermediate", topics: topics("Regular expressions", "Type hints", "Async Python", "Virtual environments", "pip", "Git and GitHub") },
    { title: "Databases", level: "Intermediate", topics: topics("SQL", "PostgreSQL", "MongoDB", "Database integration") },
    { title: "Web Development", level: "Advanced", topics: topics("REST APIs", "FastAPI", "Flask", "Django", "Authentication") },
    { title: "Quality and Performance", level: "Advanced", topics: topics("Testing with Pytest", "Logging", "Debugging", "Multithreading", "Multiprocessing") },
    { title: "Automation and Deployment", level: "Industry-ready", topics: topics("Web scraping", "Automation", "API integrations", "Docker", "AWS", "Deployment", "Real-world Python projects") },
  ],
};

const ML_ENGINEER: RawPath = {
  id: "ml-engineer", name: "Machine Learning Engineer",
  tagline: "Models, pipelines and production ML systems",
  description: "Deep ML engineering: mathematics, classical ML, deep learning, NLP/CV, feature stores, MLOps and end-to-end production systems.",
  accent: "#f472b6",
  modules: [
    { title: "Programming Foundations", level: "Beginner", topics: topics("Python programming", "Advanced Python", "DSA fundamentals") },
    { title: "Mathematics for ML", level: "Beginner", topics: topics("Mathematics", "Linear algebra", "Probability", "Statistics", "Calculus") },
    { title: "Data Preparation", level: "Intermediate", topics: topics("NumPy", "Pandas", "Data preprocessing", "Data cleaning", "EDA", "Feature engineering") },
    { title: "Classical Machine Learning", level: "Intermediate", topics: topics("Supervised learning", "Unsupervised learning", "Regression", "Classification", "Decision trees", "Random forests", "Gradient boosting", "XGBoost", "Clustering", "Dimensionality reduction") },
    { title: "Model Craft", level: "Intermediate", topics: topics("Scikit-learn", "Model evaluation", "Hyperparameter tuning", "Cross-validation") },
    { title: "Deep Learning", level: "Advanced", topics: topics("Deep learning", "Neural networks", "PyTorch", "TensorFlow", "CNN", "RNN", "Transformers") },
    { title: "Applied AI Domains", level: "Advanced", topics: topics("NLP", "Computer vision", "Model optimization") },
    { title: "ML Systems and MLOps", level: "Industry-ready", topics: topics("Feature stores", "ML pipelines", "MLflow", "DVC", "Docker", "Kubernetes fundamentals", "Model serving", "FastAPI", "AWS SageMaker fundamentals", "Model monitoring", "MLOps") },
    { title: "Capstone", level: "Industry-ready", topics: topics("End-to-end ML projects") },
  ],
};

export const CAREER_PATHS: CareerPath[] = [AI_ENGINEER, DATA_ANALYST, SOFTWARE_ENGINEER, PYTHON_DEVELOPER, ML_ENGINEER].map(buildPath);

export function getPath(id: string): CareerPath {
  return CAREER_PATHS.find((p) => p.id === id) ?? CAREER_PATHS[0];
}
export function allTopics(path: CareerPath): Topic[] {
  return path.modules.flatMap((m) => m.topics);
}
export function findTopic(topicId: string): { path: CareerPath; topic: Topic } | null {
  for (const path of CAREER_PATHS) {
    for (const m of path.modules) {
      const topic = m.topics.find((x) => x.id === topicId);
      if (topic) return { path, topic };
    }
  }
  return null;
}
export function pathStats(path: CareerPath) {
  const topics = allTopics(path);
  return {
    modules: path.modules.length,
    topics: topics.length,
    subtopics: topics.reduce((n, x) => n + x.subtopics.length, 0),
    hours: Math.round(topics.reduce((n, x) => n + x.estimatedMinutes, 0) / 60),
  };
}
