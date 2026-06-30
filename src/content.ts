import type { SiteContent } from "./types";

// ════════════════════════════════════════════════════════════════════════
//  ★ EDIT YOUR CONTENT HERE.
//  Every component renders from this object — there is no copy hardcoded in
//  the JSX. Anything marked `todo` is a visible placeholder to fill before
//  launch. Don't worry about layout here; just the words.
// ════════════════════════════════════════════════════════════════════════

// Phone is intentionally NOT shown on the public site. Set SHOW_PHONE = true
// to surface it in the Contact section.
export const SHOW_PHONE = false;
export const PHONE = "787-587-5347";

export const content: SiteContent = {
  nav: [
    { id: "about", label: "About" },
    { id: "experience", label: "Experience" },
    { id: "projects", label: "Projects" },
    { id: "awards", label: "Awards" },
    { id: "skills", label: "Skills" },
    { id: "education", label: "Education" },
    { id: "contact", label: "Contact" },
  ],

  identity: {
    name: "Joshua Santiago Ibarra",
    title: "Software Engineer · Full Stack Developer",
    location: "Puerto Rico",
    availability: "Available Dec 2026",
    statement:
      "Full-stack engineer with research roots in real-time data systems and mobile apps, now working at the intersection of software and applied AI.",
    email: "joshuasantiago111@gmail.com",
    links: [
      { label: "GitHub", href: "https://github.com/jSantiago318", icon: "github", primary: true },
      { label: "LinkedIn", href: "https://www.linkedin.com/in/josantiagoiba", icon: "linkedin", primary: true },
      { label: "Email", href: "mailto:joshuasantiago111@gmail.com", icon: "email", primary: true },
      { label: "Résumé", href: "/resume.pdf", icon: "doc", primary: true },
      { label: "ORCID", href: "https://orcid.org/0000-0001-9472-8104", icon: "orcid" },
      {
        label: "Stack Overflow",
        href: "https://stackoverflow.com/users/7696261/joshua-santiago",
        icon: "stackoverflow",
      },
    ],
  },

  about: [
    "Undergraduate researcher turned full-stack engineer — I build web and mobile apps, real-time data systems, and tools powered by applied AI.",
    "Bilingual (Spanish · English) — equally comfortable building and collaborating in either.",
  ],

  experience: [
    {
      org: "Oxford Tutors",
      role: "Web Developer Intern",
      location: "San Juan, PR",
      period: "2026 – Present",
      bullets: [
        "Front-end web development — building and maintaining responsive, accessible web pages for the company. Project details under NDA.",
      ],
      tech: [],
    },
    {
      org: "University of Puerto Rico at Mayagüez",
      role: "Undergraduate Researcher — Open-Source Transit Platform",
      period: "Jan 2020 – Jul 2024",
      bullets: [
        "Deployed the OneBusAway (OBA) open-source platform for Mayagüez's Integrated Transit System (TIM); verified it correctly identified all routes and stops with accurate real-time arrival predictions, under the NICR / U.S. DOT “Influencing Travel Behavior via an Open-Source Platform” initiative.",
        "Developed REST API-connected backend servers and real-time data analysis tools to improve transit data accuracy and system reliability.",
        "Contributed to the team-built Travel Transit Tracker (TTT) mobile app for iOS and Android, supporting multimodal travel-data collection. (Now archived.)",
        "Co-authored all three federally published technical reports (Phases 1–3) spanning the four-year initiative.",
      ],
      tech: ["React Native", "Node.js", "REST APIs", "Docker", "DigitalOcean", "Apache/SSL", "OneBusAway", "TransitClock"],
    },
    {
      org: "University of Puerto Rico at Mayagüez",
      role: "Undergraduate Researcher — Machine Learning / Data Analysis",
      period: "Feb 2020 – 2021",
      bullets: [
        "Developed a supervised machine learning model to predict e-scooter trip patterns in Mayagüez, contributing to urban mobility and sustainable transportation research.",
        "Collected, cleaned, and analyzed ridership datasets; applied econometric modeling techniques to study travel behavior and transit usage.",
      ],
      tech: ["Python", "pandas"],
    },
    {
      org: "Android App for Autism Communication",
      role: "Mobile App Developer",
      period: "Aug 2017 – May 2019",
      bullets: [
        "Designed and developed an Android application using AI to provide multiple alternative communication pathways for youth with autism; selected as a finalist at the Intel International Science and Engineering Fair (ISEF 2018).",
        "Won the Oracle Academy Award ($5,000) for outstanding project in the Systems Software category at ISEF 2018; also recognized with the Award for Community Innovation and the Office of Naval Research Naval Science Award (2018).",
      ],
      tech: ["React Native"],
    },
  ],

  projects: [
    {
      name: "Web platform — major contributor",
      blurb:
        "Ongoing contributor to a production web platform: shipped a premium UI redesign, an AI-assisted report editor, the payments flow, and admin tooling across 14+ merged pull requests.",
      tech: [],
      links: [], // private repo — rendered as "Private repository"
    },
    {
      name: "Typing Kitties (TKIT)",
      blurb:
        "A browser-based typing game built on a custom Phaser 3 / TypeScript engine — scene management, a vintage CRT-aesthetic loading screen (animated progress bars, scanlines, flicker), accounts and persistent stats via Supabase, and warm-start state in localStorage. Deployed on Vercel.",
      tech: ["TypeScript", "React", "Phaser 3", "Supabase", "Vercel"],
      links: [{ label: "typingkitties.com", href: "https://www.typingkitties.com", icon: "external" }],
    },
    {
      name: "Academic coursework (Java)",
      blurb:
        "University projects for Advanced Programming at UPRM — 8bit-snake (a Snake game) and Dinner-dash (a team project).",
      tech: ["Java"],
      links: [
        { label: "8bit-snake", href: "https://github.com/jSantiago318/8bit-snake", icon: "github" },
        { label: "Dinner-dash", href: "https://github.com/jSantiago318/Dinner-dash", icon: "github" },
      ],
    },
  ],

  // Collapsed into four scannable buckets, plain comma lists (no proficiency gauges).
  skills: [
    {
      label: "Languages",
      items: [
        { name: "JavaScript" },
        { name: "TypeScript" },
        { name: "Node.js" },
        { name: "Python (pandas, data analysis)" },
        { name: "C" },
      ],
    },
    {
      label: "Frontend & Mobile",
      items: [
        { name: "React" },
        { name: "React Native" },
        { name: "Phaser 3" },
        { name: "HTML" },
        { name: "CSS" },
      ],
    },
    {
      label: "Backend & Infrastructure",
      items: [
        { name: "REST APIs" },
        { name: "PostgreSQL" },
        { name: "MySQL" },
        { name: "Supabase" },
        { name: "Docker" },
        { name: "Apache" },
        { name: "Git/GitHub" },
        { name: "DigitalOcean" },
        { name: "Vercel" },
        { name: "Linux/Ubuntu" },
      ],
    },
    {
      label: "AI & Learning",
      items: [
        { name: "Claude" },
        { name: "ChatGPT" },
        { name: "Gemini" },
        { name: "Systems programming in C" },
        { name: "Shell scripting & Linux internals" },
        { name: "Elixir / Phoenix" },
      ],
      note: "AI tools used daily for development, prompt testing, and debugging; the last three are in active learning.",
    },
  ],

  education: [
    {
      school: "Holberton Coding School",
      location: "San Juan, PR",
      credential: "Certificate — Software Engineering Intensive Program",
      period: "Feb 2026 – Nov 2026",
    },
    {
      school: "University of Puerto Rico at Mayagüez",
      location: "Mayagüez, PR",
      // Kept verbatim — the degree was not completed.
      credential: "Completed coursework toward a B.S. in Software Engineering",
      period: "Aug 2019 – Aug 2024",
      coursework: [
        "Advanced Programming",
        "Introduction to Software Engineering",
        "Data Structures",
        "Design and Analysis of Algorithms",
        "Artificial Intelligence",
      ],
    },
  ],

  awards: [
    {
      title: "Oracle Academy Award — $5,000 for outstanding project in Systems Software",
      org: "Intel ISEF 2018",
    },
    { title: "Presenter & Finalist, Intel ISEF 2018 (Pittsburgh, PA); Interpreter, Intel ISEF 2019 (Phoenix, AZ)" },
    { title: "Award for Community Innovation", org: "Society for Science and the Public", year: "2018" },
    { title: "Naval Science Award", org: "Office of Naval Research", year: "2018" },
    { title: "Intel Excellence in Computer Science Award", year: "2018" },
    { title: "U.S. Air Force Certificate of Achievement", year: "2017" },
    { title: "Research Symposium Presenter", year: "2017" },
    { title: "Student Member — Sigma Xi, The Scientific Research Honor Society" },
  ],

  publications: [
    {
      title: "Influencing Travel Behavior via an Open-Source Platform — Phase 3",
      venue: "NICR / U.S. DOT",
      year: "2024",
      doi: "https://doi.org/10.5038/cutr-nicr-y3-3-7",
    },
    {
      title: "Influencing Travel Behavior via an Open-Source Platform — Phase 2",
      venue: "NICR / U.S. DOT",
      year: "2024",
      doi: "https://doi.org/10.5038/cutr-nicr-y2-3-1.2",
    },
    {
      title: "Influencing Travel Behavior via an Open-Source Platform — Phase 1",
      venue: "NICR / U.S. DOT",
      year: "2021",
      doi: "https://doi.org/10.5038/cutr-nicr-y1-3-1.1",
    },
  ],
};
