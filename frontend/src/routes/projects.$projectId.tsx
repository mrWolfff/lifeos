import { Link, createFileRoute } from "@tanstack/react-router";
import { AlertTriangle, BookOpen, CheckSquare, Plus } from "lucide-react";
import type { ReactNode } from "react";

import { EmptyState } from "@/components/page-primitives";
import { Button } from "@/components/ui/button";
import { ProjectStatusBadge } from "@/features/projects/project-status-badge";
import { useLifeAreas } from "@/features/life-areas/life-areas-context";
import { useProjects } from "@/features/projects/projects-context";
import { formatProjectDate } from "@/lib/projects";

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
  const { findProject } = useProjects();
  const { findLifeArea } = useLifeAreas();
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

  return (
    <div className="mx-auto w-full max-w-6xl px-6 py-10 sm:py-12">
      <header className="border-b pb-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <div className="mb-4 flex flex-wrap items-center gap-2">
              {lifeArea ? (
                <Link
                  to="/life-areas/$slug"
                  params={{ slug: lifeArea.slug }}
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
              <p className="mt-4 text-base text-muted-foreground">
                No description yet.
              </p>
            )}
          </div>

          {lifeArea ? (
            <Button asChild size="sm" variant="outline">
              <Link to="/life-areas/$slug" params={{ slug: lifeArea.slug }}>
                Back to Life Area
              </Link>
            </Button>
          ) : null}
        </div>

        <dl className="mt-8 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
          <ProjectMeta label="Life Area" value={lifeArea?.name ?? "Unknown"} />
          <ProjectMeta label="Status" value={project.status} />
          <ProjectMeta label="Created Date" value={formatProjectDate(project.createdAt)} />
          <ProjectMeta label="Updated Date" value={formatProjectDate(project.updatedAt)} />
        </dl>
      </header>

      <div className="mt-10 grid grid-cols-1 gap-6 xl:grid-cols-3">
        <WorkspaceSection
          icon={<CheckSquare className="h-5 w-5" />}
          title="Tasks"
          emptyTitle="Tasks will be implemented in the next sprint."
          action={
            <Button size="sm" variant="outline">
              <Plus className="h-4 w-4" />
              Add Task
            </Button>
          }
        />
        <WorkspaceSection
          icon={<AlertTriangle className="h-5 w-5" />}
          title="Challenges"
          emptyTitle="No challenges recorded."
          action={
            <Button size="sm" variant="outline">
              <Plus className="h-4 w-4" />
              Add Challenge
            </Button>
          }
        />
        <WorkspaceSection
          icon={<BookOpen className="h-5 w-5" />}
          title="Journal"
          emptyTitle="No journal entries yet."
          action={
            <Button size="sm" variant="outline">
              <Plus className="h-4 w-4" />
              New Entry
            </Button>
          }
        />
      </div>
    </div>
  );
}

function ProjectMeta({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border bg-card p-4">
      <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </dt>
      <dd className="mt-1 text-sm font-medium text-foreground">{value}</dd>
    </div>
  );
}

function WorkspaceSection({
  icon,
  title,
  emptyTitle,
  action,
}: {
  icon: ReactNode;
  title: string;
  emptyTitle: string;
  action: ReactNode;
}) {
  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-sm font-semibold tracking-tight text-foreground">
          {title}
        </h2>
      </div>
      <EmptyState icon={icon} title={emptyTitle} action={action} />
    </section>
  );
}
