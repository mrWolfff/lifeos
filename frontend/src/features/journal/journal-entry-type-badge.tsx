import { Badge } from "@/components/ui/badge";
import type { JournalEntryType } from "@/lib/journal";

const typeClasses: Record<JournalEntryType, string> = {
  Note: "border-muted-foreground/30 text-muted-foreground",
  Decision: "border-violet-500/40 text-violet-700 dark:text-violet-300",
  Progress: "border-sky-500/40 text-sky-700 dark:text-sky-300",
  Milestone: "border-emerald-500/40 text-emerald-700 dark:text-emerald-300",
  Learning: "border-amber-500/40 text-amber-700 dark:text-amber-300",
};

export function JournalEntryTypeBadge({ type }: { type: JournalEntryType }) {
  return (
    <Badge variant="outline" className={typeClasses[type]}>
      {type}
    </Badge>
  );
}
