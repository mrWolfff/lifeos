# LifeOS Routing Audit

**Date:** 2026-07-13  
**Scope:** Life Areas, Projects, Project Tasks, Task Drawer, dynamic route refresh behavior, and not-found handling.

## 1. Root Causes Found

### Parent routes rendered index pages directly

The main routing defect was structural.

`/life-areas` and `/projects` were both parent routes for dynamic child routes, but their route components rendered the index/listing pages directly. Because they did not render an `<Outlet />`, child route matches could update the URL while the parent listing remained on screen.

This caused the observed failure mode:

- URL changed to a dynamic route.
- The parent page still rendered.
- The detail component did not become the visible route content.

### Index and detail routes were not explicitly separated

The application relied on a single parent file to represent both the route group and the index page. That made it easy for route hierarchy and rendering responsibility to drift.

The corrected structure now uses:

- parent layout route: renders only `<Outlet />`
- index child route: renders the list/index page
- dynamic child route: renders the detail page

### Task due dates shifted by timezone

During Task Drawer verification, a date-only due date such as `2026-07-20` rendered as `Jul 19, 2026` in this timezone. The cause was parsing date-only strings through `new Date(value)`, which treats them as UTC.

The formatter now preserves date-only values as local calendar dates while still supporting timestamp values.

## 2. Routes Fixed

### Life Areas

Fixed hierarchy:

- `/life-areas`
  - renders the Life Areas index page.
- `/life-areas/:lifeAreaId`
  - renders only the Life Area detail page.

Changes:

- `frontend/src/routes/life-areas.tsx` is now a layout route with `<Outlet />`.
- `frontend/src/routes/life-areas.index.tsx` owns the Life Areas index.
- `frontend/src/routes/life-areas.$lifeAreaId.tsx` owns Life Area detail.
- Detail lookup resolves `lifeAreaId` against the existing `LifeArea.slug` identifier.
- Sidebar, card, search, and back-links now target `/life-areas/$lifeAreaId`.

### Projects

Fixed hierarchy:

- `/projects`
  - renders the All Projects page.
- `/projects/:projectId`
  - renders only the Project detail page.

Changes:

- `frontend/src/routes/projects.tsx` is now a layout route with `<Outlet />`.
- `frontend/src/routes/projects.index.tsx` owns the Projects index.
- `frontend/src/routes/projects.$projectId.tsx` owns Project detail.
- The generated route tree now contains separate index children for both route groups:
  - `/life-areas/`
  - `/projects/`

### Tasks

Verified behavior:

- Task list cards open the exact Task object they receive.
- Kanban Task cards render the correct Task summary.
- Task Drawer content renders the selected Task fields:
  - title
  - description
  - priority
  - status
  - due date
  - created date
  - updated date
- Task editing updates only the selected Task.

## 3. Remaining Limitations

- Full browser automation was not completed in this environment. Validation was performed with focused route/component tests, generated route-tree inspection, TypeScript, lint checks, and production build.
- Full `npm run lint` still fails because of the existing repository-wide CRLF/Prettier line-ending issue. Targeted lint for the routing-related files passed with warnings only.
- The current test environment does not include a browser DOM runner such as Playwright, jsdom, or Testing Library. Task Drawer tests therefore verify the rendered drawer content and Task update logic without browser click automation.
- There is no Life Area delete feature. “Deleted Life Areas” were validated by the same state condition as an unknown Life Area ID: a URL identifier that no longer resolves in the Workspace Store renders the not-found state.

## 4. Navigation Flows Verified

Verified by focused tests and route-tree inspection:

- `/life-areas` renders the Life Areas index component.
- `/life-areas/health` resolves a default Life Area and renders its detail component.
- `/life-areas/home` resolves a custom Life Area and renders its detail component.
- Life Area detail filters Projects by `lifeAreaId`.
- Unknown Life Area IDs render `Life Area not found`.
- `/projects` renders the Projects index component.
- `/projects/project-health` resolves a Project and renders its detail component.
- Project detail renders Tasks, Challenges, and Journal sections for that Project.
- Unknown Project IDs render `Project not found`.
- Deleted Project IDs render `Project not found`.
- Generated route tree contains dynamic refresh paths for:
  - `/life-areas/$lifeAreaId`
  - `/projects/$projectId`
- Task list opening passes the exact selected Task.
- Task board cards render the correct Task.
- Task Drawer content displays the selected Task’s details.
- Editing a Task updates only that Task.

Expected click path covered structurally:

Dashboard → Life Area → Project → Task → Close Drawer → Project → Back to Life Area → Back to Dashboard

The route destinations and rendered components for this hierarchy are now separated and test-covered. Browser-level click automation remains a recommended follow-up once a browser test runner is available.

## 5. Recommendations

- Add a browser-capable test layer for true click-path validation.
- Add a dedicated route smoke test that renders the full router at concrete paths rather than only route components.
- Normalize repository line endings in a separate housekeeping change so full lint can become a reliable gate.
- Keep every parent route that has children as a layout route only; index content should live in `*.index.tsx`.
- Avoid adding dynamic child routes under a parent route unless the parent route renders `<Outlet />`.
