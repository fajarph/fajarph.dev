export const PROFILE = {
  brand: 'fajarph',
  wordmark: 'FAJARPH',
  fullName: 'Fajar Putra Herianto',
  firstName: 'Fajar Putra',
  lastName: 'Herianto.',
  initials: 'FP',
  role: 'Backend & Full-Stack Web Developer',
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
    title: 'SIRPS',
    subtitle: 'Web-based reporting and information system',
    role: 'Full Stack Developer',
    category: 'Full-Stack',
    period: 'Sep 2026 – Present',
    status: 'In progress',
    featured: true,
    description:
      'Contributing to a web-based system across frontend and backend components: implementing features, managing data flow, and integrating services between the interface and the database.',
    highlights: [
      'Ships features across React views and Node.js services in one codebase.',
      'Keeps data flow predictable between REST endpoints and PostgreSQL.',
      'Aligns frontend state with backend responses so records stay in sync.',
    ],
    stack: ['React', 'Node.js', 'REST API', 'PostgreSQL'],
    repoUrl: '',
    preview: '/projects/sirps.jpg',
    previewLabel: 'sirps · app',
  },
  {
    id: 'pijatin',
    index: '02',
    title: 'Pijatin',
    subtitle: 'Server-side service for a small business platform',
    role: 'Backend Developer',
    category: 'Backend',
    period: 'Jun – Sep 2023',
    status: 'Shipped',
    featured: false,
    description:
      'Built server-side functionality and managed application data, developing backend features and reliable communication with the database.',
    highlights: [
      'Implemented backend features end to end, from route to query.',
      'Modelled records and kept read/write paths consistent.',
      'Validated requests and handled database error states cleanly.',
    ],
    stack: ['Node.js', 'Express', 'REST API', 'PostgreSQL'],
    repoUrl: '',
    preview: '/projects/pijatin.jpg',
    previewLabel: 'pijatin · api',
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
    stack: ['JavaScript', 'HTML', 'CSS'],
    repoUrl: '',
    preview: '/projects/rps.jpg',
    previewLabel: 'rps · play',
  },
];

export const MORE_PROJECTS = [
  {
    id: 'campus-ai',
    index: '04',
    title: 'NetBot',
    subtitle: 'AI learning assistant for computer networking',
    role: 'Full Stack Developer',
    category: 'AI · Full-Stack',
    period: '2026',
    status: 'Public repo',
    featured: false,
    description:
      'Chatbot focused on computer-networking lessons, built with React, Node.js/Express, PostgreSQL and the Anthropic Claude API. JWT auth, per-user chat sessions, and conversation context across messages.',
    highlights: [
      'JWT authentication with protected chat routes.',
      'PostgreSQL schema for users, sessions, and messages.',
      'React chat interface with conversation history and context handling.',
    ],
    stack: ['React', 'Express', 'PostgreSQL', 'JWT', 'Claude API'],
    repoUrl: 'https://github.com/fajarph/campus-ai',
    preview: '/projects/campus-ai.jpg',
    previewLabel: 'netbot · chat',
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
    preview: '/projects/notehub.jpg',
    previewLabel: 'notehub · notes',
  },
  {
    id: 'agent-finder',
    index: '06',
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
    preview: '/projects/agent-finder.jpg',
    previewLabel: 'agent-finder · search',
  },
  {
    id: 'search-pagination',
    index: '07',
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
    label: 'SIRPS Web System',
    badge: 'Full-Stack',
    period: 'Sep 2026 – Present',
    weights: [
      { idx: 0, pct: 45 },
      { idx: 1, pct: 25 },
      { idx: 2, pct: 30 },
    ],
  },
  {
    id: 'pijatin-lineage',
    label: 'Pijatin Backend Service',
    badge: 'Backend',
    period: 'Jun – Sep 2023',
    weights: [
      { idx: 0, pct: 55 },
      { idx: 1, pct: 30 },
      { idx: 3, pct: 15 },
    ],
  },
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
  {
    name: 'Pijatin API',
    description:
      'Server-side REST API architecture, relational database modeling, and backend service communication.',
    language: 'Node.js · SQL',
    badge: '2023',
    url: 'https://github.com/fajarph',
  },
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
