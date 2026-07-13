import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { FolderKanban, Plus } from "lucide-react";

import { EmptyState, PageHeader } from "@/components/page-primitives";
import { Button } from "@/components/ui/button";
import { LifeAreaActionsMenu } from "@/features/life-areas/life-area-actions-menu";
import { useLifeAreas } from "@/features/life-areas/life-areas-context";
import { NewProjectDialog } from "@/features/projects/new-project-dialog";
import { ProjectCard } from "@/features/projects/project-card";
import { useProjects } from "@/features/projects/projects-context";

export const Route = createFileRoute("/life-areas/$lifeAreaId")({
  head: () => ({
    meta: [
      { title: "Life Area - LifeOS" },
      {
        name: "description",
        content: "Projects inside a Life Area in the LifeOS workspace.",
      },
    ],
  }),
  component: LifeAreaRoutePage,
});

function LifeAreaRoutePage() {
  const { lifeAreaId } = Route.useParams();

  return <LifeAreaDetailPage lifeAreaId={lifeAreaId} />;
}

export function LifeAreaDetailPage({ lifeAreaId }: { lifeAreaId: string }) {
  const { findLifeArea } = useLifeAreas();
  const { findProjectsByLifeArea } = useProjects();
  const navigate = useNavigate();
  const area = findLifeArea(lifeAreaId);

  if (!area) {
    return (
      <div className="mx-auto w-full max-w-4xl px-6 py-12">
        <PageHeader
          title="Life Area not found"
          description="This area is not available in the current workspace state."
        />
      </div>
    );
  }

  const projects = findProjectsByLifeArea(area.slug);
  const activeProjects = projects.filter((project) => project.status !== "Archived");
  const archivedProjects = projects.filter((project) => project.status === "Archived");
  const afterRemove = () => {
    void navigate({ to: "/life-areas" });
  };

  return (
    <div className="mx-auto w-full max-w-5xl px-6 py-10 sm:py-12">
      <PageHeader
        title={area.name}
        description={area.description}
        actions={
          <div className="flex items-center gap-2">
            {!area.archivedAt ? (
              <NewProjectDialog
                lifeAreaId={area.slug}
                trigger={
                  <Button size="sm">
                    <Plus className="h-4 w-4" />
                    Create Project
                  </Button>
                }
              />
            ) : null}
            <LifeAreaActionsMenu area={area} afterRemove={afterRemove} />
          </div>
        }
      />

      <section className="mt-10 space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold tracking-tight text-foreground">Projects</h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Work organized within this Life Area.
            </p>
          </div>
        </div>

        {activeProjects.length > 0 ? (
          <div className="space-y-3">
            {activeProjects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<FolderKanban className="h-5 w-5" />}
            title="No projects yet"
            description="Create a Project to organize work inside this Life Area."
            action={
              area.archivedAt ? undefined : (
                <NewProjectDialog
                  lifeAreaId={area.slug}
                  trigger={
                    <Button size="sm" variant="outline">
                      <Plus className="h-4 w-4" />
                      Create Project
                    </Button>
                  }
                />
              )
            }
          />
        )}

        {archivedProjects.length > 0 ? (
          <div className="rounded-lg border bg-card p-4">
            <h3 className="text-sm font-semibold tracking-tight text-foreground">
              Archived Projects
            </h3>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Preserved Projects that are hidden from the active list.
            </p>
            <div className="mt-4 space-y-3">
              {archivedProjects.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          </div>
        ) : null}
      </section>
    </div>
  );
}
