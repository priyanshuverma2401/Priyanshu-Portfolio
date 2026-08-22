/**
 * ───────────────────────────────────────────────────────────────
 *  STATIC CONTENT / FALLBACK LAYER
 *
 *  Everything here is the site's baseline. Anything the admin panel
 *  can change (projects, stats, posts, files) is fetched from the API
 *  at request time and falls back to these values if the backend is
 *  slow, sleeping, or unreachable. The site is never blank.
 * ───────────────────────────────────────────────────────────────
 */

export const identity = {
  name: 'Priyanshu Kumar Verma',
  shortName: 'Priyanshu',
  initials: 'PV',
  role: 'Software Development Engineer',
  discipline: 'Backend Architecture & Applied GenAI',
  company: 'LTIMindtree',
  location: 'Bengaluru, Karnataka',
  email: 'priyanshukumarv984@gmail.com',
  phone: '+91 89358 44097',
  calendarUrl: 'https://cal.com/priyanshu/intro',
  resumeUrl: '/files',
  socials: [
    { label: 'GitHub', href: 'https://github.com/priyanshu-verma' },
    { label: 'LinkedIn', href: 'https://linkedin.com/in/priyanshu-kumar-verma' },
    { label: 'Email', href: 'mailto:priyanshukumarv984@gmail.com' },
  ],
} as const;

export const nav = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Writeups', href: '/writeups' },
  { label: 'Learn', href: '/learn' },
  { label: 'Services', href: '/services' },
  { label: 'Files', href: '/files' },
  { label: 'Contact', href: '/contact' },
] as const;

/* ═══════════════════════════════ HERO ═══════════════════════════ */

export const hero = {
  status: 'Open to high-impact engineering work',
  headline: 'I build the GenAI systems that survive production.',
  subhead:
    'I engineer backend architecture and applied AI at enterprise scale — FastAPI services, RAG pipelines and Azure infrastructure that handle real concurrency for sales, HR and delivery teams. Demos are easy. I build the version that stays up.',
  primaryCta: { label: 'See the work', href: '#work' },
  secondaryCta: { label: 'Read my writeups', href: '/writeups' },
  marquee: [
    'Python',
    'FastAPI',
    'Azure',
    'RAG',
    'LangGraph',
    'LangChain',
    'MLOps',
    'Cosmos DB',
    'Docker',
    'REST APIs',
    'Vector DBs',
    'Model Context Protocol',
    'Azure AI Foundry',
    'System Design',
  ],
} as const;

/* Editable from the admin panel — these are the fallback values. */
export const defaultStats = [
  { value: '90', suffix: '%', label: 'Research time removed' },
  { value: '4', suffix: '', label: 'Enterprise AI platforms' },
  { value: '9.2', suffix: '/10', label: 'B.Tech CGPA' },
  { value: '2', suffix: '×', label: 'GATE qualified' },
] as const;

/* ═══════════════════════════════ ABOUT ══════════════════════════ */

export const about = {
  heading: 'I care about the part after the demo.',
  lead: 'Most AI projects die between the notebook and the load balancer. I work on the far side of that gap.',
  body: [
    'I am a Software Development Engineer at LTIMindtree, where I architect and ship GenAI-powered backend systems that enterprise teams depend on every day. Not proofs of concept — services with authentication, concurrency limits, cost ceilings and a pager attached.',
    'My work sits at the intersection of three things that are usually owned by three different people: the backend architecture that makes a system fast and predictable, the AI layer that makes it useful, and the cloud infrastructure that makes it survivable. Owning all three means the design decisions actually line up.',
    'Underneath that is a deliberate foundation in fundamentals — data structures, algorithms, operating systems, DBMS and system design. It is the reason I can reason about a latency spike or a schema choice instead of guessing at it. I qualified GATE in two consecutive years and graduated as a university silver medalist, and I keep sharpening that base on purpose.',
    'I write the technical version of all of this in Writeups and Learn. If you want to know how I think before you talk to me, start there.',
  ],
  principles: [
    {
      title: 'Production is the only proof',
      body: 'A model that works in a notebook has proven nothing. I design for concurrency, retries, cost and failure from the first commit.',
    },
    {
      title: 'Fundamentals over frameworks',
      body: 'Frameworks change every 18 months. Complexity analysis, indexing behaviour and process scheduling do not. I optimise for the durable layer.',
    },
    {
      title: 'The boring parts decide the outcome',
      body: 'Schema design, idempotency, observability and error paths determine whether a system lasts. The interesting part is usually already solved.',
    },
    {
      title: 'Write it down',
      body: 'If I cannot explain the architecture in plain prose, I do not understand it yet. Every system I build gets a writeup.',
    },
  ],
  experience: [
    {
      role: 'Associate — Software Engineer',
      org: 'LTIMindtree',
      period: 'Mar 2025 — Present',
      location: 'Bengaluru, KA',
      points: [
        'Architected backend systems on FastAPI and Azure App Service built to absorb high-concurrency production traffic.',
        'Engineered a suite of GenAI-enabled platforms in use across the organisation: talent matching for project managers, sales intelligence for the sales org, resource analytics for HR and delivery, and an automated job recommendation engine for employees.',
        'Owned the full path to production — API design, data modelling, Azure OpenAI integration, batch processing and deployment topology.',
      ],
    },
  ],
  education: [
    {
      role: 'B.Tech, Computer Science & Engineering',
      org: 'Vidya Vihar Institute of Technology',
      period: '2021 — 2025',
      location: 'CGPA 9.2 / 10',
      points: ['University Silver Medalist for academic excellence in B.Tech CSE.'],
    },
  ],
  achievements: [
    {
      title: 'GATE Qualified — twice',
      detail: 'Cleared GATE in two consecutive attempts, 2025 and 2026.',
    },
    {
      title: 'University Silver Medalist',
      detail: 'Awarded for academic excellence across B.Tech Computer Science & Engineering.',
    },
    {
      title: 'NPTEL Top 1% — Operating Systems',
      detail: 'Ranked in the top one percent nationally, and course topper in Data Structures & Algorithms with Python.',
    },
  ],
} as const;

/* ════════════════════════════ SKILLS ════════════════════════════ */

export const skills = [
  {
    group: 'Languages & Fundamentals',
    items: ['Python', 'SQL', 'Data Structures & Algorithms', 'OOP', 'System Design (LLD/HLD)', 'Operating Systems', 'DBMS'],
  },
  {
    group: 'Backend',
    items: ['FastAPI', 'REST APIs', 'API & Backend Design', 'Django', 'Docker'],
  },
  {
    group: 'GenAI & ML',
    items: ['RAG', 'LLM Integration (OpenAI, Claude)', 'LangChain', 'LangGraph', 'Model Context Protocol', 'MLOps', 'Machine Learning'],
  },
  {
    group: 'Azure',
    items: ['App Service', 'AI Foundry', 'Azure OpenAI', 'Cosmos DB', 'SQL Server', 'Function App', 'APIM', 'Batch Services', 'Data Factory', 'VNet', 'Private Endpoint'],
  },
  {
    group: 'Data',
    items: ['MySQL', 'Cosmos DB', 'Vector databases', 'NoSQL'],
  },
  {
    group: 'Automation & Tooling',
    items: ['n8n', 'Copilot Studio', 'Git & GitHub', 'Postman', 'VS Code'],
  },
] as const;

/* ══════════════════════════════ WORK ════════════════════════════ */
/* Fallbacks — the admin panel is the live source. */

export const defaultProjects = [
  {
    title: 'Sales Intelligence AI',
    impact:
      'Lead generation used to mean analysts manually researching accounts and missing buyer-intent signals entirely. I built a pipeline that aggregates intent and trigger events, then scores every prospect against the ideal customer profile automatically. Research time dropped by 90% and targeting accuracy went up with it.',
    stack: ['Python', 'FastAPI', 'Azure OpenAI', 'Cosmos DB', 'RAG'],
    metric: '90% less research time',
    featured: true,
  },
  {
    title: 'Enterprise Resource Optimization Engine',
    impact:
      'Hiring teams were drowning in resume data with almost no visibility into which skills were actually available. I built a Python API and batch engine that combines exact skill matching with Azure OpenAI semantic embeddings, so recruiters get a ranked shortlist instead of a search box.',
    stack: ['Python', 'FastAPI', 'Azure OpenAI', 'Azure Batch', 'SQL Server'],
    metric: 'Higher-quality shortlists',
    featured: true,
  },
  {
    title: 'Resource Availability Analytics',
    impact:
      'Availability data was scattered across systems that disagreed with each other. I designed a unified backend that normalises, tracks and serves it from one place, with embeddings layered on for semantic retrieval. Consistent answers, faster lookups, far less to maintain.',
    stack: ['Python', 'Cosmos DB', 'SQL', 'Azure OpenAI', 'REST APIs'],
    metric: 'One source of truth',
    featured: true,
  },
  {
    title: 'Talent Matching System',
    impact:
      'Project managers staffing a delivery team had no fast way to find the right person internally. This service matches open roles against the live skill graph and returns ranked candidates with the reasoning attached, so the decision is explainable rather than opaque.',
    stack: ['Python', 'FastAPI', 'Vector DB', 'Azure App Service'],
    metric: 'Explainable matching',
    featured: false,
  },
  {
    title: 'Job Recommendation Engine',
    impact:
      'Internal mobility only works if people can see where they could go next. This engine profiles an employee against open internal roles and surfaces the ones they are genuinely close to, along with the specific gap to close.',
    stack: ['Python', 'Azure Functions', 'Azure OpenAI', 'Cosmos DB'],
    metric: 'Automated internal mobility',
    featured: false,
  },
] as const;

/* ════════════════════════════ SERVICES ══════════════════════════ */

export const services = {
  heading: 'What I take on.',
  lead: 'Independent engagements, alongside my full-time role. Scoped tightly, priced up front, delivered against a date.',
  items: [
    {
      title: 'GenAI Systems, Production-Grade',
      body: 'RAG pipelines, agentic workflows and LLM integrations designed for real traffic — retrieval quality, evaluation, cost controls, guardrails and fallbacks included.',
      stack: ['LangChain', 'LangGraph', 'RAG', 'Azure OpenAI', 'MCP'],
    },
    {
      title: 'Backend Architecture & APIs',
      body: 'FastAPI services designed properly at the LLD/HLD level: clean contracts, predictable latency, sane failure modes and documentation your team can actually work from.',
      stack: ['Python', 'FastAPI', 'REST', 'Docker'],
    },
    {
      title: 'Azure Cloud Architecture',
      body: 'App Service, Functions, APIM, Cosmos DB, Data Factory and Batch — wired together with VNets and private endpoints so the thing is secure by construction, not by patch.',
      stack: ['App Service', 'APIM', 'Cosmos DB', 'VNet', 'Data Factory'],
    },
    {
      title: 'Data & Database Design',
      body: 'Schemas, indexing strategy and retrieval design across SQL, NoSQL and vector stores — the layer that decides whether your system is fast at scale or merely fast today.',
      stack: ['MySQL', 'Cosmos DB', 'Vector DBs', 'NoSQL'],
    },
    {
      title: 'MLOps & Deployment Pipelines',
      body: 'Containerised deployment, monitoring and retraining paths so a model that shipped six months ago is still the model you want running.',
      stack: ['MLOps', 'Docker', 'Azure', 'CI/CD'],
    },
    {
      title: 'Business Process Automation',
      body: 'Manual, repetitive internal work rebuilt as a service that runs on schedule and never forgets a step — using n8n, Copilot Studio or purpose-built Python where those fall short.',
      stack: ['n8n', 'Copilot Studio', 'Python', 'Azure Functions'],
    },
  ],
  process: [
    { step: '01', title: 'Scope', body: 'A call to understand the actual constraint, then a written plan with a fixed price and a delivery date before any code exists.' },
    { step: '02', title: 'Architect', body: 'Data model, API contracts and deployment topology agreed up front. Changing a diagram is cheap; changing a shipped system is not.' },
    { step: '03', title: 'Build', body: 'Weekly demos against a running deployment. You review working software, not a status report.' },
    { step: '04', title: 'Hand over', body: 'Documentation, runbook and a walkthrough. You own it completely — no dependency on me to keep it alive.' },
  ],
} as const;

/* ════════════════════════ WRITEUPS / LEARN ══════════════════════ */

export const writeupsMeta = {
  heading: 'Writeups',
  lead: 'Field notes from building AI systems that had to work. Architecture decisions, the failure modes nobody warns you about, and what I would do differently.',
} as const;

export const learnMeta = {
  heading: 'Learn',
  lead: 'Structured, hardcore technical deep dives — RAG and MLOps pipelines end to end, backend system design, and database architecture. Full code, real trade-offs, and the reasoning behind every call. Written for engineers about to build the same thing.',
  tracks: [
    { name: 'GenAI Engineering', topics: 'RAG architecture, evaluation, agentic workflows, MCP' },
    { name: 'Backend & System Design', topics: 'FastAPI at scale, LLD/HLD, caching, concurrency' },
    { name: 'Database Architecture', topics: 'Schema design, indexing, vector stores, partitioning' },
    { name: 'MLOps & Cloud', topics: 'Deployment pipelines, monitoring, Azure architecture' },
  ],
} as const;

/* Seeded so the pages are complete before the first real post. */
export const defaultPosts = [
  {
    slug: 'rag-that-survives-production',
    title: 'The RAG Pipeline That Survived Production',
    excerpt:
      'Retrieval quality collapses the moment real documents arrive. Chunking strategy, hybrid search, reranking, and the evaluation harness that tells you it is actually working.',
    category: 'writeups',
    topic: 'GenAI',
    readTime: '16 min',
    date: '2026-07-30',
    body: '',
  },
  {
    slug: 'fastapi-high-concurrency',
    title: 'FastAPI Under Real Concurrency',
    excerpt:
      'Async does not make your service fast — it makes blocking calls catastrophic. Worker sizing, connection pools, and the profiling that found the actual bottleneck.',
    category: 'writeups',
    topic: 'Backend',
    readTime: '13 min',
    date: '2026-06-14',
    body: '',
  },
  {
    slug: 'semantic-search-embeddings-at-scale',
    title: 'Semantic Search When Exact Match Is Not Enough',
    excerpt:
      'Combining deterministic skill matching with Azure OpenAI embeddings: how to blend the two scores without letting the vector layer quietly override ground truth.',
    category: 'learn',
    topic: 'GenAI',
    readTime: '19 min',
    date: '2026-05-22',
    body: '',
  },
  {
    slug: 'schema-design-for-scattered-data',
    title: 'Designing a Schema for Data That Disagrees With Itself',
    excerpt:
      'Normalising availability data across systems that each believed they were correct — reconciliation strategy, conflict resolution, and the indexes that kept it fast.',
    category: 'learn',
    topic: 'Databases',
    readTime: '21 min',
    date: '2026-04-09',
    body: '',
  },
] as const;

/* ════════════════════════════ CONTACT ═══════════════════════════ */

export const contact = {
  heading: "Let's build something that lasts.",
  lead: 'Engineering roles, independent projects, or a system you have inherited and cannot untangle — all worth a message. I reply to everything within one working day.',
  reasons: [
    'A GenAI system that needs to reach production',
    'Backend or Azure architecture review',
    'An independent build with a defined scope',
    'Engineering roles in backend or applied AI',
  ],
} as const;

export const footer = {
  colophon: 'Built with Astro, Tailwind CSS and MongoDB. Frontend on Cloudflare, API on Render.',
} as const;
