import { BookOpen, Plus } from "lucide-react";
import { useState } from "react";

import { EmptyState } from "@/components/page-primitives";
import { Button } from "@/components/ui/button";
import { JournalEntryDrawer } from "@/features/journal/journal-entry-drawer";
import { JournalEntryFormDialog } from "@/features/journal/journal-entry-form-dialog";
import { JournalEntryTypeBadge } from "@/features/journal/journal-entry-type-badge";
import { useJournal } from "@/features/journal/journal-context";
import { formatJournalDate, formatRelativeJournalDate, type JournalEntry } from "@/lib/journal";

export function JournalSection({ projectId }: { projectId: string }) {
  const { findJournalEntriesByProject } = useJournal();
  const [selectedEntryId, setSelectedEntryId] = useState<string | null>(null);
  const entries = findJournalEntriesByProject(projectId);
  const selectedEntry = entries.find((entry) => entry.id === selectedEntryId);
  const lastEntry = entries[0];

  return (
    <section className="space-y-4 xl:col-span-3">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-sm font-semibold tracking-tight text-foreground">Journal</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            A chronological memory of meaningful events, decisions, progress, and learning.
          </p>
        </div>
        <JournalEntryFormDialog
          projectId={projectId}
          trigger={
            <Button size="sm" variant="outline">
              <Plus className="h-4 w-4" />
              New Entry
            </Button>
          }
        />
      </div>

      <div className="rounded-lg border bg-card p-4">
        <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Journal
        </div>
        <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
          <p className="text-2xl font-semibold tracking-tight text-foreground">
            {entries.length} {entries.length === 1 ? "Entry" : "Entries"}
          </p>
          <p className="text-sm text-muted-foreground">
            Last entry: {formatRelativeJournalDate(lastEntry?.createdAt)}
          </p>
        </div>
      </div>

      {entries.length > 0 ? (
        <div className="relative space-y-0">
          {entries.map((entry, index) => (
            <TimelineEntry
              key={entry.id}
              entry={entry}
              last={index === entries.length - 1}
              onOpen={() => setSelectedEntryId(entry.id)}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<BookOpen className="h-5 w-5" />}
          title="No journal entries yet"
          description="Capture meaningful project memory as decisions, progress, milestones, learnings, or notes."
          action={
            <JournalEntryFormDialog
              projectId={projectId}
              trigger={
                <Button size="sm" variant="outline">
                  <Plus className="h-4 w-4" />
                  New Entry
                </Button>
              }
            />
          }
        />
      )}

      <JournalEntryDrawer
        entry={selectedEntry}
        open={selectedEntryId !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedEntryId(null);
        }}
      />
    </section>
  );
}

function TimelineEntry({
  entry,
  last,
  onOpen,
}: {
  entry: JournalEntry;
  last: boolean;
  onOpen: () => void;
}) {
  const preview = entry.content?.trim() || "No content yet.";

  return (
    <div className="relative grid grid-cols-[1.25rem_1fr] gap-4 pb-5">
      <div className="relative flex justify-center">
        <span className="mt-4 h-2.5 w-2.5 rounded-full border bg-background" />
        {!last ? <span className="absolute top-8 h-full w-px bg-border" /> : null}
      </div>
      <button
        type="button"
        onClick={onOpen}
        className="rounded-lg border bg-card p-4 text-left transition-colors hover:border-foreground/20 focus:outline-none focus:ring-1 focus:ring-ring"
      >
        <div className="flex flex-wrap items-center gap-2">
          <JournalEntryTypeBadge type={entry.type} />
          <span className="text-xs text-muted-foreground">
            {formatJournalDate(entry.createdAt)}
          </span>
        </div>
        <h3 className="mt-3 text-base font-medium tracking-tight text-foreground">{entry.title}</h3>
        <p className="mt-2 line-clamp-3 text-sm leading-6 text-muted-foreground">{preview}</p>
      </button>
    </div>
  );
}
