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
  resume: "", // put the PDF in /public and write its path here, like "/krishna-kant-singh-resume.pdf": the download buttons then appear
};

export const SOCIALS = [
  { label: "GitHub",   href: "https://github.com/kksingh069" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/krishna-kant2/" },
  { label: "X", href: "https://x.com/kksingh069" },
  // Hidden for now: write the profile link and remove the two slashes
  // { label: "LeetCode", href: "https://leetcode.com/u/your-name" },
];

export const NAV = [
  { label: "About",   target: "#about" },
  { label: "Work",    target: "#work" },
  { label: "Process", target: "#process" },
  { label: "Contact", target: "#contact" },
];

/* ── Capabilities (Mondragon-style staggered list) ─────────── */
export const CAPABILITIES = [
  {
    title: "Full-Stack Development",
    note: "Ideas → production-grade products",
    tags: ["Next.js", "React", "Node.js"],
    art: "orbit",
    indent: 0,
  },
  {
    title: "Frontend Engineering",
    note: "High-performance, accessible interfaces",
    tags: ["JavaScript", "Tailwind", "a11y"],
    art: "mesh",
    indent: 3,
  },
  {
    title: "APIs & Backend",
    note: "Resilient APIs, secure access, robust data models",
    tags: ["Express", "PostgreSQL", "MongoDB"],
    art: "wave",
    indent: 1,
  },
  {
    title: "AI & LLM Apps",
    note: "Fallbacks, observability, cost control",
    tags: ["LangGraph", "Gemini", "Groq"],
    art: "grid",
    indent: 4,
  },
  {
    title: "Motion & 3D",
    note: "Immersive motion, WebGL, real-time rendering",
    tags: ["GSAP", "Three.js", "Framer Motion"],
    art: "blocks",
    indent: 2,
  },
  {
    title: "Interface Craft",
    note: "Visual precision, down to the last pixel",
    tags: ["Figma", "Component systems", "UX"],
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
    folder: "paper", // colour of its folder: paper, blue or red
    year: "2026",
    tags: ["Next.js", "Express", "PostgreSQL"],
    cover: "",
    image: "/work/evendoor.jpg",
    role: "Full-stack: concept, interface, API, database",
    duration: "Built in phases, Dec 2026",
    idea: "Your deposit is your money. Proof brings it back.",
    summary:
      "Evendoor helps tenants in India get their rent deposit back. It keeps dated photos of the home from the first day and compares them with the last.",
    highlights: [
      "A photo report made on the phone, even without internet",
      "A private link for the landlord, in English and Hindi",
      "Every cut needs a reason, an amount and a bill",
    ],
    hard:
      "Rent agreements hold Aadhaar and PAN numbers, so the agreement is read inside the browser and never leaves the device. That ruled out AI. Plain rules do the reading, and the page says what they can miss.",
    screen: "/work/evendoor-app.webp", // the real app, shown in the drawer
    live: "https://evendoor.vercel.app",
    code: "https://github.com/kksingh069/evendoor",
  },
  {
    id: "tracewise",
    index: "02",
    title: "Tracewise",
    kind: "LLM observability platform",
    folder: "blue",
    year: "2026",
    tags: ["Next.js", "Express", "PostgreSQL"],
    cover: "pulse",
    image: "",
    role: "Full-stack: interface, API, database, SDKs",
    duration: "Built in phases, Dec 2026",
    idea: "When an AI app fails, it rarely says so. Tracewise does.",
    summary:
      "Tracewise records every AI call an app makes: the prompt, the answer, the time, the cost, and every silent switch from one model to another. When something breaks, its Investigator says what happened and why.",
    highlights: [
      "An Investigator that reports what broke, since when, and whether it was the AI company, the prompt or the traffic. It uses plain rules, not AI",
      "Better prompts, proven: the old and the new one both run on the real failed calls, and only a winner can be approved",
      "Alerts and budgets that warn before the bill does",
      "A Prompt Lab that finds the cheapest good answer",
      "SDKs for JavaScript and Python that hide emails and keys before anything is sent",
    ],
    hard:
      "A server on Vercel can freeze the moment it replies, before its trace is sent. So the app sends the trace after the reply, and the user never waits for it.",
    screen: "/work/tracewise-app.webp", // the real app, shown in the drawer
    live: "https://tracewise-web.vercel.app",
    code: "https://github.com/kksingh069/tracewise",
  },
  {
    id: "career-os",
    index: "03",
    title: "Career OS",
    kind: "AI career planning app",
    folder: "red",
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
    hard:
      "Free AI models are often busy. Each one gets 25 seconds, then the next one tries. If all are busy, plain rules write the weekly review from the real numbers.",
    screen: "/work/career-os-app.webp", // the real app, shown in the drawer
    live: "https://career-os-beige-tau.vercel.app",
    code: "",
  },
];

/* ── Work done at the job: words only, no company name, links or screens ── */
export const JOB = {
  title: "At work",
  role: "Software Designer at a travel company, 2024 to now",
  projects: [
    {
      title: "Travel booking website",
      did: "Engineered the entire frontend: trip search, tours and activities, integrated with live APIs.",
    },
    {
      title: "Agent dashboard",
      did: "Engineered the frontend travel agents rely on: trips, wallet, reports and package pricing.",
    },
    {
      title: "CRM system",
      did: "Shaped about 70% of the interface, then engineered the whole frontend, rigorous validation and part of the .NET backend.",
    },
  ],
};

/* ── Process (pinned horizontal scroll) ────────────────────── */
export const PROCESS = [
  {
    no: "01",
    title: "Ask",
    body: "Who needs it, and what can go wrong? I write the edge cases down before the code.",
    proof: "Evendoor began with a survey, not an app",
  },
  {
    no: "02",
    title: "Build",
    body: "Small phases. Each one works, is tested and goes online before the next one starts.",
    proof: "Tracewise was built in 12 phases",
  },
  {
    no: "03",
    title: "Improve",
    body: "After launch I look at real use, and fix what is slow or unclear.",
    proof: "Career OS: 8 database trips became 1",
  },
];

/* ── Swiss "Principles" section (hidden: not on the page now) ──────────────────────────── */
export const PRINCIPLES = [
  { no: "01", title: "Readable code first", body: "Code is read far more than it's written. Clear names, small functions do the talking." },
  { no: "02", title: "Systems over screens", body: "Components, APIs and tests — so the hundredth feature is as solid as the first." },
  { no: "03", title: "Ship, then sharpen", body: "Working software beats perfect plans. Ship small, measure, then improve what matters." },
  { no: "04", title: "Fast is a feature", body: "Beautiful is pointless at 4 seconds. Performance budgets are part of the build." },
];

/* ── Toolkit marquee ───────────────────────────────────────── */
/* Small tabs in the Code × Craft panel. A star marks the ones used most. */
export const SKILLS = [
  { title: "Frontend", items: ["React*", "Next.js*", "JavaScript*", "HTML", "CSS", "Tailwind CSS", "GSAP", "Three.js"] },
  { title: "Backend & data", items: ["Node.js*", "Express", "REST APIs", ".NET", "PostgreSQL*", "MongoDB", "SQL"] },
  { title: "AI & tools", items: ["LangGraph", "Gemini", "Groq", "Git & GitHub*", "GitHub Actions", "Vercel", "Figma*"] },
];

export const TOOLKIT_A = ["Next.js", "React", "JavaScript", "Node.js", "Express", "PostgreSQL", "MongoDB"];
export const TOOLKIT_B = ["Tailwind", "shadcn/ui", "LangGraph", "Gemini", "GSAP", "Three.js", "Figma", "Vercel"];
