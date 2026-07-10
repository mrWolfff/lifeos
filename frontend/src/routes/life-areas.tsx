import { createFileRoute } from "@tanstack/react-router";
import { Plus } from "lucide-react";

import { PageHeader } from "@/components/page-primitives";
import { Button } from "@/components/ui/button";
import { LifeAreaCard } from "@/features/life-areas/life-area-card";
import { useLifeAreas } from "@/features/life-areas/life-areas-context";
import { NewLifeAreaDialog } from "@/features/life-areas/new-life-area-dialog";

export const Route = createFileRoute("/life-areas")({
  head: () => ({
    meta: [
      { title: "Life Areas - LifeOS" },
      {
        name: "description",
        content: "A calm overview of the important areas in this LifeOS workspace.",
      },
    ],
  }),
  component: LifeAreasPage,
});

function LifeAreasPage() {
  const { lifeAreas } = useLifeAreas();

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
        {lifeAreas.map((area) => (
          <LifeAreaCard key={area.slug} area={area} />
        ))}
      </div>
    </div>
  );
}
