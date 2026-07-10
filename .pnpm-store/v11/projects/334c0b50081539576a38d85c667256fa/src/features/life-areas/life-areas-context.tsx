import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { DEFAULT_LIFE_AREAS, type LifeArea } from "@/lib/life-areas";

type CreateLifeAreaInput = {
  name: string;
  description?: string;
};

type LifeAreasContextValue = {
  lifeAreas: LifeArea[];
  createLifeArea: (input: CreateLifeAreaInput) => LifeArea;
  findLifeArea: (slug: string) => LifeArea | undefined;
};

const LifeAreasContext = createContext<LifeAreasContextValue | null>(null);

export function LifeAreasProvider({ children }: { children: ReactNode }) {
  const [customLifeAreas, setCustomLifeAreas] = useState<LifeArea[]>([]);

  const lifeAreas = useMemo(
    () => [...DEFAULT_LIFE_AREAS, ...customLifeAreas],
    [customLifeAreas],
  );

  const value = useMemo<LifeAreasContextValue>(() => {
    const createLifeArea = ({ name, description }: CreateLifeAreaInput) => {
      const trimmedName = name.trim();
      const baseSlug = slugify(trimmedName);
      const usedSlugs = new Set(lifeAreas.map((area) => area.slug));
      const slug = uniqueSlug(baseSlug, usedSlugs);
      const area: LifeArea = {
        slug,
        name: trimmedName,
        description: description?.trim() || "A personal area added to your LifeOS workspace.",
        icon: "Compass",
      };

      setCustomLifeAreas((current) => [...current, area]);
      return area;
    };

    const findLifeArea = (slug: string) =>
      lifeAreas.find((area) => area.slug === slug);

    return { lifeAreas, createLifeArea, findLifeArea };
  }, [lifeAreas]);

  return (
    <LifeAreasContext.Provider value={value}>
      {children}
    </LifeAreasContext.Provider>
  );
}

export function useLifeAreas() {
  const context = useContext(LifeAreasContext);

  if (!context) {
    throw new Error("useLifeAreas must be used within LifeAreasProvider");
  }

  return context;
}

function slugify(value: string) {
  const slug = value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return slug || "life-area";
}

function uniqueSlug(baseSlug: string, usedSlugs: Set<string>) {
  if (!usedSlugs.has(baseSlug)) return baseSlug;

  let index = 2;
  let candidate = `${baseSlug}-${index}`;

  while (usedSlugs.has(candidate)) {
    index += 1;
    candidate = `${baseSlug}-${index}`;
  }

  return candidate;
}
