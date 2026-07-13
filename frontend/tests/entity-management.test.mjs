import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const createdAt = "2026-07-13T12:00:00.000Z";
const updatedAt = "2026-07-13T13:00:00.000Z";
const later = "2026-07-13T14:00:00.000Z";

const workspace = {
  customLifeAreas: [
    {
      slug: "home",
      name: "Home",
      description: "Home operations.",
      icon: "Compass",
      color: "slate",
    },
    {
      slug: "empty",
      name: "Empty",
      description: "No projects here.",
      icon: "Compass",
      color: "slate",
    },
  ],
  projects: [
    {
      id: "project-home",
      lifeAreaId: "home",
      title: "Home Project",
      description: "Organize the house.",
      status: "Active",
      createdAt,
      updatedAt,
    },
    {
      id: "project-health",
      lifeAreaId: "health",
      title: "Health Project",
      description: "Train sustainably.",
      status: "Active",
      createdAt,
      updatedAt,
    },
  ],
  tasks: [
    {
      id: "task-home",
      projectId: "project-home",
      title: "Clean backlog",
      status: "Backlog",
      priority: "Medium",
      createdAt,
      updatedAt,
    },
  ],
  challenges: [
    {
      id: "challenge-home",
      projectId: "project-home",
      title: "Unclear priority",
      description: "Too many possible next actions.",
      status: "Active",
      createdAt,
      updatedAt,
    },
  ],
  journalEntries: [
    {
      id: "journal-home",
      projectId: "project-home",
      title: "Started",
      content: "Project opened.",
      type: "Note",
      createdAt,
      updatedAt,
    },
  ],
};

let vite;
let state;
let repository;

before(async () => {
  vite = await createServer({
    root,
    appType: "custom",
    logLevel: "error",
    server: { middlewareMode: true },
  });

  state = await vite.ssrLoadModule("/src/features/workspace/workspace-state.ts");
  repository = await vite.ssrLoadModule("/src/features/workspace/workspace-repository.ts");
});

after(async () => {
  await vite?.close();
});

test("editing a Life Area preserves its identifier", () => {
  const result = state.upsertWorkspaceLifeArea(workspace, {
    slug: "home",
    name: "Household",
    description: "Home and household commitments.",
    icon: "Heart",
    color: "blue",
  });
  const area = state
    .resolveWorkspaceLifeAreas(result.data.customLifeAreas)
    .find((item) => item.slug === "home");

  assert.equal(area.slug, "home");
  assert.equal(area.name, "Household");
  assert.equal(area.description, "Home and household commitments.");
  assert.equal(area.icon, "Heart");
  assert.equal(area.color, "blue");
});

test("archiving and restoring a Life Area preserves Projects and relationships", () => {
  const archived = state.archiveWorkspaceLifeArea(workspace, "home", later);
  const archivedArea = state
    .resolveWorkspaceLifeAreas(archived.data.customLifeAreas)
    .find((area) => area.slug === "home");
  const restored = state.restoreWorkspaceLifeArea(archived.data, "home");
  const restoredArea = state
    .resolveWorkspaceLifeAreas(restored.data.customLifeAreas)
    .find((area) => area.slug === "home");

  assert.equal(archivedArea.archivedAt, later);
  assert.equal(restoredArea.archivedAt, undefined);
  assert.equal(
    restored.data.projects.find((project) => project.id === "project-home").lifeAreaId,
    "home",
  );
});

test("deleting a non-empty Life Area is blocked", () => {
  const result = state.deleteWorkspaceLifeArea(workspace, "home", later);

  assert.equal(result.deleted, false);
  assert.equal(result.reason, "has-projects");
  assert.equal(result.projectCount, 1);
  assert.equal(result.data.projects.length, workspace.projects.length);
});

test("deleting an empty Life Area removes it from the resolved workspace", () => {
  const result = state.deleteWorkspaceLifeArea(workspace, "empty", later);
  const areas = state.resolveWorkspaceLifeAreas(result.data.customLifeAreas);

  assert.equal(result.deleted, true);
  assert.equal(
    areas.some((area) => area.slug === "empty"),
    false,
  );
});

test("editing a Project can move it to another Life Area without changing its ID", () => {
  const result = state.updateWorkspaceProject(
    workspace,
    {
      id: "project-home",
      title: "Moved Project",
      description: "Moved without losing history.",
      status: "On Hold",
      lifeAreaId: "health",
    },
    later,
  );

  assert.equal(result.project.id, "project-home");
  assert.equal(result.project.lifeAreaId, "health");
  assert.equal(result.project.status, "On Hold");
  assert.equal(result.data.tasks[0].projectId, "project-home");
  assert.equal(result.data.challenges[0].projectId, "project-home");
  assert.equal(result.data.journalEntries[0].projectId, "project-home");
});

test("archiving and restoring a Project uses the existing status model", () => {
  const archived = state.archiveWorkspaceProject(workspace, "project-home", later);
  const restored = state.restoreWorkspaceProject(archived.data, "project-home", later);

  assert.equal(archived.project.status, "Archived");
  assert.equal(restored.project.status, "Active");
  assert.equal(restored.project.id, "project-home");
});

test("deleting a Project removes related records without leaving orphans", () => {
  const result = state.deleteWorkspaceProject(workspace, "project-home");

  assert.equal(
    result.data.projects.some((project) => project.id === "project-home"),
    false,
  );
  assert.equal(
    result.data.tasks.some((task) => task.projectId === "project-home"),
    false,
  );
  assert.equal(
    result.data.challenges.some((challenge) => challenge.projectId === "project-home"),
    false,
  );
  assert.equal(
    result.data.journalEntries.some((entry) => entry.projectId === "project-home"),
    false,
  );
  assert.equal(
    result.data.projects.some((project) => project.id === "project-health"),
    true,
  );
});

test("workspace normalization preserves persisted Life Area archive state after reload", () => {
  const archived = state.archiveWorkspaceLifeArea(workspace, "home", later);
  const normalized = new repository.LocalWorkspaceRepository().exportSnapshot(archived.data, later);
  const reloaded = new repository.LocalWorkspaceRepository().importSnapshot(normalized);
  const area = state
    .resolveWorkspaceLifeAreas(reloaded.data.customLifeAreas)
    .find((item) => item.slug === "home");

  assert.equal(area.archivedAt, later);
  assert.equal(
    reloaded.data.projects.find((project) => project.id === "project-home").lifeAreaId,
    "home",
  );
});
