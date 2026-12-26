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
    idea: "Your deposit is your money. Proof brings it back.",
    summary:
      "Evendoor helps tenants in India get their rent deposit back. It keeps dated photos of the home from the first day and compares them with the last.",
    highlights: [
      "A photo report made on the phone, even without internet",
      "A private link for the landlord, in English and Hindi",
      "Every cut needs a reason, an amount and a bill",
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
    idea: "When an AI app fails, it rarely says so. Tracewise does.",
    summary:
      "Tracewise records every AI call an app makes: the prompt, the answer, the time, the cost, and every silent switch from one model to another.",
    highlights: [
      "A small SDK that hides emails and keys before anything is sent",
      "Alerts and budgets that warn before the bill does",
      "A Prompt Lab that finds the cheapest good answer",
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
    idea: "A big goal, turned into the next seven days.",
    summary:
      "Career OS turns a vague goal into a plan you can follow. It says when a plan is unrealistic, then builds the roadmap, the tasks and the weekly review.",
    highlights: [
      "The AI asks what is missing, then waits for your yes",
      "Three AI providers, so planning goes on when one is full",
      "A weekly coach that reads what slipped and suggests changes",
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
