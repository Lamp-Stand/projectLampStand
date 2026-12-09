/// <reference types="vite/client" />

import { describe, expect, test } from "vitest";
import { convexTest } from "convex-test";
import { api } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import schema from "./schema";

const modules = import.meta.glob("./**/*.ts");

type T = ReturnType<typeof convexTest>;

const words = (n: number) =>
  Array.from({ length: n }, (_, i) => `word${String.fromCharCode(97 + (i % 26))}`).join(" ");

const COMPLETE_FIELDS = {
  title: "Naming the Struggle",
  scriptureReference: "Proverbs 3:5–6, NKJV",
  scriptureVerse: "Trust in the Lord with all your heart.",
  scriptureContext: words(100),
  insightText: words(100),
  applicationText: words(75),
  reflectionQuestions: ["What feels most uncertain right now?", "Where do you reach for control?"],
  guidedPrayer: words(50),
};

async function makeUser(t: T, email: string, role?: "admin") {
  const userId = await t.run((ctx) =>
    ctx.db.insert("users", { email, firstName: email.split("@")[0], ...(role ? { role } : {}) }),
  );
  return { userId, as: t.withIdentity({ subject: `${userId}|session` }) };
}

async function makePath(t: T, title = "Test Path") {
  return await t.run((ctx) =>
    ctx.db.insert("paths", {
      title,
      description: "",
      isLive: false,
      totalDays: 7,
      category: "Fear & Anxiety",
    }),
  );
}

/** An admin, a writer, an editor, a theologian, and a path assigned to the writer. */
async function setup() {
  const t = convexTest(schema, modules);
  const admin = await makeUser(t, "admin@example.com", "admin");
  const writer = await makeUser(t, "writer@example.com");
  const editor = await makeUser(t, "editor@example.com");
  const theologian = await makeUser(t, "theo@example.com");
  await admin.as.mutation(api.studio.setMemberRoles, { email: "writer@example.com", roles: ["writer"] });
  await admin.as.mutation(api.studio.setMemberRoles, { email: "editor@example.com", roles: ["editor"] });
  await admin.as.mutation(api.studio.setMemberRoles, { email: "theo@example.com", roles: ["theologian"] });
  const pathId = await makePath(t);
  await admin.as.mutation(api.studio.assignPath, { pathId, writerId: writer.userId });
  const drafts = await t.run((ctx) =>
    ctx.db.query("studioDrafts").withIndex("by_pathId_dayNumber", (q) => q.eq("pathId", pathId)).collect(),
  );
  const day1 = drafts.find((d) => d.dayNumber === 1)!;
  return { t, admin, writer, editor, theologian, pathId, draftId: day1._id as Id<"studioDrafts"> };
}

async function writeComplete(s: Awaited<ReturnType<typeof setup>>) {
  await s.writer.as.mutation(api.studio.saveDraft, {
    draftId: s.draftId,
    baseRevision: 1,
    fields: COMPLETE_FIELDS,
  });
}

describe("access", () => {
  test("people without a Studio role are turned away", async () => {
    const t = convexTest(schema, modules);
    const outsider = await makeUser(t, "outsider@example.com");
    await expect(outsider.as.query(api.studio.listWorkQueue, {})).rejects.toThrow("Studio access required");
    await expect(t.query(api.studio.listWorkQueue, {})).rejects.toThrow("Not authenticated");
  });

  test("only admins can manage roles and assignments", async () => {
    const s = await setup();
    await expect(
      s.writer.as.mutation(api.studio.setMemberRoles, { email: "editor@example.com", roles: ["writer"] }),
    ).rejects.toThrow("admin access required");
    await expect(
      s.writer.as.mutation(api.studio.assignPath, { pathId: s.pathId, writerId: s.writer.userId }),
    ).rejects.toThrow("admin access required");
  });

  test("setMemberRoles needs an existing account and can remove access", async () => {
    const s = await setup();
    await expect(
      s.admin.as.mutation(api.studio.setMemberRoles, { email: "nobody@example.com", roles: ["writer"] }),
    ).rejects.toThrow("No Lampstand account");
    await s.admin.as.mutation(api.studio.setMemberRoles, { email: "writer@example.com", roles: [] });
    await expect(s.writer.as.query(api.studio.listWorkQueue, {})).rejects.toThrow("Studio access required");
  });
});

describe("assignment", () => {
  test("assigning a path creates one draft per day, once", async () => {
    const s = await setup();
    const queue = await s.writer.as.query(api.studio.listWorkQueue, {});
    expect(queue).toHaveLength(7);
    expect(queue.map((r) => r.dayNumber).sort()).toEqual([1, 2, 3, 4, 5, 6, 7]);

    const again = await s.admin.as.mutation(api.studio.assignPath, {
      pathId: s.pathId,
      writerId: s.writer.userId,
    });
    expect(again).toEqual({ created: 0, reassigned: 0, untouched: 7 });
  });

  test("the assignee must be a writer", async () => {
    const s = await setup();
    const otherPath = await makePath(s.t, "Other");
    await expect(
      s.admin.as.mutation(api.studio.assignPath, { pathId: otherPath, writerId: s.editor.userId }),
    ).rejects.toThrow("writer role");
  });

  test("reassigning moves unsubmitted drafts but leaves work already in review", async () => {
    const s = await setup();
    await writeComplete(s);
    await s.writer.as.mutation(api.studio.transition, { draftId: s.draftId, action: "submit" });

    const newWriter = await makeUser(s.t, "new@example.com");
    await s.admin.as.mutation(api.studio.setMemberRoles, { email: "new@example.com", roles: ["writer"] });
    const result = await s.admin.as.mutation(api.studio.assignPath, {
      pathId: s.pathId,
      writerId: newWriter.userId,
    });
    expect(result).toEqual({ created: 0, reassigned: 6, untouched: 1 });

    const mine = await newWriter.as.query(api.studio.listWorkQueue, {});
    expect(mine).toHaveLength(6);
  });
});

describe("writing", () => {
  test("a writer sees only their own drafts, and not others' before review", async () => {
    const s = await setup();
    const other = await makeUser(s.t, "other@example.com");
    await s.admin.as.mutation(api.studio.setMemberRoles, { email: "other@example.com", roles: ["writer"] });
    expect(await other.as.query(api.studio.listWorkQueue, {})).toHaveLength(0);
    expect(await other.as.query(api.studio.getDraft, { draftId: s.draftId })).toBeNull();
    await expect(
      other.as.mutation(api.studio.saveDraft, { draftId: s.draftId, baseRevision: 1, fields: { title: "x" } }),
    ).rejects.toThrow("Draft not found");
  });

  test("saving bumps the revision and a stale save is refused", async () => {
    const s = await setup();
    const first = await s.writer.as.mutation(api.studio.saveDraft, {
      draftId: s.draftId,
      baseRevision: 1,
      fields: { title: "A" },
    });
    expect(first.revision).toBe(2);
    await expect(
      s.writer.as.mutation(api.studio.saveDraft, { draftId: s.draftId, baseRevision: 1, fields: { title: "B" } }),
    ).rejects.toThrow("changed by someone else");
  });

  test("oversized fields are refused", async () => {
    const s = await setup();
    await expect(
      s.writer.as.mutation(api.studio.saveDraft, {
        draftId: s.draftId,
        baseRevision: 1,
        fields: { guidedPrayer: "x".repeat(9000) },
      }),
    ).rejects.toThrow("too long");
  });

  test("an incomplete draft cannot be submitted", async () => {
    const s = await setup();
    await expect(
      s.writer.as.mutation(api.studio.transition, { draftId: s.draftId, action: "submit" }),
    ).rejects.toThrow("Fix these before submitting");
  });

  test("the writer cannot edit once a draft is submitted", async () => {
    const s = await setup();
    await writeComplete(s);
    await s.writer.as.mutation(api.studio.transition, { draftId: s.draftId, action: "submit" });
    await expect(
      s.writer.as.mutation(api.studio.saveDraft, { draftId: s.draftId, baseRevision: 2, fields: { title: "Late" } }),
    ).rejects.toThrow("cannot be edited");
  });
});

describe("review workflow", () => {
  test("a draft goes writer → editor → theologian → admin and lands in sessions", async () => {
    const s = await setup();
    await writeComplete(s);

    await s.writer.as.mutation(api.studio.transition, { draftId: s.draftId, action: "submit" });
    expect(await s.editor.as.query(api.studio.listWorkQueue, {})).toHaveLength(1);

    await s.editor.as.mutation(api.studio.transition, { draftId: s.draftId, action: "send_to_theology" });
    expect(await s.theologian.as.query(api.studio.listWorkQueue, {})).toHaveLength(1);

    await s.theologian.as.mutation(api.studio.transition, {
      draftId: s.draftId,
      action: "approve",
      comment: "Sound.",
    });

    const { sessionId } = await s.admin.as.mutation(api.studio.publish, { draftId: s.draftId });
    const session = await s.t.run((ctx) => ctx.db.get(sessionId));
    expect(session).toMatchObject({
      pathId: s.pathId,
      dayNumber: 1,
      title: "Naming the Struggle",
      scriptureReference: "Proverbs 3:5–6, NKJV",
      reflectionQuestions: COMPLETE_FIELDS.reflectionQuestions,
    });

    const draft = await s.admin.as.query(api.studio.getDraft, { draftId: s.draftId });
    expect(draft?.status).toBe("published");
  });

  test("each role can only do its own step", async () => {
    const s = await setup();
    await writeComplete(s);
    await s.writer.as.mutation(api.studio.transition, { draftId: s.draftId, action: "submit" });

    await expect(
      s.theologian.as.mutation(api.studio.transition, { draftId: s.draftId, action: "send_to_theology" }),
    ).rejects.toThrow("Only an editor");
    await s.editor.as.mutation(api.studio.transition, { draftId: s.draftId, action: "send_to_theology" });

    await expect(
      s.editor.as.mutation(api.studio.transition, { draftId: s.draftId, action: "approve" }),
    ).rejects.toThrow("Only a theologian");
    await s.theologian.as.mutation(api.studio.transition, { draftId: s.draftId, action: "approve" });

    await expect(s.editor.as.mutation(api.studio.publish, { draftId: s.draftId })).rejects.toThrow(
      "admin access required",
    );
  });

  test("sending back needs a comment, returns to the writer, and is recorded", async () => {
    const s = await setup();
    await writeComplete(s);
    await s.writer.as.mutation(api.studio.transition, { draftId: s.draftId, action: "submit" });

    await expect(
      s.editor.as.mutation(api.studio.transition, { draftId: s.draftId, action: "request_changes" }),
    ).rejects.toThrow("what needs to change");

    await s.editor.as.mutation(api.studio.transition, {
      draftId: s.draftId,
      action: "request_changes",
      comment: "Context runs long.",
    });

    const draft = await s.writer.as.query(api.studio.getDraft, { draftId: s.draftId });
    expect(draft?.status).toBe("drafting");
    expect(draft?.canEdit).toBe(true);
    expect(draft?.comments[0]).toMatchObject({ body: "Context runs long.", kind: "changes_requested" });

    const versions = await s.t.run((ctx) => ctx.db.query("studioVersions").collect());
    // One snapshot when the writer submitted, one when the editor sent it back.
    expect(versions.map((version) => version.reason).sort()).toEqual(["request_changes", "submit"]);
  });

  test("a draft cannot skip stages", async () => {
    const s = await setup();
    await writeComplete(s);
    await expect(
      s.theologian.as.mutation(api.studio.transition, { draftId: s.draftId, action: "approve" }),
    ).rejects.toThrow("Draft not found"); // theologians cannot see unsubmitted drafts
    await expect(s.admin.as.mutation(api.studio.publish, { draftId: s.draftId })).rejects.toThrow(
      "Only approved drafts",
    );
  });
});

describe("publishing", () => {
  async function approved() {
    const s = await setup();
    await writeComplete(s);
    await s.writer.as.mutation(api.studio.transition, { draftId: s.draftId, action: "submit" });
    await s.editor.as.mutation(api.studio.transition, { draftId: s.draftId, action: "send_to_theology" });
    await s.theologian.as.mutation(api.studio.transition, { draftId: s.draftId, action: "approve" });
    return s;
  }

  test("refuses to replace live content unless confirmed", async () => {
    const s = await approved();
    await s.t.run((ctx) =>
      ctx.db.insert("sessions", {
        pathId: s.pathId,
        dayNumber: 1,
        title: "Old title",
        scriptureReference: "Old ref",
        insightText: "Old insight",
      }),
    );

    await expect(s.admin.as.mutation(api.studio.publish, { draftId: s.draftId })).rejects.toThrow(
      "SESSION_EXISTS",
    );
    const unchanged = await s.t.run((ctx) => ctx.db.query("sessions").collect());
    expect(unchanged[0].title).toBe("Old title");

    await s.admin.as.mutation(api.studio.publish, { draftId: s.draftId, overwrite: true });
    const all = await s.t.run((ctx) => ctx.db.query("sessions").collect());
    expect(all).toHaveLength(1);
    expect(all[0].title).toBe("Naming the Struggle");
  });

  test("publishing never changes whether a path is live", async () => {
    const s = await approved();
    await s.admin.as.mutation(api.studio.publish, { draftId: s.draftId });
    const path = await s.t.run((ctx) => ctx.db.get(s.pathId));
    expect(path?.isLive).toBe(false);
  });

  test("an admin can reopen a published draft, and republish with confirmation", async () => {
    const s = await approved();
    await s.admin.as.mutation(api.studio.publish, { draftId: s.draftId });

    await expect(
      s.admin.as.mutation(api.studio.transition, { draftId: s.draftId, action: "reopen" }),
    ).rejects.toThrow("why it is being reopened");
    await s.admin.as.mutation(api.studio.transition, {
      draftId: s.draftId,
      action: "reopen",
      comment: "Typo in the prayer.",
    });
    const reopened = await s.writer.as.query(api.studio.getDraft, { draftId: s.draftId });
    expect(reopened?.status).toBe("drafting");
    expect(reopened?.sessionAlreadyHasContent).toBe(true);
  });
});

describe("comments", () => {
  test("anyone who can see a draft can comment, and blank comments are refused", async () => {
    const s = await setup();
    await s.writer.as.mutation(api.studio.addComment, { draftId: s.draftId, body: "Question for the editor" });
    await expect(
      s.writer.as.mutation(api.studio.addComment, { draftId: s.draftId, body: "   " }),
    ).rejects.toThrow("Write a comment");
    const draft = await s.admin.as.query(api.studio.getDraft, { draftId: s.draftId });
    expect(draft?.comments).toHaveLength(1);
  });
});

describe("admin overview", () => {
  test("lists paths with draft progress and members", async () => {
    const s = await setup();
    const overview = await s.admin.as.query(api.studio.listPathsOverview, {});
    expect(overview).toHaveLength(1);
    expect(overview[0]).toMatchObject({ draftCount: 7, counts: { drafting: 7 } });
    expect(overview[0].writerNames).toEqual(["writer"]);

    const members = await s.admin.as.query(api.studio.listMembers, {});
    expect(members.map((m) => m.roles[0]).sort()).toEqual(["editor", "theologian", "writer"]);
  });
});
