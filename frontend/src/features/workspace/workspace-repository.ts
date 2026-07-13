import { DEFAULT_LIFE_AREAS, type LifeArea } from "@/lib/life-areas";
import type { Challenge } from "@/lib/challenges";
import type { JournalEntry } from "@/lib/journal";
import type { Project } from "@/lib/projects";
import type { Task } from "@/lib/tasks";
import { resolveWorkspaceLifeAreas } from "@/features/workspace/workspace-state";

export const WORKSPACE_VERSION = 1;

const WORKSPACE_STORAGE_KEY = "lifeos.workspace";

export type WorkspaceData = {
  customLifeAreas: LifeArea[];
  projects: Project[];
  tasks: Task[];
  challenges: Challenge[];
  journalEntries: JournalEntry[];
};

export type WorkspaceMetadata = {
  version: number;
  storageType: "Local Storage";
  lastSaved?: string;
};

export type WorkspaceSnapshot = {
  version: number;
  lastSaved?: string;
  data: WorkspaceData;
};

export type WorkspaceExport = WorkspaceSnapshot & {
  lifeAreas: LifeArea[];
};

export type WorkspaceRepositoryLoadResult = {
  data: WorkspaceData;
  metadata: WorkspaceMetadata;
};

export type WorkspaceRepositorySaveResult = {
  metadata: WorkspaceMetadata;
};

export type WorkspaceRepository = {
  load: () => WorkspaceRepositoryLoadResult;
  save: (data: WorkspaceData) => WorkspaceRepositorySaveResult;
  reset: () => WorkspaceRepositoryLoadResult;
  exportSnapshot: (data: WorkspaceData, lastSaved?: string) => WorkspaceExport;
  importSnapshot: (value: unknown) => WorkspaceRepositoryLoadResult | undefined;
};

export const DEFAULT_WORKSPACE_DATA: WorkspaceData = {
  customLifeAreas: [],
  projects: [],
  tasks: [],
  challenges: [],
  journalEntries: [],
};

export class LocalWorkspaceRepository implements WorkspaceRepository {
  load(): WorkspaceRepositoryLoadResult {
    if (!canUseLocalStorage()) {
      return createLoadResult(DEFAULT_WORKSPACE_DATA);
    }

    try {
      const storedValue = window.localStorage.getItem(WORKSPACE_STORAGE_KEY);

      if (!storedValue) {
        return createLoadResult(DEFAULT_WORKSPACE_DATA);
      }

      const parsed = JSON.parse(storedValue) as unknown;
      const snapshot = parseWorkspaceSnapshot(parsed);

      if (!snapshot) {
        return createLoadResult(DEFAULT_WORKSPACE_DATA);
      }

      return createLoadResult(snapshot.data, snapshot.lastSaved);
    } catch {
      return createLoadResult(DEFAULT_WORKSPACE_DATA);
    }
  }

  save(data: WorkspaceData): WorkspaceRepositorySaveResult {
    const lastSaved = new Date().toISOString();
    const metadata = createMetadata(lastSaved);

    if (!canUseLocalStorage()) {
      return { metadata };
    }

    try {
      const snapshot: WorkspaceSnapshot = {
        version: WORKSPACE_VERSION,
        lastSaved,
        data: normalizeWorkspaceData(data),
      };

      window.localStorage.setItem(WORKSPACE_STORAGE_KEY, JSON.stringify(snapshot));
    } catch {
      return { metadata };
    }

    return { metadata };
  }

  reset(): WorkspaceRepositoryLoadResult {
    if (canUseLocalStorage()) {
      try {
        window.localStorage.removeItem(WORKSPACE_STORAGE_KEY);
      } catch {
        // Keep reset graceful even when storage is unavailable.
      }
    }

    return createLoadResult(DEFAULT_WORKSPACE_DATA);
  }

  exportSnapshot(data: WorkspaceData, lastSaved?: string): WorkspaceExport {
    return {
      ...createWorkspaceSnapshot(data, lastSaved),
      lifeAreas: resolveWorkspaceLifeAreas(data.customLifeAreas),
    };
  }

  importSnapshot(value: unknown): WorkspaceRepositoryLoadResult | undefined {
    const snapshot = parseWorkspaceSnapshot(value);

    if (!snapshot) return undefined;

    return createLoadResult(snapshot.data, snapshot.lastSaved);
  }
}

export const localWorkspaceRepository = new LocalWorkspaceRepository();

function createLoadResult(data: WorkspaceData, lastSaved?: string): WorkspaceRepositoryLoadResult {
  return {
    data: normalizeWorkspaceData(data),
    metadata: createMetadata(lastSaved),
  };
}

function createMetadata(lastSaved?: string): WorkspaceMetadata {
  return {
    version: WORKSPACE_VERSION,
    storageType: "Local Storage",
    lastSaved,
  };
}

function createWorkspaceSnapshot(data: WorkspaceData, lastSaved?: string): WorkspaceSnapshot {
  return {
    version: WORKSPACE_VERSION,
    lastSaved,
    data: normalizeWorkspaceData(data),
  };
}

function parseWorkspaceSnapshot(value: unknown): WorkspaceSnapshot | undefined {
  if (!isRecord(value)) return undefined;
  if (value.version !== WORKSPACE_VERSION) return undefined;
  if (!isRecord(value.data)) return undefined;
  if (!hasWorkspaceCollections(value.data)) return undefined;

  return {
    version: WORKSPACE_VERSION,
    lastSaved: typeof value.lastSaved === "string" ? value.lastSaved : undefined,
    data: normalizeWorkspaceData({
      customLifeAreas: parseArray(value.data.customLifeAreas),
      projects: parseArray(value.data.projects),
      tasks: parseArray(value.data.tasks),
      challenges: parseArray(value.data.challenges),
      journalEntries: parseArray(value.data.journalEntries),
    }),
  };
}

function hasWorkspaceCollections(value: Record<string, unknown>) {
  return (
    Array.isArray(value.customLifeAreas) &&
    Array.isArray(value.projects) &&
    Array.isArray(value.tasks) &&
    Array.isArray(value.challenges) &&
    Array.isArray(value.journalEntries)
  );
}

function normalizeWorkspaceData(data: WorkspaceData): WorkspaceData {
  return {
    customLifeAreas: data.customLifeAreas.filter(isLifeAreaLike).map(normalizeLifeArea),
    projects: data.projects.filter(isProjectLike),
    tasks: data.tasks.filter(isTaskLike),
    challenges: data.challenges.filter(isChallengeLike),
    journalEntries: data.journalEntries.filter(isJournalEntryLike),
  };
}

function parseArray(value: unknown) {
  return Array.isArray(value) ? value : [];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isLifeAreaLike(value: unknown): value is LifeArea {
  if (!isRecord(value)) return false;

  return (
    typeof value.slug === "string" &&
    typeof value.name === "string" &&
    typeof value.description === "string" &&
    typeof value.icon === "string"
  );
}

function normalizeLifeArea(value: LifeArea): LifeArea {
  return {
    ...value,
    color: typeof value.color === "string" ? value.color : "slate",
    archivedAt: typeof value.archivedAt === "string" ? value.archivedAt : undefined,
    deletedAt: typeof value.deletedAt === "string" ? value.deletedAt : undefined,
  };
}

function isProjectLike(value: unknown): value is Project {
  if (!isRecord(value)) return false;

  return (
    typeof value.id === "string" &&
    typeof value.lifeAreaId === "string" &&
    typeof value.title === "string" &&
    typeof value.status === "string" &&
    typeof value.createdAt === "string" &&
    typeof value.updatedAt === "string"
  );
}

function isTaskLike(value: unknown): value is Task {
  if (!isRecord(value)) return false;

  return (
    typeof value.id === "string" &&
    typeof value.projectId === "string" &&
    typeof value.title === "string" &&
    typeof value.status === "string" &&
    typeof value.priority === "string" &&
    typeof value.createdAt === "string" &&
    typeof value.updatedAt === "string"
  );
}

function isChallengeLike(value: unknown): value is Challenge {
  if (!isRecord(value)) return false;

  return (
    typeof value.id === "string" &&
    typeof value.projectId === "string" &&
    typeof value.title === "string" &&
    typeof value.description === "string" &&
    typeof value.status === "string" &&
    typeof value.createdAt === "string" &&
    typeof value.updatedAt === "string"
  );
}

function isJournalEntryLike(value: unknown): value is JournalEntry {
  if (!isRecord(value)) return false;

  return (
    typeof value.id === "string" &&
    typeof value.projectId === "string" &&
    typeof value.title === "string" &&
    typeof value.type === "string" &&
    typeof value.createdAt === "string" &&
    typeof value.updatedAt === "string"
  );
}

function canUseLocalStorage() {
  return typeof window !== "undefined" && "localStorage" in window;
}
