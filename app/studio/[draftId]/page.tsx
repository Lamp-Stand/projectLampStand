"use client";

import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { useQuery } from "convex/react";
import Link from "next/link";
import { use } from "react";
import DraftEditor from "@/components/studio/DraftEditor";

export default function StudioDraftPage({ params }: { params: Promise<{ draftId: string }> }) {
  const { draftId } = use(params);
  const draft = useQuery(api.studio.getDraft, { draftId: draftId as Id<"studioDrafts"> });

  if (draft === undefined) {
    return <p className="text-sm text-text-admin-muted">Loading draft...</p>;
  }

  if (draft === null) {
    return (
      <div className="max-w-md">
        <h1 className="text-xl font-semibold text-text-admin-heading">Draft not found</h1>
        <p className="mt-2 text-sm text-text-admin-body">
          It may not be assigned to you, or it may have been removed.
        </p>
        <Link href="/studio" className="mt-4 inline-block text-sm font-medium text-primary hover:text-primary-hover">
          Back to my work
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link href="/studio" className="inline-block text-sm text-text-admin-body hover:text-primary">
        ← My work
      </Link>
      {/* Remounting on stage change reloads the text from the server. */}
      <DraftEditor key={`${draft.draftId}:${draft.status}`} draft={draft} />
    </div>
  );
}
