import { DEFAULT_LIFE_AREAS, type LifeArea } from "@/lib/life-areas";
import type { Project, ProjectStatus } from "@/lib/projects";
import type { Task, TaskPriority, TaskStatus } from "@/lib/tasks";
import type { WorkspaceData } from "@/features/workspace/workspace-repository";

export type UpdateWorkspaceTaskInput = {
  id: string;
  title: string;
  description?: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate?: string;
};

export type UpdateLifeAreaInput = {
  slug: string;
  name: string;
  description: string;
  icon: string;
  color: string;
};

export type DeleteLifeAreaResult =
  | { deleted: true; data: WorkspaceData }
  | { deleted: false; reason: "has-projects"; projectCount: number; data: WorkspaceData };

export type UpdateProjectInput = {
  id: string;
  title: string;
  description?: string;
  status: ProjectStatus;
  lifeAreaId: string;
};

const defaultLifeAreaSlugs = new Set(DEFAULT_LIFE_AREAS.map((area) => area.slug));

export function resolveWorkspaceLifeAreas(customLifeAreas: LifeArea[]) {
  const overridesBySlug = new Map(customLifeAreas.map((area) => [area.slug, area]));
  const defaultAreas = DEFAULT_LIFE_AREAS.map((area) => ({
    ...area,
    ...overridesBySlug.get(area.slug),
  })).filter((area) => !area.deletedAt);
  const customAreas = customLifeAreas.filter(
    (area) => !defaultLifeAreaSlugs.has(area.slug) && !area.deletedAt,
  );

  return [...defaultAreas, ...customAreas];
}

export function upsertWorkspaceLifeArea(
  data: WorkspaceData,
  input: UpdateLifeAreaInput,
  archivedAt?: string,
): { data: WorkspaceData; lifeArea?: LifeArea } {
  const current = resolveWorkspaceLifeAreas(data.customLifeAreas).find(
    (area) => area.slug === input.slug,
  );

  if (!current) return { data };

  const lifeArea: LifeArea = {
    ...current,
    name: input.name.trim(),
    description: input.description.trim(),
    icon: input.icon,
    color: input.color,
    archivedAt,
  };

  return {
    data: {
      ...data,
      customLifeAreas: replaceLifeAreaOverride(data.customLifeAreas, lifeArea),
    },
    lifeArea,
  };
}

export function archiveWorkspaceLifeArea(data: WorkspaceData, slug: string, archivedAt: string) {
  const current = resolveWorkspaceLifeAreas(data.customLifeAreas).find(
    (area) => area.slug === slug,
  );

  if (!current) return { data, lifeArea: undefined };

  const lifeArea: LifeArea = { ...current, archivedAt };

  return {
    data: {
      ...data,
      customLifeAreas: replaceLifeAreaOverride(data.customLifeAreas, lifeArea),
    },
    lifeArea,
  };
}

export function restoreWorkspaceLifeArea(data: WorkspaceData, slug: string) {
  const current = resolveWorkspaceLifeAreas(data.customLifeAreas).find(
    (area) => area.slug === slug,
  );

  if (!current) return { data, lifeArea: undefined };

  const { archivedAt: _archivedAt, ...lifeArea } = current;

  return {
    data: {
      ...data,
      customLifeAreas: replaceLifeAreaOverride(data.customLifeAreas, lifeArea),
    },
    lifeArea,
  };
}

export function deleteWorkspaceLifeArea(
  data: WorkspaceData,
  slug: string,
  deletedAt: string,
): DeleteLifeAreaResult {
  const projectCount = data.projects.filter((project) => project.lifeAreaId === slug).length;

  if (projectCount > 0) {
    return { deleted: false, reason: "has-projects", projectCount, data };
  }

  const current = resolveWorkspaceLifeAreas(data.customLifeAreas).find(
    (area) => area.slug === slug,
  );

  if (!current) return { deleted: true, data };

  if (defaultLifeAreaSlugs.has(slug)) {
    return {
      deleted: true,
      data: {
        ...data,
        customLifeAreas: replaceLifeAreaOverride(data.customLifeAreas, {
          ...current,
          deletedAt,
        }),
      },
    };
  }

  return {
    deleted: true,
    data: {
      ...data,
      customLifeAreas: data.customLifeAreas.filter((area) => area.slug !== slug),
    },
  };
}

export function updateWorkspaceProject(
  data: WorkspaceData,
  input: UpdateProjectInput,
  updatedAt: string,
) {
  let updatedProject: Project | undefined;

  const nextData: WorkspaceData = {
    ...data,
    projects: data.projects.map((project) => {
      if (project.id !== input.id) return project;

      updatedProject = {
        ...project,
        title: input.title.trim(),
        description: input.description?.trim() || undefined,
        status: input.status,
        lifeAreaId: input.lifeAreaId,
        updatedAt,
      };

      return updatedProject;
    }),
  };

  return { data: nextData, project: updatedProject };
}

export function archiveWorkspaceProject(data: WorkspaceData, id: string, updatedAt: string) {
  return setWorkspaceProjectStatus(data, id, "Archived", updatedAt);
}

export function restoreWorkspaceProject(data: WorkspaceData, id: string, updatedAt: string) {
  return setWorkspaceProjectStatus(data, id, "Active", updatedAt);
}

export function deleteWorkspaceProject(data: WorkspaceData, id: string) {
  return {
    data: {
      ...data,
      projects: data.projects.filter((project) => project.id !== id),
      tasks: data.tasks.filter((task) => task.projectId !== id),
      challenges: data.challenges.filter((challenge) => challenge.projectId !== id),
      journalEntries: data.journalEntries.filter((entry) => entry.projectId !== id),
    },
  };
}

export function findWorkspaceTask(tasks: Task[], taskId: string) {
  return tasks.find((task) => task.id === taskId);
}

export function updateWorkspaceTask(
  data: WorkspaceData,
  input: UpdateWorkspaceTaskInput,
  updatedAt: string,
) {
  let updatedTask: Task | undefined;

  const nextData: WorkspaceData = {
    ...data,
    tasks: data.tasks.map((task) => {
      if (task.id !== input.id) return task;

      updatedTask = {
        ...task,
        title: input.title.trim(),
        description: input.description?.trim() || undefined,
        priority: input.priority,
        status: input.status,
        dueDate: input.dueDate || undefined,
        updatedAt,
      };

      return updatedTask;
    }),
  };

  return { data: nextData, task: updatedTask };
}

function setWorkspaceProjectStatus(
  data: WorkspaceData,
  id: string,
  status: ProjectStatus,
  updatedAt: string,
) {
  let updatedProject: Project | undefined;

  const nextData: WorkspaceData = {
    ...data,
    projects: data.projects.map((project) => {
      if (project.id !== id) return project;

      updatedProject = {
        ...project,
        status,
        updatedAt,
      };

      return updatedProject;
    }),
  };

  return { data: nextData, project: updatedProject };
}

function replaceLifeAreaOverride(overrides: LifeArea[], lifeArea: LifeArea) {
  const remaining = overrides.filter((area) => area.slug !== lifeArea.slug);

  return [...remaining, lifeArea];
}
