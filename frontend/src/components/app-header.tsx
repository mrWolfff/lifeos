import { useEffect, useState } from "react";
import { Check, Monitor, Moon, Search, Sun } from "lucide-react";
import { useNavigate, useRouterState } from "@tanstack/react-router";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { useTheme, type Theme } from "@/components/theme-provider";
import { useLifeAreas } from "@/features/life-areas/life-areas-context";
import { useProjects } from "@/features/projects/projects-context";
import { useWorkspace } from "@/features/workspace/workspace-context";

function usePageTitle() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { findLifeArea } = useLifeAreas();
  const { findProject } = useProjects();

  if (pathname === "/") return "Dashboard";
  if (pathname === "/life-areas") return "Life Areas";
  if (pathname === "/settings") return "Settings";
  if (pathname.startsWith("/life-areas/")) {
    const slug = pathname.split("/")[2];
    return findLifeArea(slug)?.name ?? "Life Area";
  }
  if (pathname === "/projects") return "Projects";
  if (pathname.startsWith("/projects/")) {
    const projectId = pathname.split("/")[2];
    return findProject(projectId)?.title ?? "Project";
  }
  return "";
}

const THEME_OPTIONS: { value: Theme; label: string; icon: typeof Sun }[] = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
];

const SEARCH_GROUPS = ["Life Areas", "Projects", "Tasks", "Challenges", "Journal Entries"];

export function AppHeader() {
  const title = usePageTitle();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const { lifeAreas, projects, tasks, challenges, journalEntries } = useWorkspace();
  const { theme, resolvedTheme, setTheme } = useTheme();
  const ActiveIcon = resolvedTheme === "dark" ? Moon : Sun;
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const activeLifeAreas = lifeAreas.filter((area) => !area.archivedAt);
  const activeLifeAreaIds = new Set(activeLifeAreas.map((area) => area.slug));
  const activeProjects = projects.filter(
    (project) => project.status !== "Archived" && activeLifeAreaIds.has(project.lifeAreaId),
  );
  const activeProjectIds = new Set(activeProjects.map((project) => project.id));
  const searchableItems = [
    ...activeLifeAreas.map((area) => ({
      id: `life-area-${area.slug}`,
      group: "Life Areas",
      title: area.name,
      description: area.description,
      onSelect: () =>
        navigate({ to: "/life-areas/$lifeAreaId", params: { lifeAreaId: area.slug } }),
    })),
    ...activeProjects.map((project) => ({
      id: `project-${project.id}`,
      group: "Projects",
      title: project.title,
      description: project.description ?? "Project",
      onSelect: () => navigate({ to: "/projects/$projectId", params: { projectId: project.id } }),
    })),
    ...tasks
      .filter((task) => activeProjectIds.has(task.projectId))
      .map((task) => ({
        id: `task-${task.id}`,
        group: "Tasks",
        title: task.title,
        description: task.description ?? task.status,
        onSelect: () =>
          navigate({ to: "/projects/$projectId", params: { projectId: task.projectId } }),
      })),
    ...challenges
      .filter((challenge) => activeProjectIds.has(challenge.projectId))
      .map((challenge) => ({
        id: `challenge-${challenge.id}`,
        group: "Challenges",
        title: challenge.title,
        description: challenge.description,
        onSelect: () =>
          navigate({
            to: "/projects/$projectId",
            params: { projectId: challenge.projectId },
          }),
      })),
    ...journalEntries
      .filter((entry) => activeProjectIds.has(entry.projectId))
      .map((entry) => ({
        id: `journal-${entry.id}`,
        group: "Journal Entries",
        title: entry.title,
        description: entry.content ?? entry.type,
        onSelect: () =>
          navigate({ to: "/projects/$projectId", params: { projectId: entry.projectId } }),
      })),
  ];
  const filteredItems = normalizedQuery
    ? searchableItems.filter((item) =>
        [item.title, item.description].some((value) =>
          value.toLowerCase().includes(normalizedQuery),
        ),
      )
    : [];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const closeSearch = () => {
    setOpen(false);
    setSearchQuery("");
  };

  return (
    <>
      <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-3 border-b bg-background/80 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <SidebarTrigger className="-ml-1 text-muted-foreground" />
        <Separator orientation="vertical" className="h-5" />
        <h1 className="truncate text-sm font-medium text-foreground">{title}</h1>

        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="group inline-flex h-9 w-64 items-center gap-2 rounded-md border bg-background px-3 text-sm text-muted-foreground transition-colors hover:border-foreground/20 hover:text-foreground max-md:w-9 max-md:justify-center max-md:px-0"
            aria-label="Search"
          >
            <Search className="h-4 w-4 shrink-0" />
            <span className="max-md:hidden">Search…</span>
            <kbd className="ml-auto hidden items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground md:inline-flex">
              Ctrl K
            </kbd>
          </button>

          <DropdownMenu>
            <DropdownMenuTrigger
              className="rounded-full outline-none ring-offset-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              aria-label="User menu"
            >
              <Avatar className="h-8 w-8 border">
                <AvatarFallback className="bg-muted text-xs font-medium">LO</AvatarFallback>
              </Avatar>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col">
                  <span className="text-sm font-medium">LifeOS User</span>
                  <span className="text-xs text-muted-foreground">Local workspace</span>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuSub>
                <DropdownMenuSubTrigger>
                  <ActiveIcon className="mr-2 h-4 w-4" />
                  Theme
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent className="w-40">
                  {THEME_OPTIONS.map((opt) => {
                    const Icon = opt.icon;
                    const selected = theme === opt.value;
                    return (
                      <DropdownMenuItem key={opt.value} onSelect={() => setTheme(opt.value)}>
                        <Icon className="mr-2 h-4 w-4" />
                        <span>{opt.label}</span>
                        {selected ? (
                          <Check className="ml-auto h-4 w-4 text-muted-foreground" />
                        ) : null}
                      </DropdownMenuItem>
                    );
                  })}
                </DropdownMenuSubContent>
              </DropdownMenuSub>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput
          placeholder="Search LifeOS…"
          value={searchQuery}
          onValueChange={setSearchQuery}
        />
        <CommandList>
          <CommandEmpty>No results.</CommandEmpty>
          {!normalizedQuery ? (
            <CommandGroup heading="Navigation">
              <CommandItem
                onSelect={() => {
                  navigate({ to: "/" });
                  closeSearch();
                }}
              >
                Dashboard
              </CommandItem>
              <CommandItem
                onSelect={() => {
                  navigate({ to: "/life-areas" });
                  closeSearch();
                }}
              >
                Life Areas
              </CommandItem>
              <CommandItem
                onSelect={() => {
                  navigate({ to: "/projects" });
                  closeSearch();
                }}
              >
                Projects
              </CommandItem>
              <CommandItem
                onSelect={() => {
                  navigate({ to: "/settings" });
                  closeSearch();
                }}
              >
                Settings
              </CommandItem>
            </CommandGroup>
          ) : null}
          {SEARCH_GROUPS.map((group) => {
            const items = filteredItems.filter((item) => item.group === group);

            if (items.length === 0) return null;

            return (
              <CommandGroup key={group} heading={group}>
                {items.map((item) => (
                  <CommandItem
                    key={item.id}
                    value={`${item.group} ${item.title} ${item.description}`}
                    onSelect={() => {
                      item.onSelect();
                      closeSearch();
                    }}
                  >
                    <div className="min-w-0">
                      <div className="truncate text-sm">{item.title}</div>
                      <div className="truncate text-xs text-muted-foreground">
                        {item.description}
                      </div>
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            );
          })}
          <CommandGroup heading="Theme">
            {THEME_OPTIONS.map((opt) => (
              <CommandItem
                key={opt.value}
                onSelect={() => {
                  setTheme(opt.value);
                  closeSearch();
                }}
              >
                <opt.icon className="mr-2 h-4 w-4" />
                Switch to {opt.label}
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </>
  );
}
