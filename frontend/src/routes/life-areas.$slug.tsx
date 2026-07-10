import { createFileRoute } from "@tanstack/react-router";
import { FolderKanban, Plus } from "lucide-react";

import { EmptyState, PageHeader } from "@/components/page-primitives";
import { Button } from "@/components/ui/button";
import { useLifeAreas } from "@/features/life-areas/life-areas-context";
import { NewProjectDialog } from "@/features/projects/new-project-dialog";
import { ProjectCard } from "@/features/projects/project-card";
import { useProjects } from "@/features/projects/projects-context";

export const Route = createFileRoute("/life-areas/$slug")({
  head: () => ({
    meta: [
      { title: "Life Area - LifeOS" },
      {
        name: "description",
        content: "Projects inside a Life Area in the LifeOS workspace.",
      },
    ],
  }),
  component: LifeAreaPage,
});

function LifeAreaPage() {
  const { slug } = Route.useParams();
  const { findLifeArea } = useLifeAreas();
  const { findProjectsByLifeArea } = useProjects();
  const area = findLifeArea(slug);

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

  return (
    <div className="mx-auto w-full max-w-5xl px-6 py-10 sm:py-12">
      <PageHeader
        title={area.name}
        description={area.description}
        actions={
          <NewProjectDialog
            lifeAreaSlug={area.slug}
            trigger={
              <Button size="sm">
                <Plus className="h-4 w-4" />
                Create Project
              </Button>
            }
          />
        }
      />

      <section className="mt-10 space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold tracking-tight text-foreground">
              Projects
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Work organized within this Life Area.
            </p>
          </div>
        </div>

        {projects.length > 0 ? (
          <div className="space-y-3">
            {projects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<FolderKanban className="h-5 w-5" />}
            title="No projects yet"
            description="Create a Project to organize work inside this Life Area."
            action={
              <NewProjectDialog
                lifeAreaSlug={area.slug}
                trigger={
                  <Button size="sm" variant="outline">
                    <Plus className="h-4 w-4" />
                    Create Project
                  </Button>
                }
              />
            }
          />
        )}
      </section>
    </div>
  );
}
