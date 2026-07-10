import { Badge } from "@/components/ui/badge";
import type { ChallengeStatus } from "@/lib/challenges";

const statusClasses: Record<ChallengeStatus, string> = {
  Active: "border-amber-500/40 text-amber-700 dark:text-amber-300",
  Resolved: "border-emerald-500/40 text-emerald-700 dark:text-emerald-300",
};

export function ChallengeStatusBadge({ status }: { status: ChallengeStatus }) {
  return (
    <Badge variant="outline" className={statusClasses[status]}>
      {status}
    </Badge>
  );
}
