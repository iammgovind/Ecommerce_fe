import { Construction } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";

/** Temporary route body until the real page is built. */
export function PlaceholderPage({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <div className="space-y-6">
      <PageHeader title={title} description={description} />
      <EmptyState
        icon={<Construction className="size-10" />}
        title="Under construction"
        description="This page is being wired to the backend and will land shortly."
      />
    </div>
  );
}
