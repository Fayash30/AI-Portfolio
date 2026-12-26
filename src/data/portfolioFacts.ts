export const PORTFOLIO_SECTIONS = [
  "home", "about", "projects", "experience", "skills", "contact",
] as const;
export type PortfolioSectionId = (typeof PORTFOLIO_SECTIONS)[number];

export type ProjectFacts = {
  id: string;
  name: string;
  category: string;
  subtitle: string;
  problem: string;
  approach: string;
  features: string[];
  stack: string[];
  flow: string[];
  proof: string;
  proofLabel: string;
  imageAlt: string;
  repository?: string;
  demo?: string;
};


export const projectFacts: ProjectFacts[] = [
  {
    id: "astrix",
    name: "Astrix",
    category: "Agentic RAG",
    subtitle: "Enterprise IT support, grounded in evidence.",
    problem:
      "IT knowledge is distributed across handbooks, runbooks and policies. Employees need reliable answers without searching them manually.",
    approach:
      "A stateful LangGraph agent prioritizes private knowledge, grades retrieved evidence, falls back to privacy-filtered public search when appropriate and maintains conversation context.",
    features: [
      "Adaptive retrieval, query rewriting and bounded retries",
      "Source references, scoped answers and visible execution traces",
      "Document ingestion, access controls and persistent conversations",
    ],
    stack: ["Python", "LangGraph", "FastAPI", "Pinecone", "Gemini", "React", "PostgreSQL"],
    flow: ["Question", "Route & retrieve", "Grade evidence", "Grounded answer"],
    proof: "50",
    proofLabel: "test turns in the evaluation benchmark",
    imageAlt: "Astrix IT support interface with a private knowledge answer and agent execution trace",
    repository: "https://github.com/Fayash30/Astrix_Agentic_Bot",
    demo: "https://astrix-it-agent.onrender.com/",
  },
  {
    id: "agentgate",
    name: "AgentGate",
    category: "Reliable AI agents",
    subtitle: "Intelligent execution. Deterministic boundaries.",
    problem:
      "Autonomous agents need permissions and safeguards that cannot be overridden by a model's instructions.",
    approach:
      "ReAct and Plan & Execute share a deterministic policy gateway that evaluates tool calls, collects human approvals when required and records execution evidence.",
    features: [
      "Independent allow, approval-required and deny decisions",
      "Approval binding, transactional execution and audit records",
      "Interactive execution traces and adversarial evaluation",
    ],
    stack: ["Python", "LangGraph", "FastAPI", "Groq", "React", "SQLite", "Pytest"],
    flow: ["Request", "Plan / ReAct", "Policy gate", "Audited execution"],
    proof: "15",
    proofLabel: "adversarial cases per agent architecture",
    imageAlt: "AgentGate mission control displaying the agent's execution and policy decision graph",
    repository: "https://github.com/Fayash30/AgentGate",
  },
  {
    id: "resumematch",
    name: "ResumeMatch AI",
    category: "Applied generative AI",
    subtitle: "Turn a job description into actionable feedback.",
    problem:
      "It is difficult to understand how a resume aligns with a job description or identify which requirements are missing.",
    approach:
      "A React interface accepts a PDF resume and job description. FastAPI extracts the document and sends the comparison to Gemini, returning structured analysis.",
    features: [
      "PDF resume extraction and job-description comparison",
      "ATS-style match score, strengths and missing keywords",
      "Structured recommendations and REST API architecture",
    ],
    stack: ["Python", "FastAPI", "React", "Gemini", "Pydantic", "Docker"],
    flow: ["PDF + JD", "Extract text", "AI analysis", "Structured report"],
    proof: "PDF + JD",
    proofLabel: "two inputs, one structured analysis",
    imageAlt: "ResumeMatch AI landing page introducing the AI-powered resume analysis",
    repository: "https://github.com/Fayash30/ai-resume-reviewer",
    demo: "https://resumereviewerai.netlify.app/",
  },
];

export const focusAreas = [
  {
    title: "Build",
    subject: "Agentic AI & RAG",
    description:
      "Design agents that reason through tasks, retrieve context and interact with tools, from orchestration to a usable interface.",
    icon: "build",
  },
  {
    title: "Evaluate",
    subject: "LLM quality & reasoning",
    description:
      "Assess model behavior through structured rubrics, instruction-following checks, reasoning evaluation and targeted test cases.",
    icon: "evaluate",
  },
  {
    title: "Safeguard",
    subject: "Reliability & control",
    description:
      "Make agent actions observable and bounded with evidence checks, policy gates, human approvals and audit trails.",
    icon: "safeguard",
  },
] as const;

export const skillGroups = [
  {
    title: "Languages & fundamentals",
    shortLabel: "Languages",
    description: "The foundations of reliable software.",
    skills: ["Python", "SQL", "Java (intermediate)", "JavaScript", "HTML / CSS"],
    icon: "code",
  },
  {
    title: "Agents & retrieval",
    shortLabel: "Agents & RAG",
    description: "Orchestration, grounding and memory.",
    skills: ["LangGraph", "LangChain", "RAG", "Pinecone", "ChromaDB", "FAISS", "Embeddings"],
    icon: "agent",
  },
  {
    title: "Applied AI & evaluation",
    shortLabel: "Evaluation",
    description: "Understand, evaluate and improve model behavior.",
    skills: ["Gemini", "Groq", "Prompt engineering", "SFT", "RLHF", "LLM evaluation", "LangSmith", "Guardrails", "Scikit-learn", "TensorFlow"],
    icon: "evaluate",
  },
  {
    title: "Application engineering",
    shortLabel: "Engineering",
    description: "Deliver intelligence as working products.",
    skills: ["FastAPI", "React", "Vite", "REST APIs", "PostgreSQL", "SQLite", "Git", "Pytest", "Node.js", "Docker", "Postman"],
    icon: "server",
  },
] as const;


// Public profile data only. Keep this aligned with the About and Journey sections.
export const profileFacts = {
  name: "Mohamed Fayash",
  professionalFocus: "AI & LLM engineering, agentic AI, RAG and reliable AI products",
  location: "Tamil Nadu, India",
  education: "B.Tech in Information Technology, Karpagam Institute of Technology, Coimbatore; course completed in 2025",
  availability: "Open to AI engineering, LLM-powered product and agentic systems opportunities",
  summary: "Started in full-stack development and moved into LLM training and evaluation at Turing. Builds retrieval-augmented generation systems, autonomous agents and AI applications, emphasizing evaluation and safeguards.",
  experience: [
    {
      employer: "Turing",
      title: "Delivery Data Analyst / QA Reviewer",
      employment: "Full-time",
      period: "Aug 2025 – present (as listed in the portfolio)",
      detail: "Reviewed LLM training and evaluation deliverables across 4+ AI projects, gave targeted quality feedback, and evaluated 140+ agentic AI scenarios involving tool use, multi-step execution and human approvals.",
    },
    {
      employer: "Turing",
      title: "Delivery Data Analyst Intern",
      employment: "Internship",
      period: "Aug 2024 – Aug 2025",
      detail: "Contributed to 8 enterprise LLM projects involving SFT, RLHF and model evaluation, including ideal-response writing, output ranking, failure analysis and multi-turn assessments.",
    },
  ],
  links: {
    email: "mohamedfayash35@gmail.com",
    github: "https://github.com/Fayash30",
    linkedin: "https://www.linkedin.com/in/mohamedfayash/",
  },
} as const;
