export interface SkillCategory {
  title: string;
  skills: string[];
}

export const skillCategories: SkillCategory[] = [
  {
    title: 'Frontend',
    skills: ['React', 'TypeScript', 'Next.js', 'React Native', 'Astro', 'Tailwind CSS'],
  },
  {
    title: 'Backend & Infra',
    skills: [
      'Node.js',
      'Python',
      'PostgreSQL',
      'Redis',
      'REST APIs',
      'Docker',
      'Linux',
      'Auth/IAM',
      'OWASP Top 10',
    ],
  },
  {
    title: 'AI & LLM',
    skills: [
      'RAG Pipelines',
      'Prompt Engineering',
      'LLM Agents',
      'Embeddings',
      'NLP',
      'Machine Learning',
    ],
  },
];
