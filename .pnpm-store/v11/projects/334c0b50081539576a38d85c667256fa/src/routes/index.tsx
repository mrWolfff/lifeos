import { Link, createFileRoute } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowUpRight,
  BookOpen,
  CircleDot,
  Compass,
  FolderKanban,
  ListChecks,
} from "lucide-react";
import type { ReactNode } from "react";

import { PageHeader, SectionHeader } from "@/components/page-primitives";
import { Button } from "@/components/ui/button";
import { ProjectStatusBadge } from "@/features/projects/project-status-badge";
import { useWorkspace } from "@/features/workspace/workspace-context";
import { formatProjectDate } from "@/lib/projects";

export const Route = createFileRoute("/")({
  component: Dashboard,
});

function Dashboard() {
  const { workspaceOverview, lifeAreas, projects, tasks, challenges, journalEntries } =
    useWorkspace();
  const activeLifeAreaIds = new Set(
    lifeAreas.filter((area) => !area.archivedAt).map((area) => area.slug),
  );
  const activeProjectIds = new Set(
    projects
      .filter(
        (project) => project.status !== "Archived" && activeLifeAreaIds.has(project.lifeAreaId),
      )
      .map((project) => project.id),
  );
  const recentProjects = projects
    .filter((project) => activeProjectIds.has(project.id))
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 4);
  const activeTasks = tasks.filter(
    (task) =>
      activeProjectIds.has(task.projectId) && task.status !== "Done" && task.status !== "Cancelled",
  );
  const activeChallenges = challenges.filter(
    (challenge) => activeProjectIds.has(challenge.projectId) && challenge.status === "Active",
  );
  const lastJournalEntry = [...journalEntries].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  )[0];

  return (
    <div className="mx-auto w-full max-w-6xl px-6 py-10 sm:py-12">
      <PageHeader
        title="LifeOS Workspace"
        description="A calm overview of the local workspace you are building."
        actions={
          <Button asChild variant="outline" size="sm">
            <Link to="/life-areas">
              <Compass className="h-4 w-4" />
              Open Life Areas
            </Link>
          </Button>
        }
      />

      <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <OverviewCard
          icon={<Compass className="h-4 w-4" />}
          label="Life Areas"
          value={workspaceOverview.lifeAreas}
        />
        <OverviewCard
          icon={<FolderKanban className="h-4 w-4" />}
          label="Projects"
          value={workspaceOverview.projects}
        />
        <OverviewCard
          icon={<ListChecks className="h-4 w-4" />}
          label="Open Tasks"
          value={activeTasks.length}
        />
        <OverviewCard
          icon={<AlertTriangle className="h-4 w-4" />}
          label="Active Challenges"
          value={activeChallenges.length}
        />
      </div>

      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-3">
        <section className="space-y-4 lg:col-span-2">
          <SectionHeader
            title="Recent Projects"
            description="Where your workspace has recent movement."
            actions={
              <Link
                to="/projects"
                className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                All projects <ArrowUpRight className="h-3 w-3" />
              </Link>
            }
          />
          {recentProjects.length > 0 ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {recentProjects.map((project) => (
                <Link
                  key={project.id}
                  to="/projects/$projectId"
                  params={{ projectId: project.id }}
                  className="group rounded-lg border bg-card p-5 transition-colors hover:border-foreground/20"
                >
                  <div className="flex items-center justify-between gap-3">
                    <ProjectStatusBadge status={project.status} />
                    <span className="text-xs text-muted-foreground">
                      {formatProjectDate(project.updatedAt)}
                    </span>
                  </div>
                  <h3 className="mt-4 line-clamp-2 text-base font-medium tracking-tight text-foreground">
                    {project.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground">
                    {project.description ?? "No description yet."}
                  </p>
                </Link>
              ))}
            </div>
          ) : (
            <EmptyDashboardCard
              icon={<FolderKanban className="h-5 w-5" />}
              title="No projects yet"
              description="Start inside a Life Area and create a Project when something deserves sustained attention."
              action={
                <Button asChild size="sm" variant="outline">
                  <Link to="/life-areas">Open Life Areas</Link>
                </Button>
              }
            />
          )}
        </section>

        <section className="space-y-4">
          <SectionHeader title="Workspace Memory" description="Signals captured inside Projects." />
          <div className="space-y-3">
            <SignalCard
              icon={<AlertTriangle className="h-4 w-4" />}
              label="Challenges"
              value={`${workspaceOverview.challenges}`}
              detail={`${activeChallenges.length} active`}
            />
            <SignalCard
              icon={<BookOpen className="h-4 w-4" />}
              label="Journal Entries"
              value={`${workspaceOverview.journalEntries}`}
              detail={
                lastJournalEntry
                  ? `Last entry ${formatProjectDate(lastJournalEntry.createdAt)}`
                  : "No entries yet"
              }
            />
            <SignalCard
              icon={<CircleDot className="h-4 w-4" />}
              label="Completed Tasks"
              value={`${workspaceOverview.completedTasks}`}
              detail={`${workspaceOverview.tasks} total tasks`}
            />
          </div>
        </section>
      </div>
    </div>
  );
}

function OverviewCard({ icon, label, value }: { icon: ReactNode; label: string; value: number }) {
  return (
    <div className="rounded-lg border bg-card p-5">
      <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {icon}
        {label}
      </div>
      <div className="mt-3 text-3xl font-semibold tracking-tight text-foreground">{value}</div>
    </div>
  );
}

function SignalCard({
  icon,
  label,
  value,
  detail,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <div className="rounded-lg border bg-card p-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm font-medium text-foreground">
          {icon}
          {label}
        </div>
        <div className="text-sm font-semibold text-foreground">{value}</div>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">{detail}</p>
    </div>
  );
}

function EmptyDashboardCard({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-lg border bg-card p-8 text-center">
      <div className="mx-auto grid h-10 w-10 place-items-center rounded-full bg-muted text-muted-foreground">
        {icon}
      </div>
      <h3 className="mt-4 text-sm font-medium text-foreground">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">{description}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
