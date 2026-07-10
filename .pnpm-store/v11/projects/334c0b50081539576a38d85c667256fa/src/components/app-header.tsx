import { useEffect, useState } from "react";
import { Search, Monitor, Moon, Sun, LogOut, User, Check } from "lucide-react";
import { useRouterState } from "@tanstack/react-router";

import { SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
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
import { useLifeAreas } from "@/features/life-areas/life-areas-context";
import { useProjects } from "@/features/projects/projects-context";
import { useTheme, type Theme } from "@/components/theme-provider";

function usePageTitle() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { findLifeArea } = useLifeAreas();
  const { findProject } = useProjects();

  if (pathname === "/") return "Dashboard";
  if (pathname === "/life-areas") return "Life Areas";
  if (pathname === "/inbox") return "Inbox";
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

export function AppHeader() {
  const title = usePageTitle();
  const [open, setOpen] = useState(false);
  const { lifeAreas } = useLifeAreas();
  const { theme, resolvedTheme, setTheme } = useTheme();
  const ActiveIcon = resolvedTheme === "dark" ? Moon : Sun;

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
              <span className="text-xs">⌘</span>K
            </kbd>
          </button>

          <DropdownMenu>
            <DropdownMenuTrigger
              className="rounded-full outline-none ring-offset-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              aria-label="User menu"
            >
              <Avatar className="h-8 w-8 border">
                <AvatarFallback className="bg-muted text-xs font-medium">
                  LO
                </AvatarFallback>
              </Avatar>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col">
                  <span className="text-sm font-medium">LifeOS User</span>
                  <span className="text-xs text-muted-foreground">
                    Local workspace
                  </span>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <User className="mr-2 h-4 w-4" />
                Profile
              </DropdownMenuItem>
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
                      <DropdownMenuItem
                        key={opt.value}
                        onSelect={() => setTheme(opt.value)}
                      >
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
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <LogOut className="mr-2 h-4 w-4" />
                Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput placeholder="Search LifeOS…" />
        <CommandList>
          <CommandEmpty>No results.</CommandEmpty>
          <CommandGroup heading="Navigation">
            <CommandItem>Dashboard</CommandItem>
            <CommandItem>Projects</CommandItem>
            <CommandItem>Inbox</CommandItem>
            <CommandItem>Settings</CommandItem>
          </CommandGroup>
          <CommandGroup heading="Life Areas">
            {lifeAreas.map((a) => (
              <CommandItem key={a.slug}>{a.name}</CommandItem>
            ))}
          </CommandGroup>
          <CommandGroup heading="Theme">
            {THEME_OPTIONS.map((opt) => (
              <CommandItem
                key={opt.value}
                onSelect={() => {
                  setTheme(opt.value);
                  setOpen(false);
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
