import { Plus } from "lucide-react";
import { useState } from "react";

import { EmptyState } from "@/components/page-primitives";
import { Button } from "@/components/ui/button";
import { TaskFormDialog } from "@/features/tasks/task-form-dialog";
import { TaskPriorityBadge } from "@/features/tasks/task-badges";
import { useTasks } from "@/features/tasks/tasks-context";
import { formatTaskDate, type Task, type TaskStatus } from "@/lib/tasks";

export const KANBAN_COLUMNS: Exclude<TaskStatus, "Cancelled">[] = [
  "Backlog",
  "Ready",
  "Doing",
  "Review",
  "Done",
];

export function TaskKanbanBoard({
  projectId,
  tasks,
  onOpenTask,
}: {
  projectId: string;
  tasks: Task[];
  onOpenTask: (task: Task) => void;
}) {
  const { updateTaskStatus } = useTasks();
  const [draggingTaskId, setDraggingTaskId] = useState<string | null>(null);
  const [overColumn, setOverColumn] = useState<TaskStatus | null>(null);
  const visibleTasks = tasks.filter((task) => task.status !== "Cancelled");

  return (
    <div className="overflow-x-auto pb-3">
      <div className="grid min-w-[980px] grid-cols-5 gap-3">
        {KANBAN_COLUMNS.map((column) => {
          const columnTasks = visibleTasks.filter((task) => task.status === column);
          const isOver = overColumn === column;

          return (
            <section
              key={column}
              onDragOver={(event) => {
                event.preventDefault();
                setOverColumn(column);
              }}
              onDragLeave={() => setOverColumn(null)}
              onDrop={(event) => {
                event.preventDefault();
                const taskId = event.dataTransfer.getData("text/plain") || draggingTaskId;
                if (taskId) updateTaskStatus(taskId, column);
                setDraggingTaskId(null);
                setOverColumn(null);
              }}
              className={[
                "flex min-h-[420px] flex-col rounded-lg border bg-muted/25 p-3 transition-colors",
                isOver ? "border-foreground/30 bg-muted/50" : "border-border",
              ].join(" ")}
              aria-label={`${column} tasks`}
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold tracking-tight text-foreground">{column}</h3>
                  <p className="text-xs text-muted-foreground">
                    {columnTasks.length} task{columnTasks.length === 1 ? "" : "s"}
                  </p>
                </div>
                <TaskFormDialog
                  projectId={projectId}
                  defaultStatus={column}
                  trigger={
                    <Button size="icon" variant="ghost" aria-label={`Add task to ${column}`}>
                      <Plus className="h-4 w-4" />
                    </Button>
                  }
                />
              </div>

              {columnTasks.length > 0 ? (
                <div className="space-y-2">
                  {columnTasks.map((task) => (
                    <KanbanTaskCard
                      key={task.id}
                      task={task}
                      dragging={draggingTaskId === task.id}
                      onOpen={() => onOpenTask(task)}
                      onDragStart={() => setDraggingTaskId(task.id)}
                      onDragEnd={() => {
                        setDraggingTaskId(null);
                        setOverColumn(null);
                      }}
                    />
                  ))}
                </div>
              ) : (
                <div className="grid flex-1 place-items-center">
                  <EmptyState
                    title="No tasks"
                    description={`Drop tasks here or create one in ${column}.`}
                  />
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}

export function KanbanTaskCard({
  task,
  dragging,
  onOpen,
  onDragStart,
  onDragEnd,
}: {
  task: Task;
  dragging: boolean;
  onOpen: () => void;
  onDragStart: () => void;
  onDragEnd: () => void;
}) {
  const [suppressOpen, setSuppressOpen] = useState(false);

  return (
    <button
      type="button"
      draggable
      onClick={(event) => {
        if (suppressOpen) {
          event.preventDefault();
          setSuppressOpen(false);
          return;
        }

        onOpen();
      }}
      onDragStart={(event) => {
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", task.id);
        onDragStart();
      }}
      onDragEnd={() => {
        setSuppressOpen(true);
        onDragEnd();
        window.setTimeout(() => setSuppressOpen(false), 0);
      }}
      className={[
        "w-full rounded-md border bg-card p-3 text-left shadow-sm transition-colors hover:border-foreground/20 focus:outline-none focus:ring-1 focus:ring-ring",
        dragging ? "opacity-60" : "",
      ].join(" ")}
    >
      <div className="space-y-2">
        <h4 className="line-clamp-2 text-sm font-medium tracking-tight text-foreground">
          {task.title}
        </h4>
        <div className="flex flex-wrap items-center gap-2">
          <TaskPriorityBadge priority={task.priority} />
          {task.dueDate ? (
            <span className="text-xs text-muted-foreground">
              Due {formatTaskDate(task.dueDate)}
            </span>
          ) : null}
        </div>
      </div>
    </button>
  );
}
