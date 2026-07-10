export const CHALLENGE_STATUSES = ["Active", "Resolved"] as const;

export type ChallengeStatus = (typeof CHALLENGE_STATUSES)[number];

export type Challenge = {
  id: string;
  projectId: string;
  title: string;
  description: string;
  status: ChallengeStatus;
  createdAt: string;
  updatedAt: string;
};

export function formatChallengeDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value));
}
