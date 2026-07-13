import { Outlet, createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/life-areas")({
  component: LifeAreasLayout,
});

function LifeAreasLayout() {
  return <Outlet />;
}
