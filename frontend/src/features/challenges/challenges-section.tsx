import { AlertTriangle, ChevronDown, Plus } from "lucide-react";
import { useState } from "react";

import { EmptyState } from "@/components/page-primitives";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ChallengeCard } from "@/features/challenges/challenge-card";
import { ChallengeFormDialog } from "@/features/challenges/challenge-form-dialog";
import { useChallenges } from "@/features/challenges/challenges-context";

export function ChallengesSection({ projectId }: { projectId: string }) {
  const { findChallengesByProject } = useChallenges();
  const [resolvedOpen, setResolvedOpen] = useState(false);
  const challenges = findChallengesByProject(projectId);
  const activeChallenges = challenges.filter((challenge) => challenge.status === "Active");
  const resolvedChallenges = challenges.filter((challenge) => challenge.status === "Resolved");

  return (
    <section className="space-y-4 xl:col-span-2">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-sm font-semibold tracking-tight text-foreground">Challenges</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Obstacles, uncertainties, risks, and blockers affecting this Project.
          </p>
        </div>
        <ChallengeFormDialog
          projectId={projectId}
          trigger={
            <Button size="sm" variant="outline">
              <Plus className="h-4 w-4" />
              Add Challenge
            </Button>
          }
        />
      </div>

      <div className="grid grid-cols-2 gap-3 sm:max-w-sm">
        <ChallengeSummary label="Active" value={activeChallenges.length} />
        <ChallengeSummary label="Resolved" value={resolvedChallenges.length} />
      </div>

      {activeChallenges.length > 0 ? (
        <div className="space-y-3">
          {activeChallenges.map((challenge) => (
            <ChallengeCard key={challenge.id} challenge={challenge} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<AlertTriangle className="h-5 w-5" />}
          title="No active challenges"
          description="Record a Challenge when progress is difficult, uncertain, risky, or blocked."
          action={
            <ChallengeFormDialog
              projectId={projectId}
              trigger={
                <Button size="sm" variant="outline">
                  <Plus className="h-4 w-4" />
                  Add Challenge
                </Button>
              }
            />
          }
        />
      )}

      {resolvedChallenges.length > 0 ? (
        <Collapsible open={resolvedOpen} onOpenChange={setResolvedOpen}>
          <div className="rounded-lg border bg-muted/20">
            <CollapsibleTrigger asChild>
              <button
                type="button"
                className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
              >
                <div>
                  <h3 className="text-sm font-medium text-foreground">Resolved Challenges</h3>
                  <p className="text-xs text-muted-foreground">
                    {resolvedChallenges.length} resolved note
                    {resolvedChallenges.length === 1 ? "" : "s"}
                  </p>
                </div>
                <ChevronDown
                  className={[
                    "h-4 w-4 text-muted-foreground transition-transform",
                    resolvedOpen ? "rotate-180" : "",
                  ].join(" ")}
                />
              </button>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <div className="space-y-3 border-t p-4">
                {resolvedChallenges.map((challenge) => (
                  <ChallengeCard key={challenge.id} challenge={challenge} />
                ))}
              </div>
            </CollapsibleContent>
          </div>
        </Collapsible>
      ) : null}
    </section>
  );
}

function ChallengeSummary({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border bg-card p-3">
      <div className="text-2xl font-semibold tracking-tight text-foreground">{value}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </div>
  );
}
