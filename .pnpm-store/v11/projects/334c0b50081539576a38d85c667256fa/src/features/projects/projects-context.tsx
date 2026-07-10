import type { ReactNode } from "react";

import { useWorkspace } from "@/features/workspace/workspace-context";

export function ProjectsProvider({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

export function useProjects() {
  const { projects, createProject, findProject, findProjectsByLifeArea } = useWorkspace();

  return { projects, createProject, findProject, findProjectsByLifeArea };
}
