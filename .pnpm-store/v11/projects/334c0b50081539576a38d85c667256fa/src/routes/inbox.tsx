import { createFileRoute } from "@tanstack/react-router";
import { Inbox as InboxIcon } from "lucide-react";

import { PageHeader, EmptyState } from "@/components/page-primitives";

export const Route = createFileRoute("/inbox")({
  head: () => ({
    meta: [
      { title: "Inbox — LifeOS" },
      { name: "description", content: "Capture and triage anything on your mind." },
    ],
  }),
  component: InboxPage,
});

function InboxPage() {
  return (
    <div className="mx-auto w-full max-w-4xl px-6 py-10 sm:py-12">
      <PageHeader
        title="Inbox"
        description="Capture first. Organize later."
      />
      <div className="mt-10">
        <EmptyState
          icon={<InboxIcon className="h-5 w-5" />}
          title="Your inbox is empty"
          description="Anything you capture will appear here, ready to be sorted into a Life Area."
        />
      </div>
    </div>
  );
}
