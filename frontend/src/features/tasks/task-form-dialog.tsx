import { useEffect, useState, type ReactNode } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useTasks } from "@/features/tasks/tasks-context";
import {
  TASK_PRIORITIES,
  TASK_STATUSES,
  type Task,
  type TaskPriority,
  type TaskStatus,
} from "@/lib/tasks";

export function TaskFormDialog({
  projectId,
  task,
  defaultStatus = "Backlog",
  trigger,
}: {
  projectId: string;
  task?: Task;
  defaultStatus?: TaskStatus;
  trigger: ReactNode;
}) {
  const { createTask, updateTask } = useTasks();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState(task?.title ?? "");
  const [description, setDescription] = useState(task?.description ?? "");
  const [priority, setPriority] = useState<TaskPriority>(task?.priority ?? "Medium");
  const [status, setStatus] = useState<TaskStatus>(task?.status ?? defaultStatus);
  const [dueDate, setDueDate] = useState(task?.dueDate ?? "");

  const canSubmit = title.trim().length > 0;
  const mode = task ? "edit" : "create";

  useEffect(() => {
    if (!open) return;

    setTitle(task?.title ?? "");
    setDescription(task?.description ?? "");
    setPriority(task?.priority ?? "Medium");
    setStatus(task?.status ?? defaultStatus);
    setDueDate(task?.dueDate ?? "");
  }, [defaultStatus, open, task]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (!canSubmit) return;

            if (task) {
              updateTask({ id: task.id, title, description, priority, status, dueDate });
              toast.success("Task updated");
            } else {
              createTask({ projectId, title, description, priority, status, dueDate });
              toast.success("Task created");
              setTitle("");
              setDescription("");
              setPriority("Medium");
              setStatus(defaultStatus);
              setDueDate("");
            }

            setOpen(false);
          }}
          className="space-y-5"
        >
          <DialogHeader>
            <DialogTitle>{mode === "create" ? "Create Task" : "Edit Task"}</DialogTitle>
            <DialogDescription>
              Tasks are stored only in local state for this sprint.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor={`${mode}-task-title`}>Title</Label>
              <Input
                id={`${mode}-task-title`}
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="Task title"
                autoFocus
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor={`${mode}-task-description`}>Description</Label>
              <Textarea
                id={`${mode}-task-description`}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Optional context"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Priority</Label>
                <Select
                  value={priority}
                  onValueChange={(value) => setPriority(value as TaskPriority)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select priority" />
                  </SelectTrigger>
                  <SelectContent>
                    {TASK_PRIORITIES.map((taskPriority) => (
                      <SelectItem key={taskPriority} value={taskPriority}>
                        {taskPriority}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={status} onValueChange={(value) => setStatus(value as TaskStatus)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    {TASK_STATUSES.map((taskStatus) => (
                      <SelectItem key={taskStatus} value={taskStatus}>
                        {taskStatus}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor={`${mode}-task-due-date`}>Due Date</Label>
              <Input
                id={`${mode}-task-due-date`}
                type="date"
                value={dueDate}
                onChange={(event) => setDueDate(event.target.value)}
              />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={!canSubmit}>
              {mode === "create" ? "Create Task" : "Save Changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
