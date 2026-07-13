export type LifeArea = {
  slug: string;
  name: string;
  description: string;
  icon: string; // lucide icon name
  color: string;
  archivedAt?: string;
  deletedAt?: string;
};

export const DEFAULT_LIFE_AREAS: LifeArea[] = [
  {
    slug: "health",
    name: "Health",
    description: "Physical wellbeing, energy, and sustainable personal care.",
    icon: "Heart",
    color: "rose",
  },
  {
    slug: "professional",
    name: "Professional",
    description: "Work, career direction, and professional commitments.",
    icon: "Briefcase",
    color: "blue",
  },
  {
    slug: "intellectual",
    name: "Intellectual",
    description: "Learning, thinking, study, and intellectual growth.",
    icon: "BookOpen",
    color: "violet",
  },
  {
    slug: "financial",
    name: "Financial",
    description: "Money, resources, obligations, and financial stability.",
    icon: "Wallet",
    color: "emerald",
  },
  {
    slug: "social",
    name: "Social & Relationships",
    description: "Family, friendship, community, and important relationships.",
    icon: "Users",
    color: "amber",
  },
  {
    slug: "leisure",
    name: "Leisure & Creativity",
    description: "Rest, play, creativity, and life-giving personal expression.",
    icon: "Palette",
    color: "fuchsia",
  },
];

export const LIFE_AREA_ICONS = [
  "Compass",
  "Heart",
  "Briefcase",
  "BookOpen",
  "Wallet",
  "Users",
  "Palette",
] as const;

export const LIFE_AREA_COLORS = [
  "slate",
  "rose",
  "blue",
  "violet",
  "emerald",
  "amber",
  "fuchsia",
] as const;
