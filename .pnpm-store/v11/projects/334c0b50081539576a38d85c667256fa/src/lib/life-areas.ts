export type LifeArea = {
  slug: string;
  name: string;
  description: string;
  icon: string; // lucide icon name
};

export const DEFAULT_LIFE_AREAS: LifeArea[] = [
  {
    slug: "health",
    name: "Health",
    description: "Physical wellbeing, energy, and sustainable personal care.",
    icon: "Heart",
  },
  {
    slug: "professional",
    name: "Professional",
    description: "Work, career direction, and professional commitments.",
    icon: "Briefcase",
  },
  {
    slug: "intellectual",
    name: "Intellectual",
    description: "Learning, thinking, study, and intellectual growth.",
    icon: "BookOpen",
  },
  {
    slug: "financial",
    name: "Financial",
    description: "Money, resources, obligations, and financial stability.",
    icon: "Wallet",
  },
  {
    slug: "social",
    name: "Social & Relationships",
    description: "Family, friendship, community, and important relationships.",
    icon: "Users",
  },
  {
    slug: "leisure",
    name: "Leisure & Creativity",
    description: "Rest, play, creativity, and life-giving personal expression.",
    icon: "Palette",
  },
];
