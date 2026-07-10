export const JOURNAL_ENTRY_TYPES = [
  "Note",
  "Decision",
  "Progress",
  "Milestone",
  "Learning",
] as const;

export type JournalEntryType = (typeof JOURNAL_ENTRY_TYPES)[number];

export type JournalEntry = {
  id: string;
  projectId: string;
  title: string;
  content?: string;
  type: JournalEntryType;
  createdAt: string;
  updatedAt: string;
};

export function formatJournalDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value));
}

export function formatRelativeJournalDate(value?: string) {
  if (!value) return "No entries yet";

  const date = new Date(value);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / 86_400_000);

  if (diffDays <= 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 30) return `${diffDays} days ago`;

  return formatJournalDate(value);
}
