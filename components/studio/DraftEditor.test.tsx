import { describe, expect, test } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { ConvexProvider, ConvexReactClient } from "convex/react";
import DraftEditor from "./DraftEditor";

const client = new ConvexReactClient("https://example-123.convex.cloud");

const baseDraft = {
  draftId: "draft123",
  pathId: "path123",
  pathTitle: "Trust in Uncertainty",
  category: "Fear & Anxiety",
  dayNumber: 3,
  status: "drafting" as "drafting" | "editing" | "theology" | "approved" | "published",
  revision: 4,
  writerName: "Judith",
  fields: {
    title: "God at Work",
    scriptureReference: "Matthew 6:25–34, NKJV",
    scriptureVerse: "Therefore I say to you, do not worry about your life.",
    scriptureContext: "Short context.",
    insightText: "",
    applicationText: "",
    reflectionQuestions: ["What are you carrying?"],
    guidedPrayer: "",
  },
  comments: [
    {
      commentId: "c1",
      body: "Please tighten the context.",
      kind: "changes_requested" as const,
      createdAt: 1_700_000_000_000,
      authorName: "Editor",
    },
  ],
  canEdit: true,
  canSubmit: true,
  canSendToTheology: false,
  canRequestChanges: false,
  canApprove: false,
  canPublish: false,
  canReopen: false,
  sessionAlreadyHasContent: false,
  updatedAt: 1_700_000_000_000,
};

function render(overrides: Partial<typeof baseDraft> = {}) {
  return renderToStaticMarkup(
    <ConvexProvider client={client}>
      {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
      <DraftEditor draft={{ ...baseDraft, ...overrides } as any} />
    </ConvexProvider>,
  );
}

describe("DraftEditor", () => {
  test("shows the writer's fields, counters and checks", () => {
    const html = render();
    expect(html).toContain("Trust in Uncertainty");
    expect(html).toContain("Day 3");
    expect(html).toContain("Character of God");
    expect(html).toContain("0 / 80–120 words");
    expect(html).toContain("Formation Questions");
    expect(html).toContain("Submit for editing");
    expect(html).toContain("Please tighten the context.");
    // Insight, application and prayer are empty, so required-field errors show.
    expect(html).toContain("Character of God is empty.");
    expect(html).toContain("to fix");
  });

  test("is read-only with no writer actions when the draft is with the editor", () => {
    const html = render({
      status: "editing",
      canEdit: false,
      canSubmit: false,
      canSendToTheology: false,
    });
    expect(html).toContain("Read only at this stage");
    expect(html).not.toContain("Submit for editing");
    expect(html).toContain("disabled");
  });

  test("shows review actions to the right role", () => {
    const html = render({
      status: "theology",
      canEdit: false,
      canSubmit: false,
      canRequestChanges: true,
      canApprove: true,
    });
    expect(html).toContain("Approve");
    expect(html).toContain("Send back to writer");
    expect(html).toContain("Note (required when sending back or reopening)");
  });

  test("warns before an admin replaces live content", () => {
    const html = render({
      status: "approved",
      canEdit: false,
      canSubmit: false,
      canPublish: true,
      canReopen: true,
      sessionAlreadyHasContent: true,
    });
    expect(html).toContain("Publish to app");
    expect(html).toContain("already has content in the app");
    expect(html).toContain("Reopen for changes");
  });
});
