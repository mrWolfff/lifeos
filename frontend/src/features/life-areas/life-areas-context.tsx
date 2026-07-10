import type { ReactNode } from "react";

import { useWorkspace } from "@/features/workspace/workspace-context";

export function LifeAreasProvider({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

export function useLifeAreas() {
  const { lifeAreas, createLifeArea, findLifeArea } = useWorkspace();

  return { lifeAreas, createLifeArea, findLifeArea };
}
