export const PROFILE = {
  brand: 'fajarph',
  wordmark: 'FAJARPH',
  fullName: 'Fajar Putra Herianto',
  firstName: 'Fajar Putra',
  lastName: 'Herianto.',
  initials: 'FP',
  role: 'Full-Stack Web Developer',
  availability: 'Open to roles',
  location: 'Bekasi, West Java · Indonesia',
  summary:
    'Informatics Engineering student at Universitas Paramadina. Building reliable backend services, REST APIs, and PostgreSQL data layers.',
  // Drop your portrait at public/profile.jpg (4:5 works best) and it appears automatically.
  photoUrl: '/profile.jpg',
  cvUrl: '/CV-Fajar-Putra-Herianto.pdf',
  cvFileName: 'CV-Fajar-Putra-Herianto.pdf',
  githubHandle: 'fajarph',
  githubUrl: 'https://github.com/fajarph',
  linkedinUrl: 'https://www.linkedin.com/in/fajarph/',
  email: 'fajarph.dev@gmail.com',
  phoneDisplay: '+62 858-8204-6322',
  phoneHref: 'tel:+6285882046322',
  year: 2026,
};

export const PARTICLE_PILLARS = [
  { label: 'Node.js & Express', tag: 'backend', colorVar: 'var(--s1)' },
  { label: 'PostgreSQL', tag: 'database', colorVar: 'var(--s2)' },
  { label: 'React.js', tag: 'frontend', colorVar: 'var(--s3)' },
  { label: 'REST APIs & Git', tag: 'workflow', colorVar: 'var(--s4)' },
];

export const STATEMENT_COPY = {
  text: 'Most systems don’t fail at the UI. They fail where data moves. I design backend services and REST APIs with Node.js and PostgreSQL, keeping every endpoint predictable, fast and clean.',
  highlights: ['backend', 'services', 'REST', 'APIs'],
};

export const PROJECTS = [
  {
    id: 'sirps',
    index: '01',
    title: 'SiRPS',
    subtitle: 'AI chatbot for computer-networking students',
    role: 'Full-Stack & Mobile Developer',
    category: 'AI · Mobile',
    period: 'Sep 2026 – Present',
    status: 'In progress',
    featured: true,
    description:
      'Android chat client built with Kotlin and Jetpack Compose, backed by an Express and PostgreSQL API. JWT auth, per-user chat history, course-material and RPS retrieval, and a multi-stage RAG pipeline over Gemini or DeepSeek.',
    highlights: [
      'Android client with streaming replies, attachments, searchable history, and profile flows.',
      'JWT-secured Express API with per-user sessions, materials, and RPS records in PostgreSQL.',
      'Multi-stage RAG retrieval over course material with Gemini/DeepSeek provider switching.',
    ],
    stack: ['Kotlin', 'Jetpack Compose', 'Express', 'PostgreSQL', 'Gemini API', 'RAG'],
    repoUrl: 'https://github.com/fajarph/chatbot-apps',
    preview: '/projects/sirps-home.jpg',
    previewLabel: 'sirps · chatbot',
  },
  {
    id: 'agent-finder',
    index: '02',
    title: 'Agent Finder',
    subtitle: 'ML project over real public GitHub data',
    role: 'Full Stack Developer',
    category: 'ML · Data',
    period: '2026',
    status: 'Public repo',
    featured: false,
    description:
      'Educational machine-learning project that finds coding agents and multi-agent terminal tools in public GitHub data, using scikit-learn, FastAPI, and React.',
    highlights: [
      'Feature extraction and classification with scikit-learn.',
      'FastAPI service exposing model predictions.',
      'React frontend for exploring classified repositories.',
    ],
    stack: ['Python', 'scikit-learn', 'FastAPI', 'React'],
    repoUrl: 'https://github.com/fajarph/agent-finder',
    preview: '/projects/agent-finder-home.jpg',
    previewLabel: 'agent-finder · discover',
  },
  {
    id: 'rps',
    index: '03',
    title: 'Rock Paper Scissors',
    subtitle: 'Browser game with clean state handling',
    role: 'Frontend Developer',
    category: 'Frontend',
    period: 'Jul 2022 – Jan 2023',
    status: 'Shipped',
    featured: false,
    description:
      'Developed an interactive web-based game with responsive frontend components, clean state handling, and a simple browser-first experience.',
    highlights: [
      'Responsive layout that holds up from phone to desktop.',
      'Single source of game state, no duplicated or drifting values.',
      'Lightweight, dependency-free browser experience.',
    ],
    stack: ['Next.js', 'React', 'Firebase'],
    repoUrl: '',
    preview: '/projects/rps-home.jpg',
    previewLabel: 'rps · play',
  },
];

export const MORE_PROJECTS = [
  {
    id: 'bowar',
    index: '04',
    title: 'Bowar',
    subtitle: 'Mobile booking app for internet cafés',
    role: 'Full Stack Developer',
    category: 'Full-Stack',
    period: '2026',
    status: 'Public repo',
    featured: false,
    description:
      'Booking app for warnet (internet cafés): find a café, book a PC and time slot, pay via DompetBowar, e-wallet, or bank transfer, and manage wallet balances for members and operators. React + TypeScript PWA frontend on Vite and Tailwind, with an AdonisJS and PostgreSQL backend behind token auth.',
    highlights: [
      'End-to-end booking flow with café, PC, and schedule selection.',
      'Wallet and payment handling for members and operators.',
      'AdonisJS/PostgreSQL API with token authentication and role-based access.',
    ],
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'AdonisJS', 'PostgreSQL'],
    repoUrl: 'https://github.com/fajarph/bowar-app-mobile',
    preview: '/projects/bowar-home.jpg',
    previewLabel: 'bowar · home',
  },
  {
    id: 'notehub',
    index: '05',
    title: 'NoteHub',
    subtitle: 'Notes app with accounts, filters, and exports',
    role: 'Full Stack Developer',
    category: 'Full-Stack',
    period: '2026',
    status: 'Public repo',
    featured: false,
    description:
      'Notes application built with Node.js, Express, EJS, and Tailwind CSS. Accounts with scrypt-hashed passwords, per-user records, full CRUD, bulk actions, soft delete, and JSON/TXT export.',
    highlights: [
      'Scrypt password hashing and session-based auth.',
      'Per-user record isolation across every query.',
      'Atomic JSON persistence with import/export and a spare trash flow.',
    ],
    stack: ['Node.js', 'Express', 'EJS', 'Tailwind CSS'],
    repoUrl: 'https://github.com/fajarph/notehub-uts',
    preview: '/projects/notehub-home.jpg',
    previewLabel: 'notehub · notes',
  },
  {
    id: 'search-pagination',
    index: '08',
    title: 'Search & Pagination',
    subtitle: 'Filtered listing API with a React client',
    role: 'Full Stack Developer',
    category: 'Backend',
    period: '2023',
    status: 'Public repo',
    featured: false,
    description:
      'Search and pagination exercise built with Node.js, Express, React, and PostgreSQL: query parameters drive server-side filtering and paged results.',
    highlights: [
      'Server-side paging with SQL LIMIT/OFFSET.',
      'Search and filters driven by query parameters.',
      'React client reflecting the API contract.',
    ],
    stack: ['Node.js', 'Express', 'React', 'PostgreSQL'],
    repoUrl: 'https://github.com/fajarph/search-pegination',
    preview: '/projects/search-pagination.jpg',
    previewLabel: 'search · pagination',
  },
];


export const STACK_SOURCES = [
  { id: 'node', name: 'Node.js & Express', code: 'API', colorVar: 'var(--s1)' },
  { id: 'pg', name: 'PostgreSQL & DBeaver', code: 'SQL', colorVar: 'var(--s2)' },
  { id: 'react', name: 'React.js & HTML/CSS', code: 'UI', colorVar: 'var(--s3)' },
  { id: 'adonis', name: 'AdonisJS & Postman', code: 'SVC', colorVar: 'var(--s4)' },
];

export const PROJECT_LINEAGE = [
  {
    id: 'sirps-lineage',
    label: 'SiRPS Chatbot',
    badge: 'Full-Stack',
    period: 'Sep 2026 – Present',
    weights: [
      { idx: 0, pct: 45 },
      { idx: 1, pct: 25 },
      { idx: 2, pct: 30 },
    ],
  },
  // {
  //   id: 'pijatin-lineage',
  //   label: 'Pijatin Backend Service',
  //   badge: 'Backend',
  //   period: 'Jun – Sep 2023',
  //   weights: [
  //     { idx: 0, pct: 55 },
  //     { idx: 1, pct: 30 },
  //     { idx: 3, pct: 15 },
  //   ],
  // },
  {
    id: 'rps-lineage',
    label: 'Rock Paper Scissors Web',
    badge: 'Frontend',
    period: 'Jul 2022 – Jan 2023',
    weights: [{ idx: 2, pct: 100 }],
  },
  {
    id: 'core-lineage',
    label: 'REST API & Data Layer',
    badge: 'Core Focus',
    period: 'Active',
    weights: [
      { idx: 0, pct: 50 },
      { idx: 1, pct: 30 },
      { idx: 3, pct: 20 },
    ],
  },
];

export const FALLBACK_REPOS = [
  {
    name: 'SIRPS',
    description:
      'Web-based system integrating React frontend views with Node.js and PostgreSQL backend services.',
    language: 'Full-Stack',
    badge: '2026',
    url: 'https://github.com/fajarph',
  },
  // {
  //   name: 'Pijatin API',
  //   description:
  //     'Server-side REST API architecture, relational database modeling, and backend service communication.',
  //   language: 'Node.js · SQL',
  //   badge: '2023',
  //   url: 'https://github.com/fajarph',
  // },
  {
    name: 'Rock Paper Scissors',
    description:
      'Interactive browser-based game built with clean frontend components and responsive state logic.',
    language: 'JavaScript',
    badge: '2022',
    url: 'https://github.com/fajarph',
  },
];

export const EDUCATION_QUADRANTS = [
  {
    position: 'tl',
    eyebrow: 'Sep 2024 – Present',
    title: 'Paramadina',
    description: 'Bachelor’s Degree in Informatics Engineering at Universitas Paramadina.',
  },
  {
    position: 'tr',
    eyebrow: 'Certification',
    title: 'Binar Academy',
    description: 'Full Stack Web Development Bootcamp graduate.',
  },
  {
    position: 'bl',
    eyebrow: 'Jul 2019 – Jun 2022',
    title: 'SMK Garuda',
    description: 'Computer and Network Engineering at SMK Garuda Nusantara.',
  },
  {
    position: 'br',
    eyebrow: 'Primary Stack',
    title: 'Node + SQL',
    description: 'JavaScript, Express, AdonisJS, PostgreSQL, React, Git, Postman & DBeaver.',
  },
];
