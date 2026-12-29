import type { ImageMetadata } from 'astro';
import str8 from '../assets/str8.png';
import arcadehub from '../assets/arcadehub.png';
import artfuli from '../assets/artfuli.png';
import mykalender from '../assets/mykalender.png';
import pact from '../assets/pact.png';
import stkiRag from '../assets/stki-rag.png';
import agenticOs from '../assets/agentic-os.png';
import indot5 from '../assets/indot5-quizgen.png';
import apexStradale from '../assets/apex-stradale.png';
import asahlagi from '../assets/asahlagi.png';
import wastra from '../assets/wastra.png';

export type GlyphName =
  | 'str8' | 'people' | 'arcade' | 'ring' | 'wheel' | 'calendar'
  | 'pencil' | 't5' | 'section' | 'prompt' | 'rings' | 'kawung';

export interface Project {
  slug: string;
  glyph: GlyphName;
  title: string;
  /* One line under the tile */
  summary: string;
  description: string;
  tags: string[];
  /* Missing for confidential work */
  image?: ImageMetadata;
  github?: string;
  live?: string;
  confidential?: boolean;
}

/* Grid order, three per row */
export const projects: Project[] = [
  {
    slug: 'str8',
    glyph: 'str8',
    title: 'str8',
    summary: 'Open-source threat response in Rust',
    description:
      'Security orchestration and response for Linux, Windows and macOS. A small Rust agent watches each endpoint, an AI triage step explains every alert and maps it to MITRE ATT&CK, and containment can wait for a human to approve it. It started as my thesis project on n8n and Wazuh, and the core has since moved to Rust.',
    tags: ['Rust', 'Python', 'MCP', 'Docker', 'Security'],
    image: str8,
    github: 'https://github.com/str8sec/str8',
    live: 'https://str8sec.id',
  },
  {
    slug: 'peopleos',
    glyph: 'people',
    title: 'PeopleOS',
    summary: 'People platform for an F&B group',
    description:
      'Internal people and culture platform for a multi-outlet F&B group, built across a multi-repo TypeScript product: React web and PWA, a React Native Android app, a Node.js API, PostgreSQL and Redis. 78 merged pull requests covering geofenced clock in/out, automated shift scheduling, role-based access control, and push notifications with WhatsApp fallback. I owned staging and production on Docker Compose and PM2.',
    tags: ['TypeScript', 'React', 'React Native', 'Node.js', 'PostgreSQL', 'Docker'],
    confidential: true,
  },
  {
    slug: 'arcadehub',
    glyph: 'arcade',
    title: 'ArcadeHub',
    summary: 'Point tracker for Google Cloud Arcade',
    description:
      'Point tracker for participants of the Google Cloud Arcade facilitator program in Indonesia. Paste a public Skills Boost profile and it works out points, milestones and prize tiers from the badges on it, with no manual input. It tracked 726 participants in the 2026 season.',
    tags: ['TypeScript', 'React', 'Vite'],
    image: arcadehub,
    github: 'https://github.com/ravi-arnan/arcadehub-id',
    live: 'https://arcadehub.web.id',
  },
  {
    slug: 'artfuli-jewelry',
    glyph: 'ring',
    title: 'Artfuli Jewelry',
    summary: 'Storefront for Balinese silver',
    description:
      'Storefront and wholesale platform for handcrafted Balinese jewelry in 925 sterling silver and 18k gold vermeil.',
    tags: ['Next.js 16', 'Turso', 'Drizzle', 'Better Auth'],
    image: artfuli,
    github: 'https://github.com/ravi-arnan/artfulijewelry',
    live: 'https://artfulijewelry.id',
  },
  {
    slug: 'apex-stradale',
    glyph: 'wheel',
    title: 'Apex Stradale',
    summary: 'Scroll-driven 3D concept car',
    description:
      'A 3D concept car microsite driven by scroll, built to hold a fixed frame budget on mid-range phones rather than to look good on my machine. Geometry stays simplified and the materials do the work the mesh used to.',
    tags: ['Three.js', 'WebGL', 'Vite'],
    image: apexStradale,
    github: 'https://github.com/ravi-arnan/apex-stradale',
    live: 'https://apex-stradale.vercel.app',
  },
  {
    slug: 'mykalender',
    glyph: 'calendar',
    title: 'myKalender',
    summary: 'Calendar with alarms that really ring',
    description:
      'Personal reminder calendar with real alarm-style alerts. Schedules go in on the web, and the Android app rings loudly on the phone, for when a calendar notification is too easy to miss.',
    tags: ['React', 'Firebase', 'Kotlin', 'Jetpack Compose'],
    image: mykalender,
    github: 'https://github.com/ravi-arnan/myKalender',
    live: 'https://mykalender-cad8f.web.app',
  },
  {
    slug: 'asahlagi',
    glyph: 'pencil',
    title: 'Asahlagi',
    summary: 'Turns study material into quizzes',
    description:
      'Learning platform that turns any study material into automatic quizzes with daily challenges, XP, and streaks. The backend infers student comprehension from assessment results. Awarded Best Capstone Project on the Dicoding AI learning path, with a React and TypeScript frontend, FastAPI backend, and a 52-test suite.',
    tags: ['React', 'TypeScript', 'FastAPI', 'Python'],
    image: asahlagi,
    github: 'https://github.com/ravi-arnan/TempaCapstoneProject',
  },
  {
    slug: 'indot5-quiz-generator',
    glyph: 't5',
    title: 'IndoT5 Quiz',
    summary: 'Indonesian question generator',
    description:
      'Indonesian question-generation model, fine-tuned from Wikidepia/IndoT5-base and published to the Hugging Face Hub with open weights. This is the model layer under Asahlagi, and the whole path is mine end to end: a 0.2B-parameter T5 encoder-decoder on the Hub, an inference Space that serves it, a FastAPI backend that calls the Space, and a React frontend on top.',
    tags: ['PyTorch', 'Transformers', 'T5', 'Fine-tuning'],
    image: indot5,
    github: 'https://github.com/ravi-arnan/TempaCapstoneProject/tree/main/backend/ml',
    live: 'https://huggingface.co/raviarnan/indot5-quizgen-asahlagi',
  },
  {
    slug: 'tax-law-rag',
    glyph: 'section',
    title: 'Tax Law RAG',
    summary: 'Answers from Indonesian tax law',
    description:
      'Retrieval-augmented generation over Indonesian tax regulation PDFs. 707 ingested chunks, IndoBERT embeddings running CPU-only, generation served through an OpenAI-compatible interface. Chunking follows the numbered article structure instead of a fixed window, and a golden-query suite catches retrieval regressions before they reach an answer.',
    tags: ['Python', 'RAG', 'IndoBERT', 'NLP'],
    image: stkiRag,
    github: 'https://github.com/ravi-arnan/stki-rag',
  },
  {
    slug: 'agentic-os',
    glyph: 'prompt',
    title: 'Agentic OS',
    summary: 'Dashboard for a headless coding agent',
    description:
      'Local web dashboard wrapping a headless coding agent, with five one-click automations: daily briefing, repo and inbox status sweep, session journaling, quick capture, and a weekly review. Tracks API cost and productivity per session, which turned out to be the part that actually changed how I work.',
    tags: ['JavaScript', 'LLM Agents', 'Developer Tools'],
    image: agenticOs,
    github: 'https://github.com/ravi-arnan/agentic-os',
  },
  {
    slug: 'pact',
    glyph: 'rings',
    title: 'Pact',
    summary: 'Stake money on your running goal',
    description:
      'On-chain commitment staking for running goals. A group stakes USDC on a distance target and payouts settle from GPS-verified sessions. Settlement needs an oracle multisig co-signature, so a spoofed run never clears on its own, and every stake is a time-locked claimable balance its owner can reclaim. Built solo as a personal project.',
    tags: ['Next.js 16', 'TypeScript', 'Stellar SDK', 'Web3'],
    image: pact,
    github: 'https://github.com/ravi-arnan/pact',
  },
  {
    slug: 'wastra',
    glyph: 'kawung',
    title: 'Wastra',
    summary: 'AI for Indonesian batik',
    description:
      'AI system for Indonesian batik, built for the Astra elevAIte hackathon. It did not place, and the postmortem was worth more than the project: we spent our hours on classification accuracy and almost none on who would open it twice.',
    tags: ['React 19', 'TypeScript', 'Machine Learning', 'CI/CD'],
    image: wastra,
    github: 'https://github.com/ravi-arnan/ProjectWastra',
  },
];
