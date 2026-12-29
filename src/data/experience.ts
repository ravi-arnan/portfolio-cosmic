export interface Experience {
  role: string;
  company: string;
  period: string;
  detail: string;
}

export const experience: Experience[] = [
  {
    role: 'Fullstack Developer Intern',
    company: 'Unicorn Food and Services',
    period: 'Mar 2026 - Aug 2026',
    detail: '78 merged pull requests on PeopleOS, plus ownership of staging and production deployment.',
  },
  {
    role: 'Cybersecurity Intern',
    company: 'Telkom Indonesia, Regional III',
    period: 'Jan 2026 - Mar 2026',
    detail: 'Tested internal web systems for misconfiguration, broken access control and weak authentication.',
  },
  {
    role: 'Teaching Assistant, Computer Networks',
    company: 'Udayana University',
    period: '2025',
    detail: 'Ran practicum sessions on LAN configuration, packet analysis and Linux administration.',
  },
];
