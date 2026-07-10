import { Pencil, RotateCcw, Trash2, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { ChallengeFormDialog } from "@/features/challenges/challenge-form-dialog";
import { ChallengeStatusBadge } from "@/features/challenges/challenge-status-badge";
import { DeleteChallengeAlert } from "@/features/challenges/delete-challenge-alert";
import { useChallenges } from "@/features/challenges/challenges-context";
import { formatChallengeDate, type Challenge } from "@/lib/challenges";

export function ChallengeCard({ challenge }: { challenge: Challenge }) {
  const { setChallengeStatus } = useChallenges();
  const isResolved = challenge.status === "Resolved";

  return (
    <article
      className={[
        "rounded-lg border bg-card p-4 transition-colors",
        isResolved ? "opacity-75" : "hover:border-foreground/20",
      ].join(" ")}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-medium tracking-tight text-foreground">
              {challenge.title}
            </h3>
            <ChallengeStatusBadge status={challenge.status} />
          </div>
          <p className="mt-2 whitespace-pre-line text-sm leading-6 text-muted-foreground">
            {challenge.description}
          </p>
          <p className="mt-3 text-xs text-muted-foreground">
            Created {formatChallengeDate(challenge.createdAt)}
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap gap-2">
          <ChallengeFormDialog
            projectId={challenge.projectId}
            challenge={challenge}
            trigger={
              <Button size="icon" variant="ghost" aria-label={`Edit ${challenge.title}`}>
                <Pencil className="h-4 w-4" />
              </Button>
            }
          />
          <Button
            size="icon"
            variant="ghost"
            aria-label={isResolved ? `Reopen ${challenge.title}` : `Resolve ${challenge.title}`}
            onClick={() => {
              setChallengeStatus(challenge.id, isResolved ? "Active" : "Resolved");
              toast.success(isResolved ? "Challenge reopened" : "Challenge resolved");
            }}
          >
            {isResolved ? <RotateCcw className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}
          </Button>
          <DeleteChallengeAlert
            challenge={challenge}
            trigger={
              <Button size="icon" variant="ghost" aria-label={`Delete ${challenge.title}`}>
                <Trash2 className="h-4 w-4" />
              </Button>
            }
          />
        </div>
      </div>
    </article>
  );
}
