import { useEffect, useState, type ReactNode } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useChallenges } from "@/features/challenges/challenges-context";
import type { Challenge } from "@/lib/challenges";

export function ChallengeFormDialog({
  projectId,
  challenge,
  trigger,
}: {
  projectId: string;
  challenge?: Challenge;
  trigger: ReactNode;
}) {
  const { createChallenge, updateChallenge } = useChallenges();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState(challenge?.title ?? "");
  const [description, setDescription] = useState(challenge?.description ?? "");
  const canSubmit = title.trim().length > 0 && description.trim().length > 0;
  const mode = challenge ? "edit" : "create";

  useEffect(() => {
    if (!open) return;

    setTitle(challenge?.title ?? "");
    setDescription(challenge?.description ?? "");
  }, [challenge, open]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (!canSubmit) return;

            if (challenge) {
              updateChallenge({ id: challenge.id, title, description });
              toast.success("Challenge updated");
            } else {
              createChallenge({ projectId, title, description });
              toast.success("Challenge created");
              setTitle("");
              setDescription("");
            }

            setOpen(false);
          }}
          className="space-y-5"
        >
          <DialogHeader>
            <DialogTitle>{mode === "create" ? "Create Challenge" : "Edit Challenge"}</DialogTitle>
            <DialogDescription>
              Record what is making progress difficult in this Project.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor={`${mode}-challenge-title`}>Title</Label>
              <Input
                id={`${mode}-challenge-title`}
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="What is difficult?"
                autoFocus
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor={`${mode}-challenge-description`}>Description</Label>
              <Textarea
                id={`${mode}-challenge-description`}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Describe the obstacle, uncertainty, risk, or blocker."
              />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={!canSubmit}>
              {mode === "create" ? "Create Challenge" : "Save Changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
