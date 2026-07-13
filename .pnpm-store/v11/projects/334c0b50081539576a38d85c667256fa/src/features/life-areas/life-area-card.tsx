import { Link } from "@tanstack/react-router";
import {
  BookOpen,
  Briefcase,
  Compass,
  Heart,
  Palette,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";

import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LifeAreaActionsMenu } from "@/features/life-areas/life-area-actions-menu";
import type { LifeArea } from "@/lib/life-areas";

const ICONS: Record<string, LucideIcon> = {
  BookOpen,
  Briefcase,
  Compass,
  Heart,
  Palette,
  Users,
  Wallet,
};

export function LifeAreaCard({ area }: { area: LifeArea }) {
  const Icon = ICONS[area.icon] ?? Compass;

  return (
    <Card className="group h-full shadow-none transition-colors hover:border-foreground/20 focus-within:border-foreground/30">
      <CardHeader className="gap-4">
        <div className="flex items-start justify-between gap-4">
          <Link
            to="/life-areas/$lifeAreaId"
            params={{ lifeAreaId: area.slug }}
            className="grid h-10 w-10 place-items-center rounded-lg border bg-background text-muted-foreground transition-colors group-hover:text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
          >
            <Icon className="h-5 w-5" aria-hidden="true" />
            <span className="sr-only">Open {area.name}</span>
          </Link>
          <LifeAreaActionsMenu area={area} />
        </div>
        <Link
          to="/life-areas/$lifeAreaId"
          params={{ lifeAreaId: area.slug }}
          className="block space-y-2 focus:outline-none"
        >
          <div className="flex flex-wrap items-center gap-2">
            <CardTitle className="text-base">{area.name}</CardTitle>
            {area.archivedAt ? (
              <span className="rounded-full border px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                Archived
              </span>
            ) : null}
          </div>
          <CardDescription>{area.description}</CardDescription>
        </Link>
      </CardHeader>
    </Card>
  );
}
