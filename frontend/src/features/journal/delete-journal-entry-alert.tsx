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
import { useJournal } from "@/features/journal/journal-context";
import type { JournalEntry } from "@/lib/journal";

export function DeleteJournalEntryAlert({
  entry,
  trigger,
  onDeleted,
}: {
  entry: JournalEntry;
  trigger: ReactNode;
  onDeleted?: () => void;
}) {
  const { deleteJournalEntry } = useJournal();

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete Journal Entry?</AlertDialogTitle>
          <AlertDialogDescription>
            This removes "{entry.title}" from the local workspace state for this session.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={() => {
              deleteJournalEntry(entry.id);
              toast.success("Journal entry deleted");
              onDeleted?.();
            }}
          >
            Delete Entry
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
