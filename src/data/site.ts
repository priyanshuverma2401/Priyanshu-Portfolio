/**
 * ───────────────────────────────────────────────────────────────
 *  STATIC CONTENT / FALLBACK LAYER
 *
 *  Anything the admin panel manages (projects, stats, posts, files,
 *  messages) is fetched from the API at request time. Values here are
 *  the baseline used when the backend is slow, asleep or empty — so the
 *  site is never blank.
 * ───────────────────────────────────────────────────────────────
 */

export const identity = {
  name: 'Priyanshu Kumar Verma',
  shortName: 'Priyanshu',
  initials: 'PV',
  role: 'Software Development Engineer',
  discipline: 'Backend Architecture & Applied GenAI',
  company: 'LTIMindtree',
  location: 'Bengaluru, Karnataka, India',
  email: 'priyanshukumarv984@gmail.com',
  phone: '+91 89358 44097',
  // ← Replace with your real profile URLs before launch.
  linkedin: 'https://www.linkedin.com/in/priyanshu-kumar-verma',
  github: 'https://github.com/priyanshukumarverma',
  socials: [
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/priyanshu-kumar-verma' },
    { label: 'GitHub', href: 'https://github.com/priyanshukumarverma' },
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

/* ═══════════════════════ SEO ═══════════════════════ */

export const seo = {
  siteName: 'Priyanshu Kumar Verma',
  defaultTitle:
    'Priyanshu Kumar Verma — Backend & GenAI Engineer | FastAPI, Azure, RAG',
  defaultDescription:
    'Software Development Engineer specialising in production GenAI and backend systems — FastAPI, RAG pipelines, Azure and MLOps. Available for engineering roles and freelance builds.',
  keywords: [
    'Priyanshu Kumar Verma',
    'GenAI engineer',
    'RAG developer',
    'FastAPI developer',
    'Azure OpenAI',
    'backend engineer Bengaluru',
    'freelance AI developer India',
    'MLOps engineer',
    'LangChain LangGraph developer',
  ],
} as const;

/* ═══════════════════════ HERO ══════════════════════ */

export const hero = {
  status: 'Open to roles and freelance projects',
  headline: 'I build GenAI systems that survive production.',
  subhead:
    'Software Development Engineer at LTIMindtree, where I design FastAPI services, RAG pipelines and Azure infrastructure that enterprise teams depend on daily. I take on a small number of freelance builds alongside it. Demos are easy — I build the version that stays up.',
  primaryCta: { label: 'See the work', href: '#work' },
  secondaryCta: { label: 'Book a 20-min call', href: '/contact' },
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

/** The explicit fork: two audiences, two next steps. */
export const paths = {
  heading: 'Two ways to work with me.',
  lead: 'I am a full-time engineer who also takes on a small number of independent builds. Whichever you are here for, the work is the same standard.',
  options: [
    {
      kind: 'For hiring teams',
      title: 'Hire me as an engineer',
      body: 'I am open to backend and applied-AI roles where the work is genuinely hard — systems with real traffic, real data and real consequences. You get someone who owns a feature from schema to deployment and writes down how it works.',
      points: [
        'Backend architecture, API design and system design (LLD/HLD)',
        'Production GenAI: RAG, agentic workflows, LLM integration',
        'Azure cloud architecture and MLOps pipelines',
        'Strong CS fundamentals — GATE qualified twice, university silver medalist',
      ],
      cta: { label: 'Read my full background', href: '/about' },
      secondary: { label: 'Download résumé', href: '/files' },
    },
    {
      kind: 'For clients',
      title: 'Hire me for a project',
      body: 'Independent, fixed-scope builds for teams who need a working system rather than a pilot. Written plan and fixed price before any code exists, weekly demos of software you can click on, and full handover at the end.',
      points: [
        'Fixed price and delivery date agreed up front',
        'Weekly demos against a running deployment',
        'Documentation and runbook at handover — no lock-in',
        'A small number of clients at a time, deliberately',
      ],
      cta: { label: 'See services', href: '/services' },
      secondary: { label: 'Book a 20-min call', href: '/contact' },
    },
  ],
} as const;

/* Editable from /admin → Stats. */
export const defaultStats = [
  { value: '90', suffix: '%', label: 'Research time removed' },
  { value: '4', suffix: '', label: 'Enterprise AI platforms' },
  { value: '9.2', suffix: '/10', label: 'B.Tech CGPA' },
  { value: '2', suffix: '×', label: 'GATE qualified' },
] as const;

/* ═══════════════════════ ABOUT ═════════════════════ */

export const about = {
  heading: 'I care about the part after the demo.',
  lead: 'Most AI projects die between the notebook and the load balancer. I work on the far side of that gap.',
  body: [
    'I am a Software Development Engineer at LTIMindtree in Bengaluru, where I architect and ship GenAI-powered backend systems that enterprise teams use every day. Not proofs of concept — services with authentication, concurrency limits, cost ceilings and a pager attached.',
    'My work sits across three layers that usually belong to three different people: the backend architecture that makes a system fast and predictable, the AI layer that makes it useful, and the cloud infrastructure that keeps it alive. Owning all three is why the design decisions line up instead of fighting each other.',
    'Underneath that is a deliberate foundation in fundamentals — data structures and algorithms, operating systems, DBMS and system design. It is the reason I can reason about a latency spike or an indexing decision rather than guess at it. I qualified GATE in two consecutive years and graduated as a university silver medalist, and I keep sharpening that base on purpose.',
    'Alongside my full-time role I take on a small number of independent projects. I write the technical version of everything I build in Writeups and Learn — if you want to know how I think before you talk to me, start there.',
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
    {
      role: 'Senior Secondary (Class XII)',
      org: 'Bihar School Examination Board, Patna',
      period: '2021',
      location: '71.2%',
      points: [],
    },
    {
      role: 'Secondary (Class X)',
      org: 'Bihar School Examination Board, Patna',
      period: '2019',
      location: '88%',
      points: [],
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
      detail:
        'Ranked in the top one percent nationally, and course topper in Data Structures & Algorithms with Python.',
    },
  ],
} as const;

/* ═══════════════════════ SKILLS ════════════════════ */

export const skills = [
  {
    group: 'Languages & Fundamentals',
    items: [
      'Python',
      'SQL',
      'Data Structures & Algorithms',
      'OOP',
      'System Design (LLD/HLD)',
      'Operating Systems',
      'DBMS',
    ],
  },
  {
    group: 'Backend',
    items: ['FastAPI', 'REST APIs', 'API & Backend Design', 'Django', 'Docker'],
  },
  {
    group: 'GenAI & ML',
    items: [
      'RAG',
      'LLM Integration (OpenAI, Claude)',
      'LangChain',
      'LangGraph',
      'Model Context Protocol',
      'MLOps',
      'Machine Learning',
    ],
  },
  {
    group: 'Azure',
    items: [
      'App Service',
      'AI Foundry',
      'Azure OpenAI',
      'Cosmos DB',
      'SQL Server',
      'Function App',
      'APIM',
      'Batch Services',
      'Data Factory',
      'VNet',
      'Private Endpoint',
    ],
  },
  { group: 'Data', items: ['MySQL', 'Cosmos DB', 'Vector databases', 'NoSQL'] },
  {
    group: 'Automation & Tooling',
    items: ['n8n', 'Copilot Studio', 'Git & GitHub', 'Postman', 'VS Code'],
  },
] as const;

/* ═══════════════════════ WORK ══════════════════════ */
/* Fallbacks — /admin → Projects is the live source. */

export const defaultProjects = [
  {
    title: 'Sales Intelligence AI',
    impact:
      'Lead generation meant analysts manually researching accounts and missing buyer-intent signals entirely. I built a pipeline that aggregates intent and trigger events, then scores every prospect against the ideal customer profile automatically. Research time dropped by 90% and targeting accuracy rose with it.',
    stack: ['Python', 'FastAPI', 'Azure OpenAI', 'Cosmos DB', 'RAG'],
    metric: '90% less research time',
    featured: true,
  },
  {
    title: 'Enterprise Resource Optimization Engine',
    impact:
      'Hiring teams were drowning in resume data with almost no visibility into which skills were actually available. I built a Python API and batch engine combining exact skill matching with Azure OpenAI semantic embeddings, so recruiters get a ranked shortlist instead of a search box.',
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
    featured: true,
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

/* ═════════════════════ SERVICES ════════════════════ */
/* Freelance only. This page speaks to clients, not employers. */

export const services = {
  heading: 'Freelance engineering, scoped like a contract.',
  lead: 'I take on a small number of independent builds alongside my full-time role. Fixed scope, fixed price, fixed date — agreed in writing before I start.',
  positioning:
    'I am not an agency and I do not subcontract. You work directly with the engineer building the system, which is why the scope stays honest and the timeline stays real.',
  items: [
    {
      title: 'RAG & GenAI Systems',
      body: 'A retrieval system over your own documents, tickets or database that answers accurately and keeps answering accurately. Includes chunking and retrieval strategy, an evaluation harness so quality is measurable, cost controls, and guardrails you can audit.',
      stack: ['LangChain', 'LangGraph', 'Azure OpenAI', 'Vector DBs', 'MCP'],
      good: 'Best for: internal knowledge assistants, document processing, support copilots.',
    },
    {
      title: 'Backend APIs & System Design',
      body: 'FastAPI services designed properly at the LLD/HLD level — clean contracts, predictable latency, sane failure modes, and documentation your team can actually work from. Includes the data model, not just the endpoints.',
      stack: ['Python', 'FastAPI', 'REST', 'Docker', 'SQL'],
      good: 'Best for: new product backends, replacing a prototype, API-first platforms.',
    },
    {
      title: 'Azure Cloud Architecture',
      body: 'App Service, Functions, APIM, Cosmos DB, Data Factory and Batch wired together with VNets and private endpoints, so the system is secure by construction rather than by patch. Includes a cost model before anything is provisioned.',
      stack: ['App Service', 'APIM', 'Cosmos DB', 'VNet', 'Data Factory'],
      good: 'Best for: moving off a single VM, security review remediation, cost reduction.',
    },
    {
      title: 'Database & Data Architecture',
      body: 'Schema design, indexing strategy and retrieval design across SQL, NoSQL and vector stores — the layer that decides whether your system is fast at scale or merely fast today. Includes a migration path from where you are now.',
      stack: ['MySQL', 'Cosmos DB', 'Vector DBs', 'NoSQL'],
      good: 'Best for: slow queries, scattered data, a schema that has stopped scaling.',
    },
    {
      title: 'Prototype → Production',
      body: 'You have something that works on someone laptop and needs to work for everyone. Containerisation, deployment pipeline, monitoring, error handling and the hardening that the prototype skipped.',
      stack: ['Docker', 'MLOps', 'Azure', 'CI/CD'],
      good: 'Best for: a demo that got approved and now needs to be real.',
    },
    {
      title: 'Business Process Automation',
      body: 'Repetitive internal work rebuilt as a service that runs on schedule and never forgets a step — n8n or Copilot Studio where they fit, purpose-built Python where they do not.',
      stack: ['n8n', 'Copilot Studio', 'Python', 'Azure Functions'],
      good: 'Best for: manual reporting, data entry, reconciliation, approval chains.',
    },
  ],
  engagements: [
    {
      name: 'Architecture Review',
      duration: '3 – 5 days',
      body: 'I read your codebase and infrastructure, then hand you a written assessment: what will break first, what it will cost to fix, and what to do in what order. Useful before you commit to a rebuild.',
      deliverable: 'Written report + walkthrough call',
    },
    {
      name: 'Focused Build',
      duration: '2 – 6 weeks',
      body: 'One well-defined system delivered end to end — a RAG pipeline, a backend service, an automation. Fixed price against a written scope, weekly demos, full handover.',
      deliverable: 'Deployed system + docs + runbook',
      featured: true,
    },
    {
      name: 'Ongoing Retainer',
      duration: 'Monthly',
      body: 'A set number of days each month for teams who need continuity — iterating on a system I built, or acting as the senior backend voice in the room.',
      deliverable: 'Agreed days per month',
    },
  ],
  process: [
    {
      step: '01',
      title: 'Call',
      body: 'Twenty minutes. You describe the problem; I tell you honestly whether I am the right person for it — including when I am not.',
    },
    {
      step: '02',
      title: 'Scope',
      body: 'A written plan: what gets built, what does not, the price and the delivery date. You approve it before any code exists.',
    },
    {
      step: '03',
      title: 'Build',
      body: 'Weekly demos against a running deployment. You review working software, not a status report, and you can redirect early.',
    },
    {
      step: '04',
      title: 'Hand over',
      body: 'Documentation, runbook and a walkthrough. You own the code and the infrastructure completely — no dependency on me to keep it alive.',
    },
  ],
  faqs: [
    {
      q: 'How do you price work?',
      a: 'Fixed price against a written scope, not hourly. You know the total before I start, and scope changes get re-quoted rather than silently billed.',
    },
    {
      q: 'Can you work with my existing team?',
      a: 'Yes. I am comfortable slotting into an existing codebase and review process, and I would rather leave your team able to maintain the system than build something only I understand.',
    },
    {
      q: 'What time zones do you work across?',
      a: 'I am based in Bengaluru (IST). I have regular overlap with Europe and partial overlap with US East, and I keep a fixed weekly demo slot in your time zone.',
    },
    {
      q: 'Do you sign NDAs?',
      a: 'Yes, routinely, and before you share anything sensitive.',
    },
  ],
} as const;

/* ══════════════════ WRITEUPS / LEARN ═══════════════ */

export const writeupsMeta = {
  heading: 'Writeups',
  lead: 'Field notes from building AI systems that had to work. Architecture decisions, the failure modes nobody warns you about, and what I would do differently.',
  empty:
    'Nothing published here yet. Writeups land as I finish systems worth documenting — check back, or reach out if there is something specific you want to know about.',
} as const;

export const learnMeta = {
  heading: 'Learn',
  lead: 'Structured, hardcore technical deep dives — RAG and MLOps pipelines end to end, backend system design, and database architecture. Full code, real trade-offs, and the reasoning behind every call. Written for engineers about to build the same thing.',
  empty:
    'The first deep dive is in progress. These take a while to write properly, which is rather the point.',
  tracks: [
    { name: 'GenAI Engineering', topics: 'RAG architecture, evaluation, agentic workflows, MCP' },
    { name: 'Backend & System Design', topics: 'FastAPI at scale, LLD/HLD, caching, concurrency' },
    { name: 'Database Architecture', topics: 'Schema design, indexing, vector stores, partitioning' },
    { name: 'MLOps & Cloud', topics: 'Deployment pipelines, monitoring, Azure architecture' },
  ],
} as const;

/* ══════════════════════ CONTACT ════════════════════ */

export const contact = {
  heading: 'Book a 20-minute call.',
  lead: 'Tell me what you are building and what is in the way. I read everything myself and reply within one working day.',
  formNote:
    'Only your email is required. Add a phone number if you would rather talk, and a message if you already know what you need.',
  reasons: [
    'A GenAI or RAG system that needs to reach production',
    'Backend, database or Azure architecture review',
    'An independent build with a defined scope',
    'Engineering roles in backend or applied AI',
  ],
  responseTime: 'Within one working day',
} as const;

export const footer = {
  colophon: 'Built with Astro, Tailwind CSS and MongoDB. Frontend on Cloudflare, API on Render.',
} as const;
