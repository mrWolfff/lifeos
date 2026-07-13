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
import { useLifeAreas } from "@/features/life-areas/life-areas-context";
import { useProjects } from "@/features/projects/projects-context";
import { PROJECT_STATUSES, type Project, type ProjectStatus } from "@/lib/projects";

export function ProjectFormDialog({ project, trigger }: { project: Project; trigger: ReactNode }) {
  const { lifeAreas } = useLifeAreas();
  const { updateProject } = useProjects();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState(project.title);
  const [description, setDescription] = useState(project.description ?? "");
  const [status, setStatus] = useState<ProjectStatus>(project.status);
  const [lifeAreaId, setLifeAreaId] = useState(project.lifeAreaId);

  useEffect(() => {
    if (!open) return;

    setTitle(project.title);
    setDescription(project.description ?? "");
    setStatus(project.status);
    setLifeAreaId(project.lifeAreaId);
  }, [open, project]);

  const selectableLifeAreas = lifeAreas.filter(
    (area) => !area.archivedAt || area.slug === project.lifeAreaId,
  );
  const canSubmit = title.trim().length > 0 && lifeAreaId.length > 0;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (!canSubmit) return;

            updateProject({
              id: project.id,
              title,
              description,
              status,
              lifeAreaId,
            });
            toast.success("Project updated");
            setOpen(false);
          }}
          className="space-y-5"
        >
          <DialogHeader>
            <DialogTitle>Edit Project</DialogTitle>
            <DialogDescription>
              Update this Project while preserving its tasks, challenges, and journal entries.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor={`project-title-${project.id}`}>Title</Label>
              <Input
                id={`project-title-${project.id}`}
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                autoFocus
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor={`project-description-${project.id}`}>Description</Label>
              <Textarea
                id={`project-description-${project.id}`}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={status} onValueChange={(value) => setStatus(value as ProjectStatus)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    {PROJECT_STATUSES.map((value) => (
                      <SelectItem key={value} value={value}>
                        {value}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Life Area</Label>
                <Select value={lifeAreaId} onValueChange={setLifeAreaId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Life Area" />
                  </SelectTrigger>
                  <SelectContent>
                    {selectableLifeAreas.map((area) => (
                      <SelectItem key={area.slug} value={area.slug}>
                        {area.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={!canSubmit}>
              Save Changes
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
