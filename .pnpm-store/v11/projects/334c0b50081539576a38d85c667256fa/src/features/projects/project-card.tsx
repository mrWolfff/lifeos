import { Link } from "@tanstack/react-router";
import { AlertTriangle, CheckSquare, Clock } from "lucide-react";

import { useChallenges } from "@/features/challenges/challenges-context";
import { ProjectStatusBadge } from "@/features/projects/project-status-badge";
import { useTasks } from "@/features/tasks/tasks-context";
import { formatProjectDate, type Project } from "@/lib/projects";

export function ProjectCard({ project }: { project: Project }) {
  const { findChallengesByProject } = useChallenges();
  const { findTasksByProject } = useTasks();
  const challengeCount = findChallengesByProject(project.id).length;
  const taskCount = findTasksByProject(project.id).length;

  return (
    <Link
      to="/projects/$projectId"
      params={{ projectId: project.id }}
      className="group block rounded-lg border bg-card p-5 transition-colors hover:border-foreground/20 focus:outline-none focus:ring-1 focus:ring-ring"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate text-base font-medium tracking-tight text-foreground">
              {project.title}
            </h3>
            <ProjectStatusBadge status={project.status} />
          </div>
          {project.description ? (
            <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{project.description}</p>
          ) : (
            <p className="mt-2 text-sm text-muted-foreground">No description yet.</p>
          )}
        </div>

        <div className="flex shrink-0 flex-wrap gap-4 text-xs text-muted-foreground sm:justify-end">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" />
            Updated {formatProjectDate(project.updatedAt)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckSquare className="h-3.5 w-3.5" />
            {taskCount} task{taskCount === 1 ? "" : "s"}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <AlertTriangle className="h-3.5 w-3.5" />
            {challengeCount} challenge{challengeCount === 1 ? "" : "s"}
          </span>
        </div>
      </div>
    </Link>
  );
}
