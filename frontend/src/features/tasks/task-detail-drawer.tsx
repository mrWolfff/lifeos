import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { DeleteTaskAlert } from "@/features/tasks/delete-task-alert";
import { TaskFormDialog } from "@/features/tasks/task-form-dialog";
import { TaskPriorityBadge, TaskStatusBadge } from "@/features/tasks/task-badges";
import { formatTaskDate, type Task } from "@/lib/tasks";

export function TaskDetailDrawer({
  task,
  open,
  onOpenChange,
}: {
  task?: Task;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-xl">
        {task ? <TaskDetailContent task={task} onDeleted={() => onOpenChange(false)} /> : null}
      </SheetContent>
    </Sheet>
  );
}

export function TaskDetailContent({
  task,
  onDeleted,
  plainHeader = false,
}: {
  task: Task;
  onDeleted?: () => void;
  plainHeader?: boolean;
}) {
  return (
    <div className="space-y-8">
      {plainHeader ? (
        <div>
          <div className="flex flex-wrap gap-2">
            <TaskPriorityBadge priority={task.priority} />
            <TaskStatusBadge status={task.status} />
          </div>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight">{task.title}</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {task.description || "No description yet."}
          </p>
        </div>
      ) : (
        <SheetHeader>
          <div className="flex flex-wrap gap-2">
            <TaskPriorityBadge priority={task.priority} />
            <TaskStatusBadge status={task.status} />
          </div>
          <SheetTitle className="text-2xl tracking-tight">{task.title}</SheetTitle>
          <SheetDescription>{task.description || "No description yet."}</SheetDescription>
        </SheetHeader>
      )}

      <div className="flex flex-wrap gap-2">
        <TaskFormDialog
          projectId={task.projectId}
          task={task}
          trigger={
            <Button size="sm" variant="outline">
              Edit Task
            </Button>
          }
        />
        <DeleteTaskAlert
          task={task}
          onDeleted={onDeleted}
          trigger={
            <Button size="sm" variant="outline">
              Delete Task
            </Button>
          }
        />
      </div>

      <dl className="grid grid-cols-1 gap-3 text-sm">
        <TaskMeta label="Priority" value={task.priority} />
        <TaskMeta label="Status" value={task.status} />
        <TaskMeta label="Due Date" value={task.dueDate ? formatTaskDate(task.dueDate) : "None"} />
        <TaskMeta label="Created At" value={formatTaskDate(task.createdAt)} />
        <TaskMeta label="Updated At" value={formatTaskDate(task.updatedAt)} />
      </dl>
    </div>
  );
}

function TaskMeta({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border bg-card p-4">
      <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</dt>
      <dd className="mt-1 text-sm font-medium text-foreground">{value}</dd>
    </div>
  );
}
