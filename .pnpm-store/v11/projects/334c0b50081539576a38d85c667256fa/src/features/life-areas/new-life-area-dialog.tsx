import { useState, type ReactNode } from "react";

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
import { useLifeAreas } from "@/features/life-areas/life-areas-context";

export function NewLifeAreaDialog({ trigger }: { trigger: ReactNode }) {
  const { createLifeArea } = useLifeAreas();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const canSubmit = name.trim().length > 0;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (!canSubmit) return;

            createLifeArea({ name, description });
            setName("");
            setDescription("");
            setOpen(false);
          }}
          className="space-y-5"
        >
          <DialogHeader>
            <DialogTitle>New Life Area</DialogTitle>
            <DialogDescription>
              Add a personal area to this workspace. It will stay in local state only.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="life-area-name">Title</Label>
              <Input
                id="life-area-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="e.g. Home"
                autoFocus
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="life-area-description">Description</Label>
              <Textarea
                id="life-area-description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="What belongs in this area?"
              />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={!canSubmit}>
              Create Life Area
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
