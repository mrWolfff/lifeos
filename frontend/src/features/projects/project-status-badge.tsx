import { Badge } from "@/components/ui/badge";
import type { ProjectStatus } from "@/lib/projects";

const STATUS_STYLES: Record<ProjectStatus, string> = {
  Active: "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  "On Hold": "border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  Completed: "border-blue-500/20 bg-blue-500/10 text-blue-700 dark:text-blue-300",
  Archived: "border-muted bg-muted text-muted-foreground",
};

export function ProjectStatusBadge({ status }: { status: ProjectStatus }) {
  return (
    <Badge variant="outline" className={STATUS_STYLES[status]}>
      {status}
    </Badge>
  );
}
