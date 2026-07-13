import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { type LifeArea } from "@/lib/life-areas";
import type { Challenge, ChallengeStatus } from "@/lib/challenges";
import type { JournalEntry, JournalEntryType } from "@/lib/journal";
import type { Project, ProjectStatus } from "@/lib/projects";
import type { Task, TaskPriority, TaskStatus } from "@/lib/tasks";
import {
  DEFAULT_WORKSPACE_DATA,
  localWorkspaceRepository,
  type WorkspaceData,
  type WorkspaceExport,
  type WorkspaceMetadata,
} from "@/features/workspace/workspace-repository";
import {
  archiveWorkspaceLifeArea,
  archiveWorkspaceProject,
  deleteWorkspaceLifeArea,
  deleteWorkspaceProject,
  resolveWorkspaceLifeAreas,
  restoreWorkspaceLifeArea,
  restoreWorkspaceProject,
  updateWorkspaceProject,
  updateWorkspaceTask,
  upsertWorkspaceLifeArea,
  type DeleteLifeAreaResult,
  type UpdateLifeAreaInput,
  type UpdateProjectInput,
  type UpdateWorkspaceTaskInput,
} from "@/features/workspace/workspace-state";

type WorkspaceState = WorkspaceData;

type CreateLifeAreaInput = {
  name: string;
  description?: string;
};

type CreateProjectInput = {
  lifeAreaId: string;
  title: string;
  description?: string;
  status: ProjectStatus;
};

type CreateTaskInput = {
  projectId: string;
  title: string;
  description?: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate?: string;
};

type UpdateTaskInput = UpdateWorkspaceTaskInput;

type CreateChallengeInput = {
  projectId: string;
  title: string;
  description: string;
};

type UpdateChallengeInput = {
  id: string;
  title: string;
  description: string;
};

type CreateJournalEntryInput = {
  projectId: string;
  title: string;
  content?: string;
  type: JournalEntryType;
};

type UpdateJournalEntryInput = {
  id: string;
  title: string;
  content?: string;
  type: JournalEntryType;
};

type WorkspaceContextValue = {
  lifeAreas: LifeArea[];
  projects: Project[];
  tasks: Task[];
  challenges: Challenge[];
  journalEntries: JournalEntry[];
  workspaceMetadata: WorkspaceMetadata;
  workspaceStatus: "Loading" | "Saved";
  workspaceOverview: WorkspaceOverview;
  createLifeArea: (input: CreateLifeAreaInput) => LifeArea;
  updateLifeArea: (input: UpdateLifeAreaInput) => LifeArea | undefined;
  archiveLifeArea: (slug: string) => LifeArea | undefined;
  restoreLifeArea: (slug: string) => LifeArea | undefined;
  deleteLifeArea: (slug: string) => DeleteLifeAreaResult;
  findLifeArea: (slug: string) => LifeArea | undefined;
  createProject: (input: CreateProjectInput) => Project;
  updateProject: (input: UpdateProjectInput) => Project | undefined;
  archiveProject: (id: string) => Project | undefined;
  restoreProject: (id: string) => Project | undefined;
  deleteProject: (id: string) => void;
  findProject: (id: string) => Project | undefined;
  findProjectsByLifeArea: (lifeAreaId: string) => Project[];
  createTask: (input: CreateTaskInput) => Task;
  updateTask: (input: UpdateTaskInput) => Task | undefined;
  updateTaskStatus: (id: string, status: TaskStatus) => Task | undefined;
  deleteTask: (id: string) => void;
  findTasksByProject: (projectId: string) => Task[];
  createChallenge: (input: CreateChallengeInput) => Challenge;
  updateChallenge: (input: UpdateChallengeInput) => Challenge | undefined;
  setChallengeStatus: (id: string, status: ChallengeStatus) => Challenge | undefined;
  deleteChallenge: (id: string) => void;
  findChallengesByProject: (projectId: string) => Challenge[];
  createJournalEntry: (input: CreateJournalEntryInput) => JournalEntry;
  updateJournalEntry: (input: UpdateJournalEntryInput) => JournalEntry | undefined;
  deleteJournalEntry: (id: string) => void;
  findJournalEntriesByProject: (projectId: string) => JournalEntry[];
  exportWorkspace: () => WorkspaceExport;
  importWorkspace: (value: unknown) => boolean;
  resetWorkspace: () => void;
};

type WorkspaceOverview = {
  lifeAreas: number;
  projects: number;
  tasks: number;
  completedTasks: number;
  challenges: number;
  journalEntries: number;
};

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export function WorkspaceProvider({
  children,
  initialData,
}: {
  children: ReactNode;
  initialData?: WorkspaceData;
}) {
  const [state, setState] = useState<WorkspaceState>(initialData ?? DEFAULT_WORKSPACE_DATA);
  const [workspaceMetadata, setWorkspaceMetadata] = useState<WorkspaceMetadata>({
    version: 1,
    storageType: "Local Storage",
  });
  const [hydrated, setHydrated] = useState(Boolean(initialData));

  useEffect(() => {
    if (initialData) return;

    const result = localWorkspaceRepository.load();

    setState(result.data);
    setWorkspaceMetadata(result.metadata);
    setHydrated(true);
  }, [initialData]);

  useEffect(() => {
    if (!hydrated) return;

    const result = localWorkspaceRepository.save(state);
    setWorkspaceMetadata(result.metadata);
  }, [hydrated, state]);

  const lifeAreas = useMemo(
    () => resolveWorkspaceLifeAreas(state.customLifeAreas),
    [state.customLifeAreas],
  );

  const workspaceOverview = useMemo<WorkspaceOverview>(
    () => ({
      lifeAreas: lifeAreas.length,
      projects: state.projects.length,
      tasks: state.tasks.length,
      completedTasks: state.tasks.filter((task) => task.status === "Done").length,
      challenges: state.challenges.length,
      journalEntries: state.journalEntries.length,
    }),
    [
      lifeAreas.length,
      state.challenges.length,
      state.journalEntries.length,
      state.projects.length,
      state.tasks,
    ],
  );

  const value = useMemo<WorkspaceContextValue>(() => {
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
        color: "slate",
      };

      setState((current) => ({
        ...current,
        customLifeAreas: [...current.customLifeAreas, area],
      }));

      return area;
    };

    const findLifeArea = (slug: string) => lifeAreas.find((area) => area.slug === slug);

    const updateLifeArea = (input: UpdateLifeAreaInput) => {
      let updatedLifeArea: LifeArea | undefined;

      setState((current) => {
        const result = upsertWorkspaceLifeArea(
          current,
          input,
          findLifeArea(input.slug)?.archivedAt,
        );

        updatedLifeArea = result.lifeArea;

        return result.data;
      });

      return updatedLifeArea;
    };

    const archiveLifeArea = (slug: string) => {
      let archivedLifeArea: LifeArea | undefined;

      setState((current) => {
        const result = archiveWorkspaceLifeArea(current, slug, new Date().toISOString());

        archivedLifeArea = result.lifeArea;

        return result.data;
      });

      return archivedLifeArea;
    };

    const restoreLifeArea = (slug: string) => {
      let restoredLifeArea: LifeArea | undefined;

      setState((current) => {
        const result = restoreWorkspaceLifeArea(current, slug);

        restoredLifeArea = result.lifeArea;

        return result.data;
      });

      return restoredLifeArea;
    };

    const deleteLifeArea = (slug: string) => {
      let deleteResult: DeleteLifeAreaResult | undefined;

      setState((current) => {
        const result = deleteWorkspaceLifeArea(current, slug, new Date().toISOString());

        deleteResult = result;

        return result.data;
      });

      return deleteResult ?? { deleted: true, data: state };
    };

    const createProject = ({ lifeAreaId, title, description, status }: CreateProjectInput) => {
      const now = new Date().toISOString();
      const project: Project = {
        id: crypto.randomUUID(),
        lifeAreaId,
        title: title.trim(),
        description: description?.trim() || undefined,
        status,
        createdAt: now,
        updatedAt: now,
      };

      setState((current) => ({
        ...current,
        projects: [...current.projects, project],
      }));

      return project;
    };

    const findProject = (id: string) => state.projects.find((project) => project.id === id);

    const updateProject = (input: UpdateProjectInput) => {
      let updatedProject: Project | undefined;

      setState((current) => {
        const result = updateWorkspaceProject(current, input, new Date().toISOString());

        updatedProject = result.project;

        return result.data;
      });

      return updatedProject;
    };

    const archiveProject = (id: string) => {
      let archivedProject: Project | undefined;

      setState((current) => {
        const result = archiveWorkspaceProject(current, id, new Date().toISOString());

        archivedProject = result.project;

        return result.data;
      });

      return archivedProject;
    };

    const restoreProject = (id: string) => {
      let restoredProject: Project | undefined;

      setState((current) => {
        const result = restoreWorkspaceProject(current, id, new Date().toISOString());

        restoredProject = result.project;

        return result.data;
      });

      return restoredProject;
    };

    const deleteProject = (id: string) => {
      setState((current) => deleteWorkspaceProject(current, id).data);
    };

    const findProjectsByLifeArea = (lifeAreaId: string) =>
      state.projects
        .filter((project) => project.lifeAreaId === lifeAreaId)
        .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

    const createTask = ({
      projectId,
      title,
      description,
      priority,
      status,
      dueDate,
    }: CreateTaskInput) => {
      const now = new Date().toISOString();
      const task: Task = {
        id: crypto.randomUUID(),
        projectId,
        title: title.trim(),
        description: description?.trim() || undefined,
        priority,
        status,
        dueDate: dueDate || undefined,
        createdAt: now,
        updatedAt: now,
      };

      setState((current) => ({
        ...current,
        tasks: [...current.tasks, task],
      }));

      return task;
    };

    const updateTask = ({ id, title, description, priority, status, dueDate }: UpdateTaskInput) => {
      let updatedTask: Task | undefined;

      setState((current) => {
        const result = updateWorkspaceTask(
          current,
          { id, title, description, priority, status, dueDate },
          new Date().toISOString(),
        );

        updatedTask = result.task;

        return result.data;
      });

      return updatedTask;
    };

    const updateTaskStatus = (id: string, status: TaskStatus) => {
      let updatedTask: Task | undefined;

      setState((current) => ({
        ...current,
        tasks: current.tasks.map((task) => {
          if (task.id !== id) return task;

          updatedTask = {
            ...task,
            status,
            updatedAt: new Date().toISOString(),
          };

          return updatedTask;
        }),
      }));

      return updatedTask;
    };

    const deleteTask = (id: string) => {
      setState((current) => ({
        ...current,
        tasks: current.tasks.filter((task) => task.id !== id),
      }));
    };

    const findTasksByProject = (projectId: string) =>
      state.tasks
        .filter((task) => task.projectId === projectId)
        .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

    const createChallenge = ({ projectId, title, description }: CreateChallengeInput) => {
      const now = new Date().toISOString();
      const challenge: Challenge = {
        id: crypto.randomUUID(),
        projectId,
        title: title.trim(),
        description: description.trim(),
        status: "Active",
        createdAt: now,
        updatedAt: now,
      };

      setState((current) => ({
        ...current,
        challenges: [...current.challenges, challenge],
      }));

      return challenge;
    };

    const updateChallenge = ({ id, title, description }: UpdateChallengeInput) => {
      let updatedChallenge: Challenge | undefined;

      setState((current) => ({
        ...current,
        challenges: current.challenges.map((challenge) => {
          if (challenge.id !== id) return challenge;

          updatedChallenge = {
            ...challenge,
            title: title.trim(),
            description: description.trim(),
            updatedAt: new Date().toISOString(),
          };

          return updatedChallenge;
        }),
      }));

      return updatedChallenge;
    };

    const setChallengeStatus = (id: string, status: ChallengeStatus) => {
      let updatedChallenge: Challenge | undefined;

      setState((current) => ({
        ...current,
        challenges: current.challenges.map((challenge) => {
          if (challenge.id !== id) return challenge;

          updatedChallenge = {
            ...challenge,
            status,
            updatedAt: new Date().toISOString(),
          };

          return updatedChallenge;
        }),
      }));

      return updatedChallenge;
    };

    const deleteChallenge = (id: string) => {
      setState((current) => ({
        ...current,
        challenges: current.challenges.filter((challenge) => challenge.id !== id),
      }));
    };

    const findChallengesByProject = (projectId: string) =>
      state.challenges
        .filter((challenge) => challenge.projectId === projectId)
        .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

    const createJournalEntry = ({ projectId, title, content, type }: CreateJournalEntryInput) => {
      const now = new Date().toISOString();
      const entry: JournalEntry = {
        id: crypto.randomUUID(),
        projectId,
        title: title.trim(),
        content: content?.trim() || undefined,
        type,
        createdAt: now,
        updatedAt: now,
      };

      setState((current) => ({
        ...current,
        journalEntries: [...current.journalEntries, entry],
      }));

      return entry;
    };

    const updateJournalEntry = ({ id, title, content, type }: UpdateJournalEntryInput) => {
      let updatedEntry: JournalEntry | undefined;

      setState((current) => ({
        ...current,
        journalEntries: current.journalEntries.map((entry) => {
          if (entry.id !== id) return entry;

          updatedEntry = {
            ...entry,
            title: title.trim(),
            content: content?.trim() || undefined,
            type,
            updatedAt: new Date().toISOString(),
          };

          return updatedEntry;
        }),
      }));

      return updatedEntry;
    };

    const deleteJournalEntry = (id: string) => {
      setState((current) => ({
        ...current,
        journalEntries: current.journalEntries.filter((entry) => entry.id !== id),
      }));
    };

    const findJournalEntriesByProject = (projectId: string) =>
      state.journalEntries
        .filter((entry) => entry.projectId === projectId)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    const exportWorkspace = () =>
      localWorkspaceRepository.exportSnapshot(state, workspaceMetadata.lastSaved);

    const importWorkspace = (value: unknown) => {
      const result = localWorkspaceRepository.importSnapshot(value);

      if (!result) return false;

      const saveResult = localWorkspaceRepository.save(result.data);

      setState(result.data);
      setWorkspaceMetadata(saveResult.metadata);

      return true;
    };

    const resetWorkspace = () => {
      const result = localWorkspaceRepository.reset();

      setState(result.data);
      setWorkspaceMetadata(result.metadata);
    };

    return {
      lifeAreas,
      projects: state.projects,
      tasks: state.tasks,
      challenges: state.challenges,
      journalEntries: state.journalEntries,
      workspaceMetadata,
      workspaceStatus: hydrated ? "Saved" : "Loading",
      workspaceOverview,
      createLifeArea,
      updateLifeArea,
      archiveLifeArea,
      restoreLifeArea,
      deleteLifeArea,
      findLifeArea,
      createProject,
      updateProject,
      archiveProject,
      restoreProject,
      deleteProject,
      findProject,
      findProjectsByLifeArea,
      createTask,
      updateTask,
      updateTaskStatus,
      deleteTask,
      findTasksByProject,
      createChallenge,
      updateChallenge,
      setChallengeStatus,
      deleteChallenge,
      findChallengesByProject,
      createJournalEntry,
      updateJournalEntry,
      deleteJournalEntry,
      findJournalEntriesByProject,
      exportWorkspace,
      importWorkspace,
      resetWorkspace,
    };
  }, [hydrated, lifeAreas, state, workspaceOverview, workspaceMetadata]);

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext);

  if (!context) {
    throw new Error("useWorkspace must be used within WorkspaceProvider");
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
