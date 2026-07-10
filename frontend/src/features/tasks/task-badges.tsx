import { Badge } from "@/components/ui/badge";
import type { TaskPriority, TaskStatus } from "@/lib/tasks";

const priorityClasses: Record<TaskPriority, string> = {
  Low: "border-muted-foreground/30 text-muted-foreground",
  Medium: "border-amber-500/40 text-amber-700 dark:text-amber-300",
  High: "border-red-500/40 text-red-700 dark:text-red-300",
};

const statusClasses: Record<TaskStatus, string> = {
  Backlog: "border-muted-foreground/30 text-muted-foreground",
  Ready: "border-sky-500/40 text-sky-700 dark:text-sky-300",
  Doing: "border-violet-500/40 text-violet-700 dark:text-violet-300",
  Review: "border-amber-500/40 text-amber-700 dark:text-amber-300",
  Done: "border-emerald-500/40 text-emerald-700 dark:text-emerald-300",
  Cancelled: "border-muted-foreground/30 text-muted-foreground line-through",
};

export function TaskPriorityBadge({ priority }: { priority: TaskPriority }) {
  return (
    <Badge variant="outline" className={priorityClasses[priority]}>
      {priority}
    </Badge>
  );
}

export function TaskStatusBadge({ status }: { status: TaskStatus }) {
  return (
    <Badge variant="outline" className={statusClasses[status]}>
      {status}
    </Badge>
  );
}
