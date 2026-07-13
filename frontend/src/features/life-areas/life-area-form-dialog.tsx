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
import { LIFE_AREA_COLORS, LIFE_AREA_ICONS, type LifeArea } from "@/lib/life-areas";

export function LifeAreaFormDialog({ area, trigger }: { area: LifeArea; trigger: ReactNode }) {
  const { updateLifeArea } = useLifeAreas();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(area.name);
  const [description, setDescription] = useState(area.description);
  const [icon, setIcon] = useState(area.icon);
  const [color, setColor] = useState(area.color);

  useEffect(() => {
    if (!open) return;

    setName(area.name);
    setDescription(area.description);
    setIcon(area.icon);
    setColor(area.color);
  }, [area, open]);

  const canSubmit = name.trim().length > 0 && description.trim().length > 0;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (!canSubmit) return;

            updateLifeArea({
              slug: area.slug,
              name,
              description,
              icon,
              color,
            });
            toast.success("Life Area updated");
            setOpen(false);
          }}
          className="space-y-5"
        >
          <DialogHeader>
            <DialogTitle>Edit Life Area</DialogTitle>
            <DialogDescription>
              Update this Life Area without changing its route or relationships.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor={`life-area-name-${area.slug}`}>Name</Label>
              <Input
                id={`life-area-name-${area.slug}`}
                value={name}
                onChange={(event) => setName(event.target.value)}
                autoFocus
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor={`life-area-description-${area.slug}`}>Description</Label>
              <Textarea
                id={`life-area-description-${area.slug}`}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Icon</Label>
                <Select value={icon} onValueChange={setIcon}>
                  <SelectTrigger>
                    <SelectValue placeholder="Icon" />
                  </SelectTrigger>
                  <SelectContent>
                    {LIFE_AREA_ICONS.map((value) => (
                      <SelectItem key={value} value={value}>
                        {value}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Color</Label>
                <Select value={color} onValueChange={setColor}>
                  <SelectTrigger>
                    <SelectValue placeholder="Color" />
                  </SelectTrigger>
                  <SelectContent>
                    {LIFE_AREA_COLORS.map((value) => (
                      <SelectItem key={value} value={value}>
                        {value}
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
