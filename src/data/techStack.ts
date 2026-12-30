export type TechCategoryId =
  | 'Programming Languages'
  | 'Frontend Development'
  | 'Backend Development'
  | 'Artificial Intelligence'
  | 'Databases'
  | '3D Development'
  | 'Developer Tools'
  | 'All';

export interface TechItem {
  id: string;
  name: string;
  shortName: string;
  category: Exclude<TechCategoryId, 'All'>;
  brandColor: string;
  iconKey:
    | 'code'
    | 'braces'
    | 'terminal'
    | 'layout'
    | 'globe'
    | 'palette'
    | 'layers'
    | 'zap'
    | 'server'
    | 'cpu'
    | 'radio'
    | 'shield'
    | 'brain'
    | 'sparkles'
    | 'database'
    | 'hard-drive'
    | 'box'
    | 'git'
    | 'container'
    | 'scan'
    | 'network';
  projectIds: string[];
}

export const TECH_CATEGORIES: TechCategoryId[] = [
  'Programming Languages',
  'Frontend Development',
  'Backend Development',
  'Artificial Intelligence',
  'Databases',
  '3D Development',
  'Developer Tools',
  'All',
];

export const TECH_STACK: TechItem[] = [
  // Programming Languages
  { id: 'python', name: 'Python', shortName: 'PY', category: 'Programming Languages', brandColor: '#FFD43B', iconKey: 'code', projectIds: ['chatbot-plus'] },
  { id: 'javascript', name: 'JavaScript', shortName: 'JS', category: 'Programming Languages', brandColor: '#F7DF1E', iconKey: 'braces', projectIds: ['neon-rush-arena'] },
  { id: 'typescript', name: 'TypeScript', shortName: 'TS', category: 'Programming Languages', brandColor: '#3178C6', iconKey: 'braces', projectIds: ['warehouse-pro', 'chatbot-plus'] },
  { id: 'java', name: 'Java — Basics', shortName: 'JAVA', category: 'Programming Languages', brandColor: '#F89820', iconKey: 'terminal', projectIds: [] },

  // Frontend Development
  { id: 'react', name: 'React.js', shortName: 'REACT', category: 'Frontend Development', brandColor: '#61DAFB', iconKey: 'layout', projectIds: ['warehouse-pro', 'chatbot-plus', 'spinclean', 'student-academic-management'] },
  { id: 'nextjs', name: 'Next.js', shortName: 'NEXT', category: 'Frontend Development', brandColor: '#FFFFFF', iconKey: 'globe', projectIds: ['warehouse-pro', 'spinclean'] },
  { id: 'html5', name: 'HTML5', shortName: 'HTML', category: 'Frontend Development', brandColor: '#E34F26', iconKey: 'code', projectIds: [] },
  { id: 'css3', name: 'CSS3', shortName: 'CSS', category: 'Frontend Development', brandColor: '#2965F1', iconKey: 'palette', projectIds: [] },
  { id: 'tailwind', name: 'Tailwind CSS', shortName: 'TW', category: 'Frontend Development', brandColor: '#38BDF8', iconKey: 'palette', projectIds: ['warehouse-pro', 'spinclean', 'student-academic-management'] },
  { id: 'shadcn', name: 'shadcn/ui', shortName: 'UI', category: 'Frontend Development', brandColor: '#E4E4E7', iconKey: 'layers', projectIds: ['student-academic-management'] },
  { id: 'vite', name: 'Vite', shortName: 'VITE', category: 'Frontend Development', brandColor: '#FFB454', iconKey: 'zap', projectIds: ['neon-rush-arena'] },

  // Backend Development
  { id: 'nodejs', name: 'Node.js', shortName: 'NODE', category: 'Backend Development', brandColor: '#68A063', iconKey: 'server', projectIds: ['chatbot-plus'] },
  { id: 'express', name: 'Express.js', shortName: 'EXP', category: 'Backend Development', brandColor: '#D4D4D8', iconKey: 'server', projectIds: ['spinclean', 'neon-rush-arena'] },
  { id: 'fastapi', name: 'FastAPI', shortName: 'FAST', category: 'Backend Development', brandColor: '#009688', iconKey: 'zap', projectIds: ['chatbot-plus'] },
  { id: 'rest-api', name: 'REST APIs', shortName: 'REST', category: 'Backend Development', brandColor: '#FFB454', iconKey: 'network', projectIds: ['chatbot-plus'] },
  { id: 'socketio', name: 'Socket.IO', shortName: 'IO', category: 'Backend Development', brandColor: '#F5F1EB', iconKey: 'radio', projectIds: ['neon-rush-arena'] },
  { id: 'jwt', name: 'JWT', shortName: 'JWT', category: 'Backend Development', brandColor: '#FFD98A', iconKey: 'shield', projectIds: ['chatbot-plus'] },

  // Artificial Intelligence
  { id: 'ml', name: 'Machine Learning', shortName: 'ML', category: 'Artificial Intelligence', brandColor: '#FFB000', iconKey: 'brain', projectIds: [] },
  { id: 'llms', name: 'Large Language Models', shortName: 'LLM', category: 'Artificial Intelligence', brandColor: '#FFD166', iconKey: 'sparkles', projectIds: ['warehouse-pro', 'chatbot-plus'] },
  { id: 'rag', name: 'RAG', shortName: 'RAG', category: 'Artificial Intelligence', brandColor: '#FFB454', iconKey: 'network', projectIds: ['chatbot-plus'] },
  { id: 'gemini', name: 'Gemini AI', shortName: 'GEM', category: 'Artificial Intelligence', brandColor: '#FFD98A', iconKey: 'sparkles', projectIds: ['warehouse-pro'] },
  { id: 'groq', name: 'Groq', shortName: 'GROQ', category: 'Artificial Intelligence', brandColor: '#F55036', iconKey: 'cpu', projectIds: ['chatbot-plus'] },
  { id: 'ocr', name: 'OCR', shortName: 'OCR', category: 'Artificial Intelligence', brandColor: '#E4E4E7', iconKey: 'scan', projectIds: ['chatbot-plus'] },
  { id: 'embeddings', name: 'Embeddings', shortName: 'EMB', category: 'Artificial Intelligence', brandColor: '#FFB454', iconKey: 'network', projectIds: ['chatbot-plus'] },

  // Databases
  { id: 'sql', name: 'SQL', shortName: 'SQL', category: 'Databases', brandColor: '#E38C00', iconKey: 'database', projectIds: ['warehouse-pro', 'chatbot-plus'] },
  { id: 'mongodb', name: 'MongoDB', shortName: 'MDB', category: 'Databases', brandColor: '#47A248', iconKey: 'database', projectIds: ['spinclean'] },
  { id: 'postgresql', name: 'PostgreSQL', shortName: 'PG', category: 'Databases', brandColor: '#4169E1', iconKey: 'database', projectIds: ['chatbot-plus'] },
  { id: 'sqlite', name: 'SQLite', shortName: 'SQLI', category: 'Databases', brandColor: '#90C4E8', iconKey: 'hard-drive', projectIds: ['warehouse-pro'] },
  { id: 'neondb', name: 'Neon DB', shortName: 'NEON', category: 'Databases', brandColor: '#00E599', iconKey: 'database', projectIds: [] },
  { id: 'pgvector', name: 'pgvector', shortName: 'VEC', category: 'Databases', brandColor: '#FFD166', iconKey: 'network', projectIds: ['chatbot-plus'] },
  { id: 'prisma', name: 'Prisma', shortName: 'PRIS', category: 'Databases', brandColor: '#E4E4E7', iconKey: 'layers', projectIds: ['warehouse-pro'] },

  // 3D Development
  { id: 'threejs', name: 'Three.js', shortName: '3JS', category: '3D Development', brandColor: '#FFFFFF', iconKey: 'box', projectIds: ['warehouse-pro', 'neon-rush-arena'] },
  { id: 'r3f', name: 'React Three Fiber', shortName: 'R3F', category: '3D Development', brandColor: '#FFD166', iconKey: 'box', projectIds: ['warehouse-pro'] },

  // Developer Tools
  { id: 'git', name: 'Git', shortName: 'GIT', category: 'Developer Tools', brandColor: '#F05032', iconKey: 'git', projectIds: [] },
  { id: 'github', name: 'GitHub', shortName: 'GH', category: 'Developer Tools', brandColor: '#F8F5F0', iconKey: 'git', projectIds: [] },
  { id: 'docker', name: 'Docker', shortName: 'DOCK', category: 'Developer Tools', brandColor: '#2496ED', iconKey: 'container', projectIds: [] },
];
