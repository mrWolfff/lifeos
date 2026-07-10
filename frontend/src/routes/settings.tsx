import { createFileRoute } from "@tanstack/react-router";

import { PageHeader, SectionHeader } from "@/components/page-primitives";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings — LifeOS" },
      { name: "description", content: "Configure your LifeOS workspace." },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-6 py-10 sm:py-12">
      <PageHeader title="Settings" description="Preferences for your workspace." />

      <div className="mt-10 space-y-10">
        {[
          { title: "Profile", description: "Your name, avatar and account details." },
          { title: "Appearance", description: "Theme and interface density." },
          { title: "Life Areas", description: "Manage the areas of your life." },
          { title: "Notifications", description: "Choose what LifeOS should tell you." },
        ].map((s) => (
          <section key={s.title} className="space-y-4">
            <SectionHeader title={s.title} description={s.description} />
            <div className="rounded-lg border bg-card p-6 text-sm text-muted-foreground">
              Coming soon.
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
