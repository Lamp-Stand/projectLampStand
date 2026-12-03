"use client";

import { api } from "@/convex/_generated/api";
import { useQuery } from "convex/react";
import Link from "next/link";
import { StatusBadge, formatWhen, type DraftStatus } from "@/components/studio/status";

// Order matters: work waiting on this person comes first.
const GROUPS: {
  title: string;
  hint: string;
  statuses: DraftStatus[];
  owner?: "mine" | "others";
}[] = [
  { title: "Needs your writing", hint: "Drafts you are writing or that were sent back.", statuses: ["drafting"], owner: "mine" },
  { title: "Waiting for review", hint: "Drafts with an editor or theologian.", statuses: ["editing", "theology"] },
  { title: "Being written", hint: "Drafts still with their writers.", statuses: ["drafting"], owner: "others" },
  { title: "Approved", hint: "Ready for an admin to publish.", statuses: ["approved"] },
  { title: "Published", hint: "Live in the app.", statuses: ["published"] },
];

export default function StudioHomePage() {
  const queue = useQuery(api.studio.listWorkQueue);

  if (queue === undefined) {
    return <p className="text-sm text-text-admin-muted">Loading your work...</p>;
  }

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight text-text-admin-heading">My work</h1>
        <p className="mt-2 text-sm text-text-admin-body">
          Everything assigned to you, and anything waiting for your review.
        </p>
      </header>

      {queue.length === 0 ? (
        <p className="rounded-2xl border border-border-admin bg-surface p-8 text-center text-sm text-text-admin-body shadow-card">
          Nothing here yet. An admin will assign you a path to write.
        </p>
      ) : (
        GROUPS.map((group) => {
          const rows = queue
            .filter((row) => group.statuses.includes(row.status))
            .filter((row) =>
              group.owner === "mine" ? row.isMine : group.owner === "others" ? !row.isMine : true,
            )
            .sort((a, b) => a.pathTitle.localeCompare(b.pathTitle) || a.dayNumber - b.dayNumber);
          if (rows.length === 0) return null;
          return (
            <section key={group.title} className="overflow-hidden rounded-2xl border border-border-admin bg-surface shadow-card">
              <div className="border-b border-border-admin-subtle p-5">
                <h2 className="text-sm font-semibold text-primary">
                  {group.title} <span className="font-normal text-text-admin-muted">({rows.length})</span>
                </h2>
                <p className="mt-1 text-xs text-text-admin-muted">{group.hint}</p>
              </div>
              <ul className="divide-y divide-border-admin-subtle">
                {rows.map((row) => (
                  <li key={row.draftId}>
                    <Link
                      href={`/studio/${row.draftId}`}
                      className="flex flex-col gap-2 px-5 py-4 transition-colors hover:bg-surface-subtle sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-text-admin-strong">
                          {row.pathTitle} · Day {row.dayNumber}
                          {row.title ? <span className="font-normal text-text-admin-body"> — {row.title}</span> : null}
                        </p>
                        <p className="mt-1 text-xs text-text-admin-muted">
                          {row.category} · Writer: {row.writerName} · Updated {formatWhen(row.updatedAt)}
                        </p>
                      </div>
                      <StatusBadge status={row.status} />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })
      )}
    </div>
  );
}
