// Every fact on the site lives here. Source: Joshua's résumé PDF of 8 Dec 2026, plus what his brief confirms.
// Edit words here, not in the components.

export const EMAIL = 'joshuasantiago111@gmail.com';
const BASE = import.meta.env.BASE_URL;
export const RESUME = `${BASE}resume.pdf`;
export const MEDIA = `${BASE}media/`;

export const links = {
  github: 'https://github.com/jSantiago318',
  linkedin: 'https://www.linkedin.com/in/josantiagoiba',
  orcid: 'https://orcid.org/0000-0001-9472-8104',
  stackoverflow: 'https://stackoverflow.com/users/7696261/joshua-santiago',
  typingKitties: 'https://www.typingkitties.com',
  transitCode: 'https://github.com/jSantiago318/mayaguez-OneBusAway-implementation',
};

export const hero = {
  role: 'Software Developer · Full-stack engineer',
  place: 'Puerto Rico',
  status: 'Open to work · Available Dec 2026',
  name: 'Joshua Santiago Ibarra',
  lede: [
    'I’m a full-stack developer at ',
    'Oxford Tutors',
    ', where I build and run the company’s web software, from the database to the screen.',
  ] as const,
};

export type WorkId = 'oxford' | 'kitties' | 'transit';

export const shipped: { id: WorkId; fig: string; title: string; years: string; line: string }[] = [
  { id: 'oxford', fig: 'Now', title: 'Oxford Tutors', years: '2026–now', line: 'Web software for an education company, end to end.' },
  { id: 'kitties', fig: 'Fig. 1', title: 'Typing Kitties', years: '2023–now', line: 'A browser typing game on my own engine. Live.' },
  { id: 'transit', fig: 'Fig. 2', title: 'Mayagüez bus tracking', years: '2020–24', line: 'OneBusAway, a rider app and three U.S. DOT reports.' },
];

// Joshua still works at Oxford Tutors (2026-12-15): keep this general. No internal systems, vendors, team size or reporting lines.
export const oxford = {
  kind: 'Oxford Tutors · Software Developer · 2026–now',
  role: 'Software Developer · Jun 2026 – now',
  title: 'Software for an education company',
  body: [
    'I joined Oxford Tutors as an intern in June 2026 and stayed on as a developer. I build and run web software for the business, from the database to the screen.',
    'Every change starts as a written spec and goes through tests and review.',
  ],
  note: 'This is my current role, so I keep it general here. I’m happy to walk through the work in an interview.',
};

export const kitties = {
  kind: 'My own project · 2023–now',
  title: 'Typing Kitties',
  body: 'A typing game on my own engine. Type words without mistakes to build a combo, collect cats on the street, and spend coins on a skill tree. Your progress saves to your account.',
  built: 'Phaser 3, TypeScript and React. Hosted on Vercel, with Supabase for saves.',
  cta: 'Play it at typingkitties.com',
  caption: 'Fig. 1 · Typing Kitties, recorded in the browser at typingkitties.com.',
};

export const transit = {
  kind: 'University of Puerto Rico at Mayagüez · Research team · 2020–2024',
  title: 'Real-time bus tracking for Mayagüez',
  body: [
    'Funded by NICR and the U.S. Department of Transportation. I set up OneBusAway, an open-source real-time transit system, for the Mayagüez bus network, and built backend services and data tools to make the bus data more accurate.',
    'Our team published Travel Transit Tracker, a rider app, on Google Play and the App Store.',
  ],
  reportsLead: 'I co-authored the three published reports, ',
  reportsTitle: 'Influencing Travel Behavior via an Open-Source Platform',
  reports: [
    { label: 'Phase 1', year: '2021', href: 'https://doi.org/10.5038/cutr-nicr-y1-3-1.1', title: 'Phase 1: Implementation of OneBusAway' },
    { label: 'Phase 2', year: '2024', href: 'https://doi.org/10.5038/cutr-nicr-y2-3-1.2', title: 'Phase 2' },
    { label: 'Phase 3', year: '2024', href: 'https://doi.org/10.5038/cutr-nicr-y3-3-7', title: 'Phase 3: Transforming Multimodal Travel Behavior Data to Support Traffic Congestion Reduction Strategies' },
  ],
  flow: [
    ['Traccar', 'bus GPS'],
    ['TransitClock', 'arrival predictions'],
    ['OneBusAway', 'real-time transit server'],
    ['Travel Transit Tracker', 'rider app, Google Play and App Store'],
  ] as const,
  figure: 'Fig. 2 · The real-time stack, deployed with Docker on DigitalOcean.',
};

export const also = [
  { title: 'Solo el Periódico', meta: 'Holberton final project · 2026', body: 'A phone-first restaurant menu shown as a 3D newspaper, opened from a QR code. TypeScript and Three.js, with automated tests.' },
  { title: 'Assistive Communication App for Autism', meta: 'Android app · 2017–2019', body: 'A React Native app that uses AI to give kids with autism other ways to communicate. It won awards in 2018, including the Naval Science Award from the Office of Naval Research.' },
];

export const experience = [
  { when: 'Jun 2026 – now', role: 'Software Developer', org: 'Oxford Tutors', note: 'Started as an intern (Jun–Aug 2026), then stayed on as a developer. I write the specs and put every change through tests and review.' },
  { when: 'Jan 2020 – Jul 2024', role: 'Undergraduate Researcher, Open-Source Transit Platform', org: 'University of Puerto Rico at Mayagüez · NICR / U.S. DOT', note: 'Real-time bus tracking for Mayagüez, a rider app, and three published reports.' },
  { when: 'Feb 2020 – 2021', role: 'Undergraduate Researcher, Machine Learning and Data Analysis', org: 'University of Puerto Rico at Mayagüez', note: 'A model that predicts e-scooter trip patterns, from collecting and cleaning the ridership data onward.' },
];

export const education = [
  { when: 'Feb – Nov 2026', role: 'Holberton School', org: 'Certificate, Software Engineering Intensive Program' },
  { when: 'Aug 2019 – Aug 2024', role: 'University of Puerto Rico at Mayagüez', org: 'Coursework toward a B.S. in Software Engineering' },
];

export const tools = 'TypeScript, React, Next.js, Node.js, tRPC, Prisma, PostgreSQL and Supabase, deployed on Vercel and Cloudflare Workers. Also Python, React Native and Phaser 3.';

export const about = [
  'I’m based in Puerto Rico, and I work in English and Spanish.',
  'Off the clock I do judo and wrestling, with Pan American and Central American titles. I also play tabletop games and paint miniatures.',
];
