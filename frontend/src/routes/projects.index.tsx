import { Link, createFileRoute } from "@tanstack/react-router";
import { ChevronDown, FolderKanban, Search } from "lucide-react";
import { useMemo, useState } from "react";

import { EmptyState, PageHeader } from "@/components/page-primitives";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ProjectCard } from "@/features/projects/project-card";
import { useLifeAreas } from "@/features/life-areas/life-areas-context";
import { useProjects } from "@/features/projects/projects-context";
import { PROJECT_STATUSES } from "@/lib/projects";

export const Route = createFileRoute("/projects/")({
  head: () => ({
    meta: [
      { title: "Projects - LifeOS" },
      {
        name: "description",
        content: "All Projects grouped by Life Area.",
      },
    ],
  }),
  component: ProjectsIndexPage,
});

export function ProjectsIndexPage() {
  const { lifeAreas } = useLifeAreas();
  const { projects, findProjectsByLifeArea } = useProjects();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const activeLifeAreas = useMemo(() => lifeAreas.filter((area) => !area.archivedAt), [lifeAreas]);
  const archivedProjects = useMemo(
    () => projects.filter((project) => project.status === "Archived"),
    [projects],
  );
  const filteredArchivedProjects = useMemo(
    () =>
      archivedProjects.filter((project) => {
        const matchesStatus = statusFilter === "all" || statusFilter === "Archived";
        const matchesQuery =
          !normalizedQuery ||
          [project.title, project.description ?? ""].some((value) =>
            value.toLowerCase().includes(normalizedQuery),
          );

        return matchesStatus && matchesQuery;
      }),
    [archivedProjects, normalizedQuery, statusFilter],
  );
  const filteredProjectsByArea = useMemo(
    () =>
      activeLifeAreas
        .map((area) => ({
          area,
          projects: findProjectsByLifeArea(area.slug).filter((project) => {
            if (project.status === "Archived") return false;
            const matchesStatus = statusFilter === "all" || project.status === statusFilter;
            const matchesQuery =
              !normalizedQuery ||
              [project.title, project.description ?? ""].some((value) =>
                value.toLowerCase().includes(normalizedQuery),
              );

            return matchesStatus && matchesQuery;
          }),
        }))
        .filter((group) => group.projects.length > 0),
    [activeLifeAreas, findProjectsByLifeArea, normalizedQuery, statusFilter],
  );
  const hasFilters = normalizedQuery.length > 0 || statusFilter !== "all";

  return (
    <div className="mx-auto w-full max-w-6xl px-6 py-10 sm:py-12">
      <PageHeader title="Projects" description="All Projects grouped by Life Area." />

      <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-[1fr_220px]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Search projects"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger>
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {PROJECT_STATUSES.map((status) => (
              <SelectItem key={status} value={status}>
                {status}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {projects.length === 0 ? (
        <div className="mt-10">
          <EmptyState
            icon={<FolderKanban className="h-5 w-5" />}
            title="No projects yet"
            description="Projects created inside Life Areas will appear here."
          />
        </div>
      ) : filteredProjectsByArea.length === 0 && filteredArchivedProjects.length === 0 ? (
        <div className="mt-10">
          <EmptyState
            icon={<FolderKanban className="h-5 w-5" />}
            title="No matching projects"
            description={
              hasFilters
                ? "Try a different search or status filter."
                : "Projects created inside Life Areas will appear here."
            }
          />
        </div>
      ) : (
        <div className="mt-10 space-y-4">
          {filteredProjectsByArea.map(({ area, projects: areaProjects }) => {
            return (
              <Collapsible key={area.slug} defaultOpen>
                <div className="rounded-lg border bg-card">
                  <CollapsibleTrigger className="group flex w-full items-center justify-between gap-4 px-5 py-4 text-left">
                    <div>
                      <h2 className="text-sm font-semibold tracking-tight text-foreground">
                        {area.name}
                      </h2>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {areaProjects.length} project{areaProjects.length === 1 ? "" : "s"}
                      </p>
                    </div>
                    <ChevronDown className="h-4 w-4 text-muted-foreground transition-transform group-data-[state=open]:rotate-180" />
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <div className="space-y-3 border-t p-4">
                      {areaProjects.map((project) => (
                        <ProjectCard key={project.id} project={project} />
                      ))}
                      <Link
                        to="/life-areas/$lifeAreaId"
                        params={{ lifeAreaId: area.slug }}
                        className="inline-flex text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
                      >
                        Back to {area.name}
                      </Link>
                    </div>
                  </CollapsibleContent>
                </div>
              </Collapsible>
            );
          })}
        </div>
      )}

      {filteredArchivedProjects.length > 0 ? (
        <section className="mt-12 border-t pt-8">
          <h2 className="text-sm font-semibold tracking-tight text-foreground">
            Archived Projects
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Preserved Projects that are hidden from default active lists.
          </p>
          <div className="mt-4 space-y-3">
            {filteredArchivedProjects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
