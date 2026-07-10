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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useJournal } from "@/features/journal/journal-context";
import { JOURNAL_ENTRY_TYPES, type JournalEntry, type JournalEntryType } from "@/lib/journal";

export function JournalEntryFormDialog({
  projectId,
  entry,
  trigger,
}: {
  projectId: string;
  entry?: JournalEntry;
  trigger: ReactNode;
}) {
  const { createJournalEntry, updateJournalEntry } = useJournal();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState(entry?.title ?? "");
  const [content, setContent] = useState(entry?.content ?? "");
  const [type, setType] = useState<JournalEntryType>(entry?.type ?? "Note");
  const canSubmit = title.trim().length > 0;
  const mode = entry ? "edit" : "create";

  useEffect(() => {
    if (!open) return;

    setTitle(entry?.title ?? "");
    setContent(entry?.content ?? "");
    setType(entry?.type ?? "Note");
  }, [entry, open]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (!canSubmit) return;

            if (entry) {
              updateJournalEntry({ id: entry.id, title, content, type });
              toast.success("Journal entry updated");
            } else {
              createJournalEntry({ projectId, title, content, type });
              toast.success("Journal entry created");
              setTitle("");
              setContent("");
              setType("Note");
            }

            setOpen(false);
          }}
          className="space-y-5"
        >
          <DialogHeader>
            <DialogTitle>
              {mode === "create" ? "Create Journal Entry" : "Edit Journal Entry"}
            </DialogTitle>
            <DialogDescription>
              Capture a meaningful event, decision, progress update, milestone, or learning.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor={`${mode}-journal-entry-title`}>Title</Label>
              <Input
                id={`${mode}-journal-entry-title`}
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="What should future you remember?"
                autoFocus
              />
            </div>

            <div className="space-y-2">
              <Label>Type</Label>
              <Select value={type} onValueChange={(value) => setType(value as JournalEntryType)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  {JOURNAL_ENTRY_TYPES.map((entryType) => (
                    <SelectItem key={entryType} value={entryType}>
                      {entryType}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor={`${mode}-journal-entry-content`}>Content</Label>
              <Textarea
                id={`${mode}-journal-entry-content`}
                value={content}
                onChange={(event) => setContent(event.target.value)}
                placeholder="Optional context. Plain text only for now."
                className="min-h-36"
              />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={!canSubmit}>
              {mode === "create" ? "Create Entry" : "Save Changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
