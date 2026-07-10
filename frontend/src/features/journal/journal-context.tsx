import { useWorkspace } from "@/features/workspace/workspace-context";

export function useJournal() {
  const {
    journalEntries,
    createJournalEntry,
    updateJournalEntry,
    deleteJournalEntry,
    findJournalEntriesByProject,
  } = useWorkspace();

  return {
    journalEntries,
    createJournalEntry,
    updateJournalEntry,
    deleteJournalEntry,
    findJournalEntriesByProject,
  };
}
