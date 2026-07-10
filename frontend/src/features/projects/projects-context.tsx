import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import type { Project, ProjectStatus } from "@/lib/projects";

type CreateProjectInput = {
  lifeAreaSlug: string;
  title: string;
  description?: string;
  status: ProjectStatus;
};

type ProjectsContextValue = {
  projects: Project[];
  createProject: (input: CreateProjectInput) => Project;
  findProject: (id: string) => Project | undefined;
  findProjectsByLifeArea: (lifeAreaSlug: string) => Project[];
};

const ProjectsContext = createContext<ProjectsContextValue | null>(null);

export function ProjectsProvider({ children }: { children: ReactNode }) {
  const [projects, setProjects] = useState<Project[]>([]);

  const value = useMemo<ProjectsContextValue>(() => {
    const createProject = ({
      lifeAreaSlug,
      title,
      description,
      status,
    }: CreateProjectInput) => {
      const now = new Date().toISOString();
      const project: Project = {
        id: crypto.randomUUID(),
        lifeAreaSlug,
        title: title.trim(),
        description: description?.trim() || undefined,
        status,
        createdAt: now,
        updatedAt: now,
      };

      setProjects((current) => [...current, project]);
      return project;
    };

    const findProject = (id: string) =>
      projects.find((project) => project.id === id);

    const findProjectsByLifeArea = (lifeAreaSlug: string) =>
      projects
        .filter((project) => project.lifeAreaSlug === lifeAreaSlug)
        .sort(
          (a, b) =>
            new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
        );

    return { projects, createProject, findProject, findProjectsByLifeArea };
  }, [projects]);

  return (
    <ProjectsContext.Provider value={value}>
      {children}
    </ProjectsContext.Provider>
  );
}

export function useProjects() {
  const context = useContext(ProjectsContext);

  if (!context) {
    throw new Error("useProjects must be used within ProjectsProvider");
  }

  return context;
}
