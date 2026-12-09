export type DraftStatus = "drafting" | "editing" | "theology" | "approved" | "published";

export const STATUS_LABEL: Record<DraftStatus, string> = {
  drafting: "Drafting",
  editing: "With editor",
  theology: "Theological review",
  approved: "Approved",
  published: "Published",
};

const STATUS_STYLE: Record<DraftStatus, string> = {
  drafting: "bg-surface-hover text-text-admin-body",
  editing: "bg-primary-light text-primary",
  theology: "bg-primary-soft text-primary-ink",
  approved: "bg-success-soft text-success-deep",
  published: "bg-success text-white",
};

export function StatusBadge({ status }: { status: DraftStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_STYLE[status]}`}
    >
      {STATUS_LABEL[status]}
    </span>
  );
}

export function formatWhen(timestamp: number): string {
  return new Date(timestamp).toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}
