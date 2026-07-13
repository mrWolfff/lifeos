import { createFileRoute } from "@tanstack/react-router";
import { Plus } from "lucide-react";

import { PageHeader } from "@/components/page-primitives";
import { Button } from "@/components/ui/button";
import { LifeAreaCard } from "@/features/life-areas/life-area-card";
import { useLifeAreas } from "@/features/life-areas/life-areas-context";
import { NewLifeAreaDialog } from "@/features/life-areas/new-life-area-dialog";

export const Route = createFileRoute("/life-areas/")({
  head: () => ({
    meta: [
      { title: "Life Areas - LifeOS" },
      {
        name: "description",
        content: "A calm overview of the important areas in this LifeOS workspace.",
      },
    ],
  }),
  component: LifeAreasIndexPage,
});

export function LifeAreasIndexPage() {
  const { lifeAreas } = useLifeAreas();
  const activeLifeAreas = lifeAreas.filter((area) => !area.archivedAt);
  const archivedLifeAreas = lifeAreas.filter((area) => area.archivedAt);

  return (
    <div className="mx-auto w-full max-w-6xl px-6 py-10 sm:py-12">
      <PageHeader
        title="Life Areas"
        description="A calm structure for the important areas of your life."
        actions={
          <NewLifeAreaDialog
            trigger={
              <Button size="sm">
                <Plus className="h-4 w-4" />
                New Life Area
              </Button>
            }
          />
        }
      />

      <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {activeLifeAreas.map((area) => (
          <LifeAreaCard key={area.slug} area={area} />
        ))}
      </div>

      {archivedLifeAreas.length > 0 ? (
        <section className="mt-12 border-t pt-8">
          <div>
            <h2 className="text-sm font-semibold tracking-tight text-foreground">
              Archived Life Areas
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Preserved with their Projects and history. Restore them when they become active again.
            </p>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {archivedLifeAreas.map((area) => (
              <LifeAreaCard key={area.slug} area={area} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
