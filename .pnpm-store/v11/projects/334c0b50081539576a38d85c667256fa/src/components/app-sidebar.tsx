import { Link, useRouterState } from "@tanstack/react-router";
import {
  Inbox,
  LayoutDashboard,
  Settings,
  Plus,
  FolderKanban,
  Heart,
  Briefcase,
  BookOpen,
  Wallet,
  Users,
  Palette,
  Compass,
  type LucideIcon,
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { NewLifeAreaDialog } from "@/features/life-areas/new-life-area-dialog";
import { useLifeAreas } from "@/features/life-areas/life-areas-context";

const ICONS: Record<string, LucideIcon> = {
  Compass,
  Heart,
  Briefcase,
  BookOpen,
  Wallet,
  Users,
  Palette,
};

const primaryItems = [
  { title: "Dashboard", to: "/", icon: LayoutDashboard, exact: true },
  { title: "Life Areas", to: "/life-areas", icon: Compass, exact: true },
  { title: "Projects", to: "/projects", icon: FolderKanban, exact: true },
  { title: "Inbox", to: "/inbox", icon: Inbox },
];

export function AppSidebar() {
  const { lifeAreas } = useLifeAreas();
  const currentPath = useRouterState({
    select: (s) => s.location.pathname,
  });

  const isActive = (to: string, exact = false) =>
    exact ? currentPath === to : currentPath === to || currentPath.startsWith(to + "/");

  return (
    <Sidebar collapsible="icon" className="border-r">
      <SidebarHeader className="h-14 px-3 justify-center">
        <Link
          to="/"
          className="flex items-center gap-2 px-2 group-data-[collapsible=icon]:justify-center"
        >
          <div className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-primary text-primary-foreground">
            <Compass className="h-4 w-4" />
          </div>
          <span className="text-sm font-semibold tracking-tight group-data-[collapsible=icon]:hidden">
            LifeOS
          </span>
        </Link>
      </SidebarHeader>

      <SidebarContent className="gap-0">
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {primaryItems.map((item) => (
                <SidebarMenuItem key={item.to}>
                  <SidebarMenuButton
                    asChild
                    isActive={isActive(item.to, item.exact)}
                    tooltip={item.title}
                  >
                    <Link to={item.to}>
                      <item.icon />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Life Areas</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {lifeAreas.map((area) => {
                const Icon = ICONS[area.icon] ?? Compass;
                const to = `/life-areas/${area.slug}`;
                return (
                  <SidebarMenuItem key={area.slug}>
                    <SidebarMenuButton
                      asChild
                      isActive={currentPath === to}
                      tooltip={area.name}
                    >
                      <Link
                        to="/life-areas/$slug"
                        params={{ slug: area.slug }}
                      >
                        <Icon />
                        <span className="truncate">{area.name}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
              <SidebarMenuItem>
                <NewLifeAreaDialog
                  trigger={
                    <SidebarMenuButton
                      title="New Life Area"
                      className="text-muted-foreground hover:text-foreground"
                    >
                      <Plus />
                      <span>New Life Area</span>
                    </SidebarMenuButton>
                  }
                />
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              isActive={isActive("/settings")}
              tooltip="Settings"
            >
              <Link to="/settings">
                <Settings />
                <span>Settings</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
