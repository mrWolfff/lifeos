import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const now = "2026-07-13T12:00:00.000Z";
const later = "2026-07-13T13:00:00.000Z";

const baseTask = {
  id: "task-one",
  projectId: "project-health",
  title: "Review training plan",
  description: "Check the weekly plan before starting.",
  status: "Ready",
  priority: "High",
  dueDate: "2026-07-20",
  createdAt: now,
  updatedAt: later,
};

const workspace = {
  customLifeAreas: [
    {
      slug: "home",
      name: "Home",
      description: "Household commitments and environment.",
      icon: "Compass",
    },
  ],
  projects: [
    {
      id: "project-health",
      lifeAreaId: "health",
      title: "Health Project",
      description: "Belongs to Health.",
      status: "Active",
      createdAt: now,
      updatedAt: later,
    },
    {
      id: "project-financial",
      lifeAreaId: "financial",
      title: "Financial Project",
      description: "Must not appear on Health.",
      status: "Active",
      createdAt: now,
      updatedAt: later,
    },
  ],
  tasks: [
    baseTask,
    {
      id: "task-two",
      projectId: "project-health",
      title: "Keep untouched",
      description: "This task should not change.",
      status: "Backlog",
      priority: "Low",
      createdAt: now,
      updatedAt: now,
    },
  ],
  challenges: [],
  journalEntries: [],
};

const emptyWorkspace = {
  customLifeAreas: [],
  projects: [],
  tasks: [],
  challenges: [],
  journalEntries: [],
};

let vite;
let modules;

before(async () => {
  vite = await createServer({
    root,
    appType: "custom",
    logLevel: "error",
    server: { middlewareMode: true },
  });

  modules = {
    lifeAreasIndex: await vite.ssrLoadModule("/src/routes/life-areas.index.tsx"),
    lifeAreaDetail: await vite.ssrLoadModule("/src/routes/life-areas.$lifeAreaId.tsx"),
    projectsIndex: await vite.ssrLoadModule("/src/routes/projects.index.tsx"),
    projectDetail: await vite.ssrLoadModule("/src/routes/projects.$projectId.tsx"),
    routeTree: await vite.ssrLoadModule("/src/routeTree.gen.ts"),
    taskCard: await vite.ssrLoadModule("/src/features/tasks/task-card.tsx"),
    taskDrawer: await vite.ssrLoadModule("/src/features/tasks/task-detail-drawer.tsx"),
    taskKanban: await vite.ssrLoadModule("/src/features/tasks/task-kanban-board.tsx"),
    workspace: await vite.ssrLoadModule("/src/features/workspace/workspace-context.tsx"),
    workspaceState: await vite.ssrLoadModule("/src/features/workspace/workspace-state.ts"),
    tanstackRouter: await import("@tanstack/react-router"),
  };
});

after(async () => {
  await vite?.close();
});

function createTestRouter(initialPath = "/") {
  return modules.tanstackRouter.createRouter({
    routeTree: modules.routeTree.routeTree,
    history: modules.tanstackRouter.createMemoryHistory({ initialEntries: [initialPath] }),
    context: { queryClient: {} },
  });
}

function renderInWorkspace(element, data = workspace, initialPath = "/") {
  const router = createTestRouter(initialPath);
  const tree = React.createElement(
    modules.tanstackRouter.RouterContextProvider,
    { router },
    React.createElement(modules.workspace.WorkspaceProvider, { initialData: data }, element),
  );

  return renderToStaticMarkup(tree);
}

function collectRoutePaths(route, paths = []) {
  if (route.fullPath) paths.push(route.fullPath);

  const children = route.children ?? [];
  for (const child of children) collectRoutePaths(child, paths);

  return paths;
}

function findFirstButton(element) {
  if (!React.isValidElement(element)) return undefined;
  if (element.type === "button") return element;

  const children = React.Children.toArray(element.props.children);
  for (const child of children) {
    const result = findFirstButton(child);
    if (result) return result;
  }

  return undefined;
}

test("Life Areas index route renders the general listing", () => {
  assert.notEqual(
    modules.lifeAreasIndex.Route.options.component,
    modules.lifeAreaDetail.Route.options.component,
  );

  const html = renderInWorkspace(
    React.createElement(modules.lifeAreasIndex.LifeAreasIndexPage),
    workspace,
    "/life-areas",
  );

  assert.match(html, /Life Areas/);
  assert.match(html, /Health/);
  assert.match(html, /Professional/);
});

test("Life Area detail renders default and custom Life Areas", () => {
  const healthHtml = renderInWorkspace(
    React.createElement(modules.lifeAreaDetail.LifeAreaDetailPage, { lifeAreaId: "health" }),
    workspace,
    "/life-areas/health",
  );
  const customHtml = renderInWorkspace(
    React.createElement(modules.lifeAreaDetail.LifeAreaDetailPage, { lifeAreaId: "home" }),
    workspace,
    "/life-areas/home",
  );

  assert.match(healthHtml, /Health/);
  assert.match(healthHtml, /Physical wellbeing/);
  assert.match(customHtml, /Home/);
  assert.match(customHtml, /Household commitments/);
});

test("Life Area detail filters Projects by lifeAreaId", () => {
  const html = renderInWorkspace(
    React.createElement(modules.lifeAreaDetail.LifeAreaDetailPage, { lifeAreaId: "health" }),
    workspace,
    "/life-areas/health",
  );

  assert.match(html, /Health Project/);
  assert.doesNotMatch(html, /Financial Project/);
});

test("Projects index route renders the all Projects page", () => {
  assert.notEqual(
    modules.projectsIndex.Route.options.component,
    modules.projectDetail.Route.options.component,
  );

  const html = renderInWorkspace(
    React.createElement(modules.projectsIndex.ProjectsIndexPage),
    workspace,
    "/projects",
  );

  assert.match(html, /All Projects grouped by Life Area/);
  assert.match(html, /Health Project/);
  assert.match(html, /Financial Project/);
});

test("Project detail route renders only one Project workspace", () => {
  const html = renderInWorkspace(
    React.createElement(modules.projectDetail.ProjectDetailPage, { projectId: "project-health" }),
    workspace,
    "/projects/project-health",
  );

  assert.match(html, /Health Project/);
  assert.match(html, /Belongs to Health/);
  assert.match(html, /Tasks/);
  assert.doesNotMatch(html, /Financial Project/);
});

test("dynamic route refresh paths exist in the generated route tree", () => {
  const fullPaths = collectRoutePaths(modules.routeTree.routeTree);

  assert.ok(fullPaths.includes("/life-areas/$lifeAreaId"));
  assert.ok(fullPaths.includes("/projects/$projectId"));

  const lifeAreaHtml = renderInWorkspace(
    React.createElement(modules.lifeAreaDetail.LifeAreaDetailPage, { lifeAreaId: "health" }),
    workspace,
    "/life-areas/health",
  );
  const projectHtml = renderInWorkspace(
    React.createElement(modules.projectDetail.ProjectDetailPage, { projectId: "project-health" }),
    workspace,
    "/projects/project-health",
  );

  assert.match(lifeAreaHtml, /Health Project/);
  assert.match(projectHtml, /Review training plan/);
});

test("unknown Life Area and Project IDs render not-found states", () => {
  const lifeAreaHtml = renderInWorkspace(
    React.createElement(modules.lifeAreaDetail.LifeAreaDetailPage, {
      lifeAreaId: "unknown-area",
    }),
    workspace,
    "/life-areas/unknown-area",
  );
  const projectHtml = renderInWorkspace(
    React.createElement(modules.projectDetail.ProjectDetailPage, {
      projectId: "unknown-project",
    }),
    workspace,
    "/projects/unknown-project",
  );
  const deletedProjectHtml = renderInWorkspace(
    React.createElement(modules.projectDetail.ProjectDetailPage, {
      projectId: "project-health",
    }),
    {
      ...workspace,
      projects: workspace.projects.filter((project) => project.id !== "project-health"),
    },
    "/projects/project-health",
  );

  assert.match(lifeAreaHtml, /Life Area not found/);
  assert.match(projectHtml, /Project not found/);
  assert.match(deletedProjectHtml, /Project not found/);
});

test("Task list card opens the exact Task it receives", () => {
  let openedTask;
  const element = modules.taskCard.TaskCard({
    task: baseTask,
    onOpen: (task) => {
      openedTask = task;
    },
  });
  const button = findFirstButton(element);

  assert.ok(button);
  button.props.onClick();
  assert.equal(openedTask, baseTask);
});

test("Task board and drawer render the selected Task fields", () => {
  const boardHtml = renderInWorkspace(
    React.createElement(modules.taskKanban.KanbanTaskCard, {
      task: baseTask,
      dragging: false,
      onOpen: () => {},
      onDragStart: () => {},
      onDragEnd: () => {},
    }),
  );
  const drawerHtml = renderInWorkspace(
    React.createElement(modules.taskDrawer.TaskDetailContent, {
      task: baseTask,
      plainHeader: true,
    }),
  );

  assert.match(boardHtml, /Review training plan/);
  assert.match(boardHtml, /High/);
  assert.match(drawerHtml, /Review training plan/);
  assert.match(drawerHtml, /Check the weekly plan before starting/);
  assert.match(drawerHtml, /High/);
  assert.match(drawerHtml, /Ready/);
  assert.match(drawerHtml, /Jul 20, 2026/);
  assert.match(drawerHtml, /Jul 13, 2026/);
});

test("editing a Task updates only that Task", () => {
  const result = modules.workspaceState.updateWorkspaceTask(
    workspace,
    {
      id: "task-one",
      title: "Updated training plan",
      description: "Updated description",
      priority: "Medium",
      status: "Doing",
      dueDate: "2026-07-21",
    },
    "2026-07-13T14:00:00.000Z",
  );
  const updated = modules.workspaceState.findWorkspaceTask(result.data.tasks, "task-one");
  const untouched = modules.workspaceState.findWorkspaceTask(result.data.tasks, "task-two");

  assert.equal(updated.title, "Updated training plan");
  assert.equal(updated.description, "Updated description");
  assert.equal(updated.priority, "Medium");
  assert.equal(updated.status, "Doing");
  assert.equal(updated.dueDate, "2026-07-21");
  assert.equal(updated.updatedAt, "2026-07-13T14:00:00.000Z");
  assert.deepEqual(untouched, workspace.tasks[1]);
});
