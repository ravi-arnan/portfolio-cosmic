export interface Achievement {
  title: string;
  year: string;
  description: string;
}

export const achievements: Achievement[] = [
  {
    title: 'Best Capstone Project, Tempa led by Dicoding (Artificial Intelligence)',
    year: '2026',
    description:
      'Awarded for a backend service that infers student comprehension from quiz assessment results.',
  },
  {
    title: '1st Place, SPORTI Chess Competition',
    year: '2024 & 2025',
    description:
      'First place in the Information Technology Sportivity chess competition two years in a row.',
  },
  {
    title: 'IT Student of the Year Finalist (Pilmapres TI)',
    year: '2024',
    description:
      'Finalist for the Information Technology Outstanding Student Award, representing the faculty at university level.',
  },
  {
    title: 'BSI Inspiration Scholarship',
    year: '2024',
    description:
      'Awarded for outstanding academic performance and active organizational contribution.',
  },
];
