/* ════════════════════════════════════════════════════════════
   SITE CONTENT — edit everything here, the sections read from it.
   Replace the placeholder projects / links with your real ones.
   ════════════════════════════════════════════════════════════ */

export const SITE = {
  name: "Krishna Kant Singh",
  initials: "KKS",
  role: "Software Developer",
  email: "my.kk.works@gmail.com",
  location: "India",
  timezone: "Asia/Kolkata",
  available: true,
};

export const SOCIALS = [
  { label: "GitHub",   href: "https://github.com/kksingh069" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/krishna-kant2/" },
  { label: "X / Twitter", href: "https://x.com/" },
  { label: "LeetCode", href: "https://leetcode.com/" },
];

export const NAV = [
  { label: "About",   target: "#about" },
  { label: "AI",      target: "#ai" },
  { label: "Work",    target: "#work" },
  { label: "Principles", target: "#principles" },
  { label: "Process", target: "#process" },
  { label: "Contact", target: "#contact" },
];

/* ── Capabilities (Mondragon-style staggered list) ─────────── */
export const CAPABILITIES = [
  {
    title: "Full-Stack Development",
    note: "Ideas → production-ready web apps",
    tags: ["Next.js", "React", "Node.js"],
    art: "orbit",
    indent: 0,
  },
  {
    title: "Frontend Engineering",
    note: "Fast, typed, accessible interfaces",
    tags: ["TypeScript", "Tailwind", "a11y"],
    art: "mesh",
    indent: 3,
  },
  {
    title: "APIs & Backend",
    note: "REST APIs, auth, SQL and databases",
    tags: ["Express", "PostgreSQL", "MongoDB"],
    art: "wave",
    indent: 1,
  },
  {
    title: "AI & LLM Apps",
    note: "Model fallbacks, tracing and cost control",
    tags: ["LangGraph", "Gemini", "Groq"],
    art: "grid",
    indent: 4,
  },
  {
    title: "Motion & 3D",
    note: "Scroll animation, WebGL, real-time",
    tags: ["GSAP", "Three.js", "Framer Motion"],
    art: "blocks",
    indent: 2,
  },
  {
    title: "UI Design",
    note: "A designer's eye for what I build",
    tags: ["Figma", "Design systems", "UX"],
    art: "pulse",
    indent: 5,
  },
];

/* ── Selected work ─────────────────────────────────────────────
   Add a project = add one object here. Every field below shows up
   in the card AND in the glass drawer that opens when it's clicked.

   cover:  "aether" | "monolith" | "pulse" | "drift"  (generated art)
   image:  optional — "/work/my-project.jpg" (put the file in /public/work)
           when set, the real image is used instead of the generated art
   live / code: URLs — leave "" to hide the button
   ───────────────────────────────────────────────────────────── */
export const PROJECTS = [
  {
    id: "evendoor",
    index: "01",
    title: "Evendoor",
    kind: "Rent deposit app for tenants",
    year: "2026",
    tags: ["Next.js", "Express", "PostgreSQL"],
    cover: "",
    image: "/work/evendoor.jpg",
    role: "Full-stack: idea, design, API, database",
    duration: "Built in phases, Dec 2026",
    summary:
      "Evendoor helps tenants in India get their rent deposit back. It keeps dated photos of the home from the first day, compares them with the last day, and lets the tenant and the landlord settle every cut with a reason, an amount and a bill.",
    highlights: [
      "Move-in report on the phone: room-by-room photos and a dated PDF, made in the browser even without internet",
      "Private link for the landlord, with no account needed, in English and Hindi",
      "Fair settlement: a cut can be explained, lowered or removed, never raised, and the app works out the refund",
      "Checks a rent agreement inside the browser, so the document is never uploaded for it",
      "A letter with the amount, a last date and the proof, for when the money doesn't come",
      "Every PDF gets a fingerprint and a date, so anyone can check that it was not changed",
      "Admin area that shows counts and progress, but never people's photos or papers",
    ],
    metrics: [
      { value: "128", unit: "", label: "automated tests" },
      { value: "2", unit: "", label: "languages for landlords" },
      { value: "$0", unit: "", label: "to run" },
    ],
    live: "https://evendoor.vercel.app",
    code: "https://github.com/kksingh069/evendoor",
  },
  {
    id: "tracewise",
    index: "02",
    title: "Tracewise",
    kind: "LLM observability platform",
    year: "2026",
    tags: ["Next.js", "Express", "PostgreSQL"],
    cover: "pulse",
    image: "",
    role: "Full-stack: design, API, database, SDK",
    duration: "Built in phases, Dec 2026",
    summary:
      "Tracewise records every AI call an app makes — prompt, response, model, latency, tokens and cost — and shows every fallback between models, so teams can find slow calls and catch silent failures before users do.",
    highlights: [
      "Zero-dependency JavaScript SDK that batches traces in the background, retries safely and masks emails, phone numbers and API keys before anything leaves the app",
      "Dashboard built on PostgreSQL stored functions: p95 latency, error and fallback rates, cost per model, in the viewer's own time zone",
      "Alerts on error rate, latency or cost to Slack/Discord, monthly budgets with 80% and 100% warnings",
      "Prompt Lab: exact token counts, a shorter rewrite of any prompt, and a blind-scored test across models that picks the cheapest good answer",
      "Evals with pass rules (valid JSON, word limits, AI judge) to catch a worse prompt before it ships",
      "Teams with owner / member / viewer roles, single-use invite links and a full audit log",
      "GitHub and Google sign-in (PKCE), database sessions, hashed API keys shown once, CSRF and SSRF protection",
    ],
    metrics: [
      { value: "88", unit: "", label: "API tests" },
      { value: "8", unit: "", label: "SQL migrations" },
      { value: "$0", unit: "", label: "to run" },
    ],
    live: "https://tracewise-web.vercel.app",
    code: "https://github.com/kksingh069/tracewise",
  },
  {
    id: "career-os",
    index: "03",
    title: "Career OS",
    kind: "AI career planning app",
    year: "2026",
    tags: ["Next.js", "LangGraph", "MongoDB"],
    cover: "aether",
    image: "",
    role: "Full-stack development, AI planning",
    duration: "Side project, 2026",
    summary:
      "Career OS helps people turn a vague goal into a realistic plan: AI understands the goal and its constraints, warns when a plan is unrealistic, then creates editable roadmaps, tasks and routines — and reviews progress over time.",
    highlights: [
      "AI planning flow built with LangGraph: classify the goal, ask what's missing, then draft a plan the user approves",
      "Model fallbacks across Gemini, Groq and local Ollama, so planning keeps working when one provider hits its limit",
      "Every AI call traced in Tracewise: which model answered, each fallback, tokens and prompt version",
      "Drag-and-drop roadmaps and tasks, progress charts and email reminders",
      "Guided templates by domain plus a fully custom path for goals that fit no category",
    ],
    metrics: [
      { value: "3", unit: "", label: "AI providers" },
      { value: "2", unit: "", label: "planning paths" },
      { value: "Live", unit: "", label: "on Vercel" },
    ],
    live: "https://career-os-beige-tau.vercel.app",
    code: "",
  },
];

/* ── Process (pinned horizontal scroll) ────────────────────── */
export const PROCESS = [
  {
    no: "01",
    title: "Plan",
    body: "I start with the why — goals, users, constraints. Requirements turn into a clear architecture and tech stack.",
    deliverables: ["Requirements", "Architecture", "Tech audit"],
  },
  {
    no: "02",
    title: "Prototype",
    body: "Quick wireframes and a working prototype, plus API contracts — so we can test the idea before writing the real thing.",
    deliverables: ["Wireframes", "Prototype", "API contracts"],
  },
  {
    no: "03",
    title: "Build",
    body: "Clean, typed, component-driven code with tests. Front end, back end and data, tuned for real devices, not just my laptop.",
    deliverables: ["Full-stack build", "Tests & CI", "QA on devices"],
  },
  {
    no: "04",
    title: "Ship",
    body: "Deployment, monitoring and performance budgets locked in. Then we ship — and I stay around to iterate.",
    deliverables: ["Deployment", "Lighthouse 90+", "Docs & handover"],
  },
];

/* ── Swiss "Principles" section ──────────────────────────── */
export const PRINCIPLES = [
  { no: "01", title: "Readable code first", body: "Code is read far more than it's written. Clear names, small functions and types do the talking." },
  { no: "02", title: "Systems over screens", body: "Components, APIs and tests — so the hundredth feature is as solid as the first." },
  { no: "03", title: "Ship, then sharpen", body: "Working software beats perfect plans. Ship small, measure, then improve what matters." },
  { no: "04", title: "Fast is a feature", body: "Beautiful is pointless at 4 seconds. Performance budgets are part of the build." },
];

/* ── Toolkit marquee ───────────────────────────────────────── */
export const TOOLKIT_A = ["Next.js", "React", "TypeScript", "JavaScript", "Node.js", "Express", "PostgreSQL", "MongoDB"];
export const TOOLKIT_B = ["Tailwind", "shadcn/ui", "LangGraph", "Gemini", "GSAP", "Three.js", "Figma", "Vercel"];
