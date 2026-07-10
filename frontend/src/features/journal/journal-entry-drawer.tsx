import { Pencil, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { DeleteJournalEntryAlert } from "@/features/journal/delete-journal-entry-alert";
import { JournalEntryFormDialog } from "@/features/journal/journal-entry-form-dialog";
import { JournalEntryTypeBadge } from "@/features/journal/journal-entry-type-badge";
import { formatJournalDate, type JournalEntry } from "@/lib/journal";

export function JournalEntryDrawer({
  entry,
  open,
  onOpenChange,
}: {
  entry?: JournalEntry;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-2xl">
        {entry ? (
          <div className="space-y-8">
            <SheetHeader>
              <div>
                <JournalEntryTypeBadge type={entry.type} />
              </div>
              <SheetTitle className="text-2xl tracking-tight">{entry.title}</SheetTitle>
              <SheetDescription>
                Created {formatJournalDate(entry.createdAt)} · Last updated{" "}
                {formatJournalDate(entry.updatedAt)}
              </SheetDescription>
            </SheetHeader>

            <div className="flex flex-wrap gap-2">
              <JournalEntryFormDialog
                projectId={entry.projectId}
                entry={entry}
                trigger={
                  <Button size="sm" variant="outline">
                    <Pencil className="h-4 w-4" />
                    Edit Entry
                  </Button>
                }
              />
              <DeleteJournalEntryAlert
                entry={entry}
                onDeleted={() => onOpenChange(false)}
                trigger={
                  <Button size="sm" variant="outline">
                    <Trash2 className="h-4 w-4" />
                    Delete Entry
                  </Button>
                }
              />
            </div>

            <article className="rounded-lg border bg-card p-5">
              {entry.content ? (
                <p className="whitespace-pre-line text-sm leading-7 text-foreground">
                  {entry.content}
                </p>
              ) : (
                <p className="text-sm text-muted-foreground">No content yet.</p>
              )}
            </article>
          </div>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
