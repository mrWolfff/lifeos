import type { ReactNode } from "react";

import { useWorkspace } from "@/features/workspace/workspace-context";

export function TasksProvider({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

export function useTasks() {
  const { tasks, createTask, updateTask, updateTaskStatus, deleteTask, findTasksByProject } =
    useWorkspace();

  return {
    tasks,
    createTask,
    updateTask,
    updateTaskStatus,
    deleteTask,
    findTasksByProject,
  };
}
