import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight, CircleDot, Clock, FolderOpen, AlertCircle } from "lucide-react";

import { PageHeader, SectionHeader } from "@/components/page-primitives";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  component: Dashboard,
});

function Dashboard() {
  return (
    <div className="mx-auto w-full max-w-6xl px-6 py-10 sm:py-12">
      <PageHeader
        title="Good morning"
        description="A calm overview of what matters today."
        actions={
          <Button variant="outline" size="sm">
            <CircleDot className="h-4 w-4" />
            Customize
          </Button>
        }
      />

      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-3">
        <section className="space-y-4 lg:col-span-2">
          <SectionHeader
            title="Today's Focus"
            description="What deserves your attention right now."
            actions={
              <button className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground">
                View all <ArrowUpRight className="h-3 w-3" />
              </button>
            }
          />
          <PlaceholderList rows={4} />
        </section>

        <section className="space-y-4">
          <SectionHeader
            title="Needs Attention"
            description="Items waiting on you."
          />
          <PlaceholderList rows={3} compact />
        </section>

        <section className="space-y-4 lg:col-span-2">
          <SectionHeader
            title="Recent Projects"
            description="Where you left off."
            actions={
              <button className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground">
                All projects <ArrowUpRight className="h-3 w-3" />
              </button>
            }
          />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <PlaceholderCard key={i} />
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <SectionHeader
            title="Recent Activity"
            description="A quiet timeline."
          />
          <div className="space-y-4 rounded-lg border bg-card p-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-start gap-3">
                <div className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-muted-foreground/40" />
                <div className="min-w-0 flex-1 space-y-2">
                  <Skeleton className="h-3 w-4/5" />
                  <Skeleton className="h-2 w-1/3" />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function PlaceholderList({ rows, compact = false }: { rows: number; compact?: boolean }) {
  const icons = [Clock, FolderOpen, AlertCircle, CircleDot];
  return (
    <div className="overflow-hidden rounded-lg border bg-card">
      {Array.from({ length: rows }).map((_, i) => {
        const Icon = icons[i % icons.length];
        return (
          <div
            key={i}
            className="flex items-center gap-3 border-b px-4 py-3 last:border-b-0"
          >
            <Icon className="h-4 w-4 shrink-0 text-muted-foreground/60" />
            <div className="min-w-0 flex-1 space-y-2">
              <Skeleton className={compact ? "h-3 w-2/3" : "h-3 w-3/4"} />
              {!compact && <Skeleton className="h-2 w-1/3" />}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function PlaceholderCard() {
  return (
    <div className="group rounded-lg border bg-card p-5 transition-colors hover:border-foreground/20">
      <div className="flex items-center gap-2">
        <div className="h-2 w-2 rounded-full bg-muted-foreground/40" />
        <Skeleton className="h-3 w-24" />
      </div>
      <div className="mt-4 space-y-2">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
      </div>
      <div className="mt-6 flex items-center justify-between">
        <Skeleton className="h-2 w-16" />
        <Skeleton className="h-2 w-10" />
      </div>
    </div>
  );
}
