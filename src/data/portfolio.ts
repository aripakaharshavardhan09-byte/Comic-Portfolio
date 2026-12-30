import projectsJson from '../../public/projects.json';

export interface ProjectLinkManifestItem {
  name: string;
  image: string;
  repo: string | null;
  demo: string | null;
}

export interface ProjectManifest {
  email: string;
  linkedin: string | null;
  github: string | null;
  projects: ProjectLinkManifestItem[];
}

export interface ProjectDetail {
  id: string;
  index: string;
  name: string;
  alternateTitle?: string;
  subtitle: string;
  image: string;
  imageAlt: string;
  repo: string | null;
  demo: string | null;
  summary: string;
  purpose: string;
  problemStatement: string;
  proposedSolution: string;
  contribution: string;
  keyFeatures: string[];
  implementation: string[];
  stack: string[];
  note: string;
  isTeamContribution?: boolean;
}

export interface ExperienceItem {
  role: string;
  organization: string;
  period: string;
  location: string;
  bullets: string[];
}

export interface EducationItem {
  institution: string;
  period: string;
  degree: string;
}

export interface SkillItem {
  label: string;
  projectIds: string[];
}

export interface SkillGroup {
  domain: string;
  core: SkillItem[];
  projectStack: SkillItem[];
}

const manifest = projectsJson as ProjectManifest;

export const CONTACT = {
  surname: 'ARIPAKA',
  continuousName: 'HARSHAVARDHAN',
  firstName: 'HARSHA',
  lastName: 'VARDHAN',
  fullName: 'Aripaka Harsha Vardhan',
  displayName: 'ARIPAKA HARSHA VARDHAN',
  initials: 'AHV',
  role: 'AI & ML Undergraduate · AI Intern · Aspiring Full-Stack Developer',
  roleLines: [
    'AI & ML Undergraduate',
    'AI Intern',
    'Aspiring Full-Stack Developer',
  ],
  location: 'Chodavaram, Visakhapatnam, Andhra Pradesh, India',
  locationShort: 'Chodavaram, Visakhapatnam, Andhra Pradesh',
  educationShort: 'B.Tech AI & ML (2024–2028)',
  affiliationsShort: 'CognitBotz Solutions · C4GT-HUB',
  openingLine:
    'I build tools for exploring documents, managing warehouses and racing with friends.',
  emailUri: manifest.email,
  emailAddress: manifest.email.replace(/^mailto:/i, ''),
  linkedin: 'https://www.linkedin.com/in/harsha-vardhan-aripaka-992381350/',
  github: manifest.github || 'https://github.com/aripakaharshavardhan09-byte',
  resumePdf: '/Harsha-Resume.pdf',
  heroPortrait: '/hero/harsha-foreground.png',
  portrait: '/comic/portrait.webp',
  walkDesktop: '/walk/Harsha-Walk.webm',
  walkMobile: '/walk/Harsha-Mobile.webm',
  poseFallback: '/walk/pose.png',
};

export const ABOUT_PARAGRAPHS: Array<{ text: string; highlights: string[] }> = [
  {
    text: "I'm Aripaka Harsha Vardhan, an Artificial Intelligence and Machine Learning undergraduate at Kakinada Institute of Technology & Science.",
    highlights: [
      'Aripaka Harsha Vardhan',
      'Artificial Intelligence and Machine Learning',
    ],
  },
  {
    text: "I'm currently an AI Intern at CognitBotz Solutions and have contributed to the Student Academic Management System through C4GT-HUB.",
    highlights: [
      'AI Intern',
      'CognitBotz Solutions',
      'Student Academic Management System',
      'C4GT-HUB',
    ],
  },
  {
    text: 'My interests include artificial intelligence, full-stack development, document intelligence, 3D web experiences and real-time applications.',
    highlights: [
      'artificial intelligence',
      'full-stack development',
      'document intelligence',
      '3D web experiences',
      'real-time applications',
    ],
  },
  {
    text: 'I enjoy exploring how intelligent systems and interactive technologies can come together to solve practical problems.',
    highlights: ['intelligent systems', 'interactive technologies'],
  },
];

function findManifestProject(matchName: string): ProjectLinkManifestItem {
  const item = manifest.projects.find((p) => p.name === matchName);
  if (!item) {
    throw new Error(`Missing project "${matchName}" in public/projects.json`);
  }
  return item;
}

const warehouseManifest = findManifestProject('Warehouse Pro');
const chatbotManifest = findManifestProject('CHATBOT+');
const spincleanManifest = findManifestProject('SpinClean');
const neonManifest = findManifestProject('NEON RUSH ARENA');
const samsManifest = findManifestProject('Student Academic Management System');

export const PROJECTS: ProjectDetail[] = [
  {
    id: 'warehouse-pro',
    index: '01',
    name: warehouseManifest.name,
    alternateTitle: 'SmartFulfill X',
    subtitle: 'AI 3D Warehouse Management',
    image: warehouseManifest.image,
    imageAlt:
      'Concept artwork depicting an isometric 3D warehouse digital twin with highlighted aisle and AI copilot panel for Warehouse Pro',
    repo: warehouseManifest.repo,
    demo: warehouseManifest.demo,
    summary:
      'Combines a 3D digital twin, inventory, allocation and fulfillment with a Gemini copilot for operational exceptions.',
    purpose:
      'A warehouse command center bringing together spatial 3D visibility, inventory tracking, order allocation, and fulfillment workflows with AI-assisted exception monitoring.',
    problemStatement:
      'Warehouse operations require coordinated tracking across inventory, allocation, and fulfillment exceptions where flat tables make spatial context harder to inspect.',
    proposedSolution:
      'Combine an interactive 3D digital twin command center with structured inventory and fulfillment workflows alongside a Gemini-powered AI copilot for decision support.',
    contribution:
      'Developed the warehouse command center, 3D digital twin workflows, order and inventory management, smart allocation, fulfillment flows, and Gemini AI copilot integration.',
    keyFeatures: [
      '3D digital twin command center built with Three.js and React Three Fiber',
      'Order, inventory, smart allocation, and fulfillment workflows',
      'Gemini-powered AI copilot for decision support and operational exception monitoring',
    ],
    implementation: [
      'Developed a warehouse command center with a 3D digital twin, order and inventory management, smart allocation, and fulfillment workflows.',
      'Integrated a Gemini-powered AI copilot for decision support and operational exception monitoring.',
    ],
    stack: [
      'Next.js',
      'React',
      'TypeScript',
      'Three.js',
      'React Three Fiber',
      'Prisma',
      'SQLite',
      'Gemini AI',
      'Tailwind CSS',
    ],
    note: 'Concept artwork — illustrative visual, not a live screenshot or measured telemetry.',
  },
  {
    id: 'chatbot-plus',
    index: '02',
    name: chatbotManifest.name,
    subtitle: 'AI Document Intelligence Platform',
    image: chatbotManifest.image,
    imageAlt:
      'Concept artwork showing a glowing assistant above an open book representing CHATBOT+ AI document intelligence',
    repo: chatbotManifest.repo,
    demo: chatbotManifest.demo,
    summary:
      'Supports document questions in a multi-user RAG workspace with OCR, embeddings and semantic search.',
    purpose:
      'A multi-user document intelligence workspace enabling question answering across uploaded documents through OCR, embeddings, and semantic search.',
    problemStatement:
      'Searching and extracting answers from large collections of unstructured documents manually is slow without semantic retrieval and user isolation.',
    proposedSolution:
      'Build a multi-user Retrieval-Augmented Generation (RAG) platform combining OCR ingestion, vector embeddings in pgvector, semantic search, and JWT authentication.',
    contribution:
      'Built the multi-user RAG workspace, integrated REST APIs, JWT authentication, and connected a Python FastAPI document-processing service.',
    keyFeatures: [
      'Multi-user RAG workspace for document question answering',
      'OCR ingestion, embeddings, and semantic search via PostgreSQL & pgvector',
      'REST APIs, JWT-based authentication, and Python document-processing service',
    ],
    implementation: [
      'Built a multi-user RAG workspace for document question answering with OCR, embeddings, and semantic search.',
      'Combined REST APIs, JWT-based authentication, and a Python document-processing service.',
    ],
    stack: [
      'React',
      'TypeScript',
      'Node.js',
      'FastAPI',
      'PostgreSQL',
      'pgvector',
      'Groq',
      'JWT',
    ],
    note: 'Concept artwork — illustrative visual, not a live screenshot.',
  },
  {
    id: 'spinclean',
    index: '03',
    name: spincleanManifest.name,
    subtitle: 'Laundry Service Platform',
    image: spincleanManifest.image,
    imageAlt:
      'Concept artwork showing stacked clean towels in front of a washing machine representing SpinClean',
    repo: spincleanManifest.repo,
    demo: spincleanManifest.demo,
    summary:
      'Offers mobile-first customer and admin dashboards, garment-based pricing and ten-stage laundry order tracking.',
    purpose:
      'A mobile-first laundry service web application connecting customer ordering and admin management around dynamic garment pricing and multi-stage order visibility.',
    problemStatement:
      'Laundry service orders pass through multiple handling stages, making dynamic pricing and transparent status tracking essential on mobile devices.',
    proposedSolution:
      'Deliver separate customer and admin dashboards powered by Next.js, Express.js, and MongoDB with garment-based pricing and a ten-stage tracking workflow.',
    contribution:
      'Developed the mobile-first customer and admin dashboards, dynamic garment pricing, ten-stage tracking workflow, and documented integration specs.',
    keyFeatures: [
      'Mobile-first customer and admin dashboards',
      'Dynamic garment-based pricing workflow',
      'Ten-stage laundry order tracking',
      'Documented integration flows for Razorpay, Google Maps, and coupons',
    ],
    implementation: [
      'Developed a mobile-first application with customer and admin dashboards, dynamic garment pricing, and a ten-stage order tracking workflow.',
      'Documented integrations for Razorpay payment workflows, Google Maps, and coupon management.',
    ],
    stack: ['Next.js', 'React', 'Express.js', 'MongoDB', 'Tailwind CSS'],
    note: 'Concept artwork. Payment (Razorpay), Google Maps, and coupon integrations were documented only — live payments are not claimed.',
  },
  {
    id: 'neon-rush-arena',
    index: '04',
    name: neonManifest.name,
    subtitle: 'Multiplayer 3D Racing Game',
    image: neonManifest.image,
    imageAlt:
      'Concept artwork showing a wet neon-lit coastal racing circuit at night representing NEON RUSH ARENA',
    repo: neonManifest.repo,
    demo: neonManifest.demo,
    summary:
      'Pairs smartphones by QR code for local multiplayer racing with touch and gyroscope controls, procedural circuits and exhibition mode.',
    purpose:
      'An interactive 3D local-network multiplayer racing game that turns players’ smartphones into wireless controllers via QR-code pairing.',
    problemStatement:
      'Local multiplayer games often require dedicated hardware controllers and manual setup before players can join a race.',
    proposedSolution:
      'Use QR-code pairing over Socket.IO and Express.js so smartphones connect directly as touch and gyroscope controllers for a browser-based Three.js arena.',
    contribution:
      'Developed QR-code smartphone pairing, local-network multiplayer networking, touch and gyroscope controls, procedural circuits, host controls, and exhibition mode.',
    keyFeatures: [
      'QR-code smartphone pairing for local-network multiplayer',
      'Touch and gyroscope smartphone controller inputs',
      'Procedural racing circuits and host controls',
      'Automated exhibition mode',
    ],
    implementation: [
      'Developed an interactive racing game with QR-code smartphone pairing, local-network multiplayer, and touch and gyroscope controls.',
      'Implemented procedural racing circuits, host controls, and an automated exhibition mode.',
    ],
    stack: ['JavaScript', 'Three.js', 'Socket.IO', 'Express.js', 'Vite'],
    note: 'Concept artwork — illustrative visual, not an actual gameplay screenshot.',
  },
  {
    id: 'student-academic-management',
    index: '05',
    name: samsManifest.name,
    subtitle: 'C4GT-HUB Team 08 · CTPO Module',
    image: samsManifest.image,
    imageAlt:
      'Concept artwork showing a graduation cap resting on green hardcover books with a university corridor behind, representing the Student Academic Management System',
    repo: samsManifest.repo,
    demo: samsManifest.demo,
    summary:
      'Team contribution featuring CTPO interfaces, branch-wise student management, marks, timetables and risk analysis.',
    purpose:
      'A collaborative team contribution under RCTS Lab, IIIT Hyderabad (C4GT-HUB Team 08), focusing on the Chief Training and Placement Officer (CTPO) module for academic workflows.',
    problemStatement:
      'Academic departments need unified interfaces for managing student records, courses, attendance, marks, timetables, and student risk analysis.',
    proposedSolution:
      'Build reusable, responsive frontend interfaces using React.js, Tailwind CSS, and shadcn/ui for the CTPO module inside the shared team application.',
    contribution:
      'Contributed to the CTPO module as part of Team 08 under RCTS Lab, IIIT Hyderabad — building responsive frontend workflows and collaborating on debugging and UI usability.',
    keyFeatures: [
      'Record, course, attendance, and marks management (add, update, search, view)',
      'Branch-wise student management',
      'Timetable management and student risk analysis interfaces',
    ],
    implementation: [
      'Developed record, course, attendance, and marks management with add, update, search, and view workflows.',
      'Implemented branch-wise student management, academic marks tracking, timetable management, and student risk analysis.',
    ],
    stack: ['React', 'Tailwind CSS', 'shadcn/ui'],
    note: 'Concept artwork. Team contribution — no real student records are displayed.',
    isTeamContribution: true,
  },
];

export const EXPERIENCE: ExperienceItem[] = [
  {
    role: 'AI Intern',
    organization: 'CognitBotz Solutions',
    period: 'December 2026 – Present',
    location: 'Centre of Excellence for AI & Deep Tech, KIET Campus, Kakinada',
    bullets: [
      'Selected for a six-month internship focused on Artificial Intelligence and Deep Tech.',
      'Internship focused on technical training, skill development, and hands-on application of theoretical knowledge.',
    ],
  },
  {
    role: 'Junior Developer',
    organization: 'C4GT-HUB',
    period: 'August 2026 – Present',
    location:
      'Under RCTS Lab, IIIT Hyderabad · Student Academic Management System | Team 08',
    bullets: [
      'Contributed to the development of the Student Academic Management System, focusing on the Chief Training and Placement Officer (CTPO) module.',
      'Developed responsive and reusable frontend interfaces using React.js, Tailwind CSS, and shadcn/ui.',
      'Implemented branch-wise student management, academic marks tracking, timetable management, and student risk analysis.',
      'Collaborated with the development team to debug issues, improve UI usability, and enhance application functionality.',
    ],
  },
];

export const EDUCATION: EducationItem[] = [
  {
    institution: 'Kakinada Institute of Technology & Science',
    period: '2024–2028',
    degree:
      'B.Tech in Artificial Intelligence & Machine Learning | Third Year, Second Semester',
  },
  {
    institution: 'Sri Chaitanya Junior College, Anakapalle',
    period: '2022–2024',
    degree: 'Intermediate',
  },
];

export const PROFESSIONAL_SUMMARY =
  'B.Tech undergraduate specializing in Artificial Intelligence and Machine Learning, currently an AI Intern at CognitBotz Solutions, with prior experience as a Junior Developer Intern at C4GT-HUB (KIET). Skilled in Python, JavaScript, SQL, React.js, Node.js, Large Language Models (LLMs), and Retrieval-Augmented Generation (RAG). Hands-on experience in full-stack development, AI-powered document intelligence, 3D digital twins, and real-time multiplayer applications. Passionate about applying emerging technologies to solve real-world problems and developing innovative, scalable, and user-centric software solutions.';

export const SKILL_GROUPS: SkillGroup[] = [
  {
    domain: 'Programming Languages',
    core: [
      { label: 'Python', projectIds: ['chatbot-plus'] },
      { label: 'JavaScript', projectIds: ['neon-rush-arena'] },
      { label: 'TypeScript', projectIds: ['warehouse-pro', 'chatbot-plus'] },
      { label: 'Java (Basics)', projectIds: [] },
    ],
    projectStack: [],
  },
  {
    domain: 'Frontend Development',
    core: [
      {
        label: 'React.js',
        projectIds: [
          'warehouse-pro',
          'chatbot-plus',
          'spinclean',
          'student-academic-management',
        ],
      },
      { label: 'Next.js', projectIds: ['warehouse-pro', 'spinclean'] },
      { label: 'HTML', projectIds: [] },
      { label: 'CSS', projectIds: [] },
      {
        label: 'Tailwind CSS',
        projectIds: [
          'warehouse-pro',
          'spinclean',
          'student-academic-management',
        ],
      },
      { label: 'shadcn/ui', projectIds: ['student-academic-management'] },
      { label: 'Vite', projectIds: ['neon-rush-arena'] },
    ],
    projectStack: [],
  },
  {
    domain: 'Backend Development',
    core: [
      { label: 'Node.js', projectIds: ['chatbot-plus'] },
      { label: 'Express.js', projectIds: ['spinclean', 'neon-rush-arena'] },
      { label: 'FastAPI', projectIds: ['chatbot-plus'] },
      { label: 'REST APIs', projectIds: ['chatbot-plus'] },
      { label: 'Socket.IO', projectIds: ['neon-rush-arena'] },
      { label: 'JWT', projectIds: ['chatbot-plus'] },
    ],
    projectStack: [],
  },
  {
    domain: 'Artificial Intelligence',
    core: [
      { label: 'Machine Learning', projectIds: [] },
      { label: 'LLMs', projectIds: ['warehouse-pro', 'chatbot-plus'] },
      { label: 'RAG', projectIds: ['chatbot-plus'] },
      { label: 'Gemini AI', projectIds: ['warehouse-pro'] },
      { label: 'Groq', projectIds: ['chatbot-plus'] },
    ],
    projectStack: [],
  },
  {
    domain: 'Databases',
    core: [
      { label: 'SQL', projectIds: ['warehouse-pro', 'chatbot-plus'] },
      { label: 'MongoDB', projectIds: ['spinclean'] },
      { label: 'PostgreSQL', projectIds: ['chatbot-plus'] },
      { label: 'Neon DB', projectIds: [] },
      { label: 'pgvector', projectIds: ['chatbot-plus'] },
      { label: 'Prisma', projectIds: ['warehouse-pro'] },
      { label: 'SQLite', projectIds: ['warehouse-pro'] },
    ],
    projectStack: [],
  },
  {
    domain: '3D Development',
    core: [
      { label: 'Three.js', projectIds: ['warehouse-pro', 'neon-rush-arena'] },
      { label: 'React Three Fiber', projectIds: ['warehouse-pro'] },
    ],
    projectStack: [],
  },
  {
    domain: 'Developer Tools',
    core: [
      { label: 'Git', projectIds: [] },
      { label: 'GitHub', projectIds: [] },
      { label: 'Docker', projectIds: [] },
    ],
    projectStack: [],
  },
];

export const COMIC_PANELS = [
  {
    src: '/comic/01-workstation.webp',
    alt: 'Illustrated developer seated at a glowing desk workstation at night',
    label: '01 · WORKSTATION',
    start: 0,
    end: 1.2,
    sfx: null,
  },
  {
    src: '/comic/02-typing.webp',
    alt: 'Close-up illustration of hands typing on an amber-backlit mechanical keyboard',
    label: '02 · KEYBOARD',
    start: 1.2,
    end: 1.95,
    sfx: { text: 'CLACK!', x: '68%', y: '24%', rotate: -8 },
  },
  {
    src: '/comic/03-coffee.webp',
    alt: 'Close-up illustration of a black coffee mug slamming onto the desk with amber splash',
    label: '03 · COFFEE',
    start: 1.95,
    end: 2.7,
    sfx: { text: 'THUD!', x: '22%', y: '28%', rotate: 7 },
  },
  {
    src: '/comic/04-spark.webp',
    alt: 'Close-up illustration of a cable plugging into a workstation with golden sparks',
    label: '04 · SPARK',
    start: 2.7,
    end: 3.4,
    sfx: { text: 'ZAP!', x: '74%', y: '22%', rotate: -10 },
  },
  {
    src: '/comic/05-click.webp',
    alt: 'Close-up illustration of a hand clicking a mouse button beside a warm lamp',
    label: '05 · CLICK',
    start: 3.4,
    end: 4.1,
    sfx: { text: 'CLICK!', x: '24%', y: '34%', rotate: -6 },
  },
  {
    src: '/comic/06-eyes.jpg?v=2',
    alt: 'Extreme close-up illustration of focused eyes reflecting lines of code',
    label: '06 · EYES',
    start: 4.1,
    end: 5.4,
    sfx: null,
  },
] as const;

export const MONITOR_PANEL = {
  src: '/comic/07-monitor.webp',
  alt: 'Developer seated before a wide monitor radiating warm amber light',
  anchorXRatio: 0.52,
  anchorYRatio: 0.395,
};
