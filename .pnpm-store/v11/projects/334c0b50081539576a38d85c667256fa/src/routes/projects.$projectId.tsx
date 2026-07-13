import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { useState } from "react";

import { EmptyState } from "@/components/page-primitives";
import { Button } from "@/components/ui/button";
import { ChallengesSection } from "@/features/challenges/challenges-section";
import { JournalSection } from "@/features/journal/journal-section";
import { ProjectActionsMenu } from "@/features/projects/project-actions-menu";
import { ProjectStatusBadge } from "@/features/projects/project-status-badge";
import { useLifeAreas } from "@/features/life-areas/life-areas-context";
import { useProjects } from "@/features/projects/projects-context";
import { TaskCard } from "@/features/tasks/task-card";
import { TaskDetailDrawer } from "@/features/tasks/task-detail-drawer";
import { TaskFormDialog } from "@/features/tasks/task-form-dialog";
import { TaskKanbanBoard } from "@/features/tasks/task-kanban-board";
import { useTasks } from "@/features/tasks/tasks-context";
import { formatProjectDate } from "@/lib/projects";
import type { Task } from "@/lib/tasks";

export const Route = createFileRoute("/projects/$projectId")({
  head: () => ({
    meta: [
      { title: "Project - LifeOS" },
      {
        name: "description",
        content: "A Project workspace in LifeOS.",
      },
    ],
  }),
  component: ProjectPage,
});

function ProjectPage() {
  const { projectId } = Route.useParams();

  return <ProjectDetailPage projectId={projectId} />;
}

export function ProjectDetailPage({ projectId }: { projectId: string }) {
  const { findProject } = useProjects();
  const { findLifeArea } = useLifeAreas();
  const { findTasksByProject } = useTasks();
  const navigate = useNavigate();
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [taskView, setTaskView] = useState<"board" | "list">("board");
  const project = findProject(projectId);

  if (!project) {
    return (
      <div className="mx-auto w-full max-w-4xl px-6 py-12">
        <div className="rounded-lg border bg-card p-8">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Project not found
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            This project is not available in the current workspace state.
          </p>
          <Button asChild variant="outline" className="mt-6">
            <Link to="/projects">Back to Projects</Link>
          </Button>
        </div>
      </div>
    );
  }

  const lifeArea = findLifeArea(project.lifeAreaId);
  const tasks = findTasksByProject(project.id);
  const activeTasks = tasks.filter((task) => task.status !== "Cancelled");
  const cancelledTasks = tasks.filter((task) => task.status === "Cancelled");
  const selectedTask = tasks.find((task) => task.id === selectedTaskId);
  const openTask = (task: Task) => setSelectedTaskId(task.id);
  const afterRemove = () => {
    void navigate({ to: "/projects" });
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-6 py-10 sm:py-12">
      <header className="border-b pb-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <div className="mb-4 flex flex-wrap items-center gap-2">
              {lifeArea ? (
                <Link
                  to="/life-areas/$lifeAreaId"
                  params={{ lifeAreaId: lifeArea.slug }}
                  className="inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground"
                >
                  {lifeArea.name}
                </Link>
              ) : (
                <span className="inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold text-muted-foreground">
                  Unknown Life Area
                </span>
              )}
              <ProjectStatusBadge status={project.status} />
            </div>

            <h1 className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
              {project.title}
            </h1>
            {project.description ? (
              <p className="mt-4 max-w-3xl text-base leading-7 text-muted-foreground">
                {project.description}
              </p>
            ) : (
              <p className="mt-4 text-base text-muted-foreground">No description yet.</p>
            )}
          </div>

          <div className="flex items-center gap-2">
            {lifeArea ? (
              <Button asChild size="sm" variant="outline">
                <Link to="/life-areas/$lifeAreaId" params={{ lifeAreaId: lifeArea.slug }}>
                  Back to Life Area
                </Link>
              </Button>
            ) : null}
            <ProjectActionsMenu project={project} afterRemove={afterRemove} />
          </div>
        </div>

        <dl className="mt-8 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
          <ProjectMeta label="Life Area" value={lifeArea?.name ?? "Unknown"} />
          <ProjectMeta label="Status" value={project.status} />
          <ProjectMeta label="Created Date" value={formatProjectDate(project.createdAt)} />
          <ProjectMeta label="Updated Date" value={formatProjectDate(project.updatedAt)} />
        </dl>
      </header>

      <div className="mt-10 grid grid-cols-1 gap-6 xl:grid-cols-3">
        <section className="space-y-4 xl:col-span-3">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-sm font-semibold tracking-tight text-foreground">Tasks</h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Work that belongs to this Project.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-md border bg-background p-1">
                <button
                  type="button"
                  onClick={() => setTaskView("board")}
                  className={[
                    "rounded px-3 py-1.5 text-xs font-medium transition-colors",
                    taskView === "board"
                      ? "bg-muted text-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  ].join(" ")}
                >
                  Board
                </button>
                <button
                  type="button"
                  onClick={() => setTaskView("list")}
                  className={[
                    "rounded px-3 py-1.5 text-xs font-medium transition-colors",
                    taskView === "list"
                      ? "bg-muted text-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  ].join(" ")}
                >
                  List
                </button>
              </div>
              <TaskFormDialog
                projectId={project.id}
                trigger={
                  <Button size="sm">
                    <Plus className="h-4 w-4" />
                    Add Task
                  </Button>
                }
              />
            </div>
          </div>

          {taskView === "board" ? (
            <TaskKanbanBoard projectId={project.id} tasks={tasks} onOpenTask={openTask} />
          ) : activeTasks.length > 0 ? (
            <div className="space-y-3">
              {activeTasks.map((task) => (
                <TaskCard key={task.id} task={task} onOpen={openTask} />
              ))}
            </div>
          ) : (
            <EmptyState
              title="No tasks yet"
              description="Create a Task to manage work inside this Project."
              action={
                <TaskFormDialog
                  projectId={project.id}
                  trigger={
                    <Button size="sm" variant="outline">
                      <Plus className="h-4 w-4" />
                      Add Task
                    </Button>
                  }
                />
              }
            />
          )}

          {cancelledTasks.length > 0 ? (
            <div className="rounded-lg border bg-card p-4">
              <div className="mb-3">
                <h3 className="text-sm font-semibold tracking-tight text-foreground">
                  Cancelled tasks
                </h3>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Preserved outside the active board.
                </p>
              </div>
              <div className="space-y-3">
                {cancelledTasks.map((task) => (
                  <TaskCard key={task.id} task={task} onOpen={openTask} />
                ))}
              </div>
            </div>
          ) : null}
        </section>

        <ChallengesSection projectId={project.id} />
        <JournalSection projectId={project.id} />
      </div>

      <TaskDetailDrawer
        task={selectedTask}
        open={selectedTaskId !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedTaskId(null);
        }}
      />
    </div>
  );
}

function ProjectMeta({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border bg-card p-4">
      <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</dt>
      <dd className="mt-1 text-sm font-medium text-foreground">{value}</dd>
    </div>
  );
}
