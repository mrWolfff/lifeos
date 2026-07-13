import type { ReactNode } from "react";

import { useWorkspace } from "@/features/workspace/workspace-context";

export function LifeAreasProvider({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

export function useLifeAreas() {
  const {
    lifeAreas,
    createLifeArea,
    updateLifeArea,
    archiveLifeArea,
    restoreLifeArea,
    deleteLifeArea,
    findLifeArea,
  } = useWorkspace();

  return {
    lifeAreas,
    createLifeArea,
    updateLifeArea,
    archiveLifeArea,
    restoreLifeArea,
    deleteLifeArea,
    findLifeArea,
  };
}
