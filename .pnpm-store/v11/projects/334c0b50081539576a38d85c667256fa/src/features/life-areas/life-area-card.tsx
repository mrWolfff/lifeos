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

import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
    <Link
      to="/life-areas/$slug"
      params={{ slug: area.slug }}
      className="group block focus:outline-none"
    >
      <Card className="h-full shadow-none transition-colors hover:border-foreground/20 focus-within:border-foreground/30">
        <CardHeader className="gap-4">
          <div className="grid h-10 w-10 place-items-center rounded-lg border bg-background text-muted-foreground transition-colors group-hover:text-foreground">
            <Icon className="h-5 w-5" />
          </div>
          <div className="space-y-2">
            <CardTitle className="text-base">{area.name}</CardTitle>
            <CardDescription>{area.description}</CardDescription>
          </div>
        </CardHeader>
      </Card>
    </Link>
  );
}
