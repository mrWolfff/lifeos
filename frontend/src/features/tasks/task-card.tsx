import { CalendarDays, Pencil, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { DeleteTaskAlert } from "@/features/tasks/delete-task-alert";
import { TaskFormDialog } from "@/features/tasks/task-form-dialog";
import { TaskPriorityBadge, TaskStatusBadge } from "@/features/tasks/task-badges";
import { formatTaskDate, type Task } from "@/lib/tasks";

export function TaskCard({ task, onOpen }: { task: Task; onOpen: (task: Task) => void }) {
  return (
    <div className="group rounded-lg border bg-card p-4 transition-colors hover:border-foreground/20">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <button
          type="button"
          onClick={() => onOpen(task)}
          className="min-w-0 flex-1 text-left focus:outline-none focus:ring-1 focus:ring-ring"
        >
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate text-sm font-medium tracking-tight text-foreground">
              {task.title}
            </h3>
            <TaskPriorityBadge priority={task.priority} />
            <TaskStatusBadge status={task.status} />
          </div>
          {task.description ? (
            <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{task.description}</p>
          ) : null}
          {task.dueDate ? (
            <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-muted-foreground">
              <CalendarDays className="h-3.5 w-3.5" />
              Due {formatTaskDate(task.dueDate)}
            </p>
          ) : null}
        </button>

        <div className="flex shrink-0 gap-2">
          <TaskFormDialog
            projectId={task.projectId}
            task={task}
            trigger={
              <Button size="icon" variant="ghost" aria-label={`Edit ${task.title}`}>
                <Pencil className="h-4 w-4" />
              </Button>
            }
          />
          <DeleteTaskAlert
            task={task}
            trigger={
              <Button size="icon" variant="ghost" aria-label={`Delete ${task.title}`}>
                <Trash2 className="h-4 w-4" />
              </Button>
            }
          />
        </div>
      </div>
    </div>
  );
}
