import { useNavigate } from "@tanstack/react-router";
import { Archive, MoreHorizontal, Pencil, RotateCcw, Trash2 } from "lucide-react";
import { useState } from "react";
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
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LifeAreaFormDialog } from "@/features/life-areas/life-area-form-dialog";
import { useLifeAreas } from "@/features/life-areas/life-areas-context";
import { useProjects } from "@/features/projects/projects-context";
import type { LifeArea } from "@/lib/life-areas";

export function LifeAreaActionsMenu({
  area,
  afterRemove,
}: {
  area: LifeArea;
  afterRemove?: () => void;
}) {
  const { archiveLifeArea, restoreLifeArea, deleteLifeArea } = useLifeAreas();
  const { findProjectsByLifeArea } = useProjects();
  const navigate = useNavigate();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const projectCount = findProjectsByLifeArea(area.slug).length;
  const isArchived = Boolean(area.archivedAt);

  const archive = () => {
    archiveLifeArea(area.slug);
    toast.success("Life Area archived");
    afterRemove?.();
  };

  const restore = () => {
    restoreLifeArea(area.slug);
    toast.success("Life Area restored");
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            aria-label={`${area.name} actions`}
          >
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <LifeAreaFormDialog
            area={area}
            trigger={
              <DropdownMenuItem onSelect={(event) => event.preventDefault()}>
                <Pencil className="h-4 w-4" />
                Edit
              </DropdownMenuItem>
            }
          />
          {isArchived ? (
            <DropdownMenuItem onClick={restore}>
              <RotateCcw className="h-4 w-4" />
              Restore
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem onClick={archive}>
              <Archive className="h-4 w-4" />
              Archive
            </DropdownMenuItem>
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="text-destructive focus:text-destructive"
            onClick={() => setDeleteOpen(true)}
          >
            <Trash2 className="h-4 w-4" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {projectCount > 0 ? "This Life Area cannot be deleted" : "Delete Life Area?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {projectCount > 0
                ? `${area.name} contains ${projectCount} project${
                    projectCount === 1 ? "" : "s"
                  }. Delete is blocked to avoid cascading data loss. Archive it instead if you want to remove it from active navigation.`
                : `This permanently removes ${area.name} from the local workspace. This cannot be undone.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            {projectCount > 0 ? (
              <AlertDialogAction
                onClick={() => {
                  archive();
                  setDeleteOpen(false);
                }}
              >
                Archive Instead
              </AlertDialogAction>
            ) : (
              <AlertDialogAction
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                onClick={() => {
                  const result = deleteLifeArea(area.slug);
                  if (!result.deleted) {
                    toast.error("Life Area still contains Projects");
                    return;
                  }

                  toast.success("Life Area deleted");
                  afterRemove?.();
                  void navigate({ to: "/life-areas" });
                }}
              >
                Delete
              </AlertDialogAction>
            )}
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
