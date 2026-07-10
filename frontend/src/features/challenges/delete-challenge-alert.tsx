import type { ReactNode } from "react";
import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useChallenges } from "@/features/challenges/challenges-context";
import type { Challenge } from "@/lib/challenges";

export function DeleteChallengeAlert({
  challenge,
  trigger,
}: {
  challenge: Challenge;
  trigger: ReactNode;
}) {
  const { deleteChallenge } = useChallenges();

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete Challenge?</AlertDialogTitle>
          <AlertDialogDescription>
            This removes "{challenge.title}" from the local workspace state for this session.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={() => {
              deleteChallenge(challenge.id);
              toast.success("Challenge deleted");
            }}
          >
            Delete Challenge
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
