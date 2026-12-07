import type { ExperienceItem } from "@/types";

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: "associate-mobile-dev",
    role: "Associate Mobile App Developer",
    company: "Company Name",
    location: "Kandy, Sri Lanka",
    period: "Nov 2025 — Present",
    type: "Full-Time",
    current: true,
    summary:
      "Developing and maintaining cross-platform mobile applications with clean architecture, smooth animations, and reliable backend integrations.",
    highlights: [
      "Built and shipped production mobile features using Flutter, Dart, and React Native.",
      "Integrated REST APIs, Firebase, and Supabase for real-time data synchronization and authentication.",
      "Collaborated with design and backend teams to improve app performance, UI polish, and offline support.",
    ],
    technologies: [
      "Flutter",
      "Dart",
      "React Native",
      "TypeScript",
      "Firebase",
      "Supabase",
      "REST API",
    ],
  },
  {
    id: "software-engineering-intern",
    role: "Software Engineering Intern",
    company: "Company Name",
    location: "Kandy, Sri Lanka",
    period: "May 2025 — Nov 2025",
    type: "Internship",
    summary:
      "Contributed to full-stack web and mobile engineering projects while strengthening fundamentals in software architecture, testing, and collaborative delivery.",
    highlights: [
      "Assisted in developing responsive web interfaces and internal admin dashboards using React, Next.js, and TypeScript.",
      "Implemented backend endpoints, database schemas, and bug fixes across team repositories.",
      "Participated in code reviews, Git workflows, and agile sprint planning.",
    ],
    technologies: [
      "React",
      "Next.js",
      "TypeScript",
      "Node.js",
      "Tailwind CSS",
      "Git & GitHub",
    ],
  },
];

export const EXPERIENCE_FILTERS = [
  "All",
  "Full-Time",
  "Internship",
] as const;
