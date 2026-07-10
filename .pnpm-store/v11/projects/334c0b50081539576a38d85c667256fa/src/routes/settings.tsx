import { createFileRoute } from "@tanstack/react-router";
import { Download, Upload } from "lucide-react";
import { useRef, useState } from "react";

import { PageHeader, SectionHeader } from "@/components/page-primitives";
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
import { Button } from "@/components/ui/button";
import { useWorkspace } from "@/features/workspace/workspace-context";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings — LifeOS" },
      { name: "description", content: "Configure your LifeOS workspace." },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  const {
    exportWorkspace,
    importWorkspace,
    resetWorkspace,
    workspaceMetadata,
    workspaceOverview,
    workspaceStatus,
  } = useWorkspace();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [pendingImport, setPendingImport] = useState<unknown | null>(null);
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [workspaceMessage, setWorkspaceMessage] = useState<string | null>(null);

  const exportCurrentWorkspace = () => {
    const snapshot = exportWorkspace();
    const file = new Blob([JSON.stringify(snapshot, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");

    link.href = url;
    link.download = "lifeos-workspace.json";
    link.click();
    URL.revokeObjectURL(url);
    setWorkspaceMessage("Workspace exported.");
  };

  const prepareImport = async (file?: File) => {
    if (!file) return;

    try {
      const parsed = JSON.parse(await file.text()) as unknown;

      setPendingImport(parsed);
      setImportDialogOpen(true);
      setWorkspaceMessage(null);
    } catch {
      setPendingImport(null);
      setWorkspaceMessage("That file is not valid JSON.");
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const confirmImport = () => {
    if (!pendingImport) return;

    const imported = importWorkspace(pendingImport);

    if (!imported) {
      setWorkspaceMessage("That file is not a valid LifeOS workspace.");
      setPendingImport(null);
      setImportDialogOpen(false);
      return;
    }

    window.location.reload();
  };

  return (
    <div className="mx-auto w-full max-w-3xl px-6 py-10 sm:py-12">
      <PageHeader title="Settings" description="Preferences for your workspace." />

      <div className="mt-10 space-y-10">
        <section className="space-y-4">
          <SectionHeader title="Workspace" description="Local storage and workspace safety." />
          <div className="rounded-lg border bg-card p-6">
            <div className="grid gap-4 text-sm sm:grid-cols-2">
              <WorkspaceSetting label="Workspace Status" value={workspaceStatus} />
              <WorkspaceSetting label="Storage Type" value="Stored locally" />
              <WorkspaceSetting
                label="Workspace Version"
                value={`Version ${workspaceMetadata.version}`}
              />
              <WorkspaceSetting
                label="Last Saved"
                value={formatLastSaved(workspaceMetadata.lastSaved)}
              />
            </div>
            <p className="mt-5 text-xs text-muted-foreground">
              Saving happens automatically. There is no manual save action.
            </p>
            {workspaceMessage ? (
              <p className="mt-3 text-xs text-muted-foreground">{workspaceMessage}</p>
            ) : null}
          </div>
        </section>

        <section className="space-y-4">
          <SectionHeader
            title="Workspace Overview"
            description="A simple summary of the current local workspace."
          />
          <div className="rounded-lg border bg-card p-6">
            <div className="grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
              <WorkspaceSetting label="Life Areas" value={`${workspaceOverview.lifeAreas}`} />
              <WorkspaceSetting label="Projects" value={`${workspaceOverview.projects}`} />
              <WorkspaceSetting label="Tasks" value={`${workspaceOverview.tasks}`} />
              <WorkspaceSetting
                label="Completed Tasks"
                value={`${workspaceOverview.completedTasks}`}
              />
              <WorkspaceSetting label="Challenges" value={`${workspaceOverview.challenges}`} />
              <WorkspaceSetting
                label="Journal Entries"
                value={`${workspaceOverview.journalEntries}`}
              />
              <WorkspaceSetting label="Storage Type" value="Stored locally" />
              <WorkspaceSetting
                label="Workspace Version"
                value={`Version ${workspaceMetadata.version}`}
              />
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <SectionHeader
            title="Workspace Backup"
            description="Export or restore the complete local workspace."
          />
          <div className="rounded-lg border bg-card p-6">
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button variant="outline" onClick={exportCurrentWorkspace}>
                <Download className="h-4 w-4" />
                Export Workspace
              </Button>
              <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
                <Upload className="h-4 w-4" />
                Import Workspace
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={(event) => {
                  void prepareImport(event.target.files?.[0]);
                }}
              />
            </div>
            <p className="mt-4 text-xs text-muted-foreground">
              Importing replaces the current workspace after confirmation.
            </p>
          </div>
        </section>

        <section className="space-y-4">
          <SectionHeader
            title="Danger Zone"
            description="Reset local workspace data on this device."
          />
          <div className="rounded-lg border border-destructive/30 bg-card p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-sm font-medium text-foreground">Reset Workspace</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Remove persisted data and restore the default workspace.
                </p>
              </div>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="outline">Reset Workspace</Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Reset Workspace?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will remove all locally stored Life Areas, Projects, Tasks, Challenges,
                      and Journal Entries on this device. This cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={resetWorkspace}>Reset Workspace</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        </section>

        <AlertDialog open={importDialogOpen} onOpenChange={setImportDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Import Workspace?</AlertDialogTitle>
              <AlertDialogDescription>
                This will replace the current local workspace with the selected file. Export your
                current workspace first if you want to keep a backup.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => setPendingImport(null)}>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={confirmImport}>Import Workspace</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {[
          { title: "Profile", description: "Your name, avatar and account details." },
          { title: "Appearance", description: "Theme and interface density." },
          { title: "Life Areas", description: "Manage the areas of your life." },
          { title: "Notifications", description: "Choose what LifeOS should tell you." },
        ].map((s) => (
          <section key={s.title} className="space-y-4">
            <SectionHeader title={s.title} description={s.description} />
            <div className="rounded-lg border bg-card p-6 text-sm text-muted-foreground">
              Coming soon.
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

function WorkspaceSetting({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </div>
      <div className="mt-1 text-sm font-medium text-foreground">{value}</div>
    </div>
  );
}

function formatLastSaved(value?: string) {
  if (!value) return "Not saved yet";

  const lastSaved = new Date(value);
  const now = new Date();
  const diffMs = now.getTime() - lastSaved.getTime();
  const diffMinutes = Math.floor(diffMs / 60_000);

  if (diffMinutes < 1) return "Just now";
  if (diffMinutes === 1) return "1 minute ago";
  if (diffMinutes < 60) return `${diffMinutes} minutes ago`;

  const diffHours = Math.floor(diffMinutes / 60);

  if (diffHours === 1) return "1 hour ago";
  if (diffHours < 24) return `${diffHours} hours ago`;

  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(lastSaved);
}
