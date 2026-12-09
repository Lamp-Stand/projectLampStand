import { getAuthUserId } from "@convex-dev/auth/server";
import { ConvexError, v } from "convex/values";
import type { Doc, Id } from "./_generated/dataModel";
import { mutation, query, type MutationCtx, type QueryCtx } from "./_generated/server";
import { hasBlockingIssues, runChecks, type SessionFields } from "./lib/studioChecks";

// Lampstand Studio — drafting, review and publishing of session content.
//
// Flow:  drafting → editing → theology → approved → published
//   writer submits  →  editor passes on  →  theologian approves  →  admin publishes
// Either reviewer can send a draft back to "drafting" with a comment. Publishing
// is the only step that writes to `sessions`, the table the app reads.

type Ctx = QueryCtx | MutationCtx;
type StudioRole = "writer" | "editor" | "theologian";
type DraftStatus = Doc<"studioDrafts">["status"];

const MAX_FIELD_LENGTH = 8000;
const MAX_QUESTION_LENGTH = 600;
const MAX_QUESTIONS = 6;
const MAX_COMMENT_LENGTH = 4000;

// ── Access helpers ─────────────────────────────────────────────────────────

type Access = {
  userId: Id<"users">;
  isAdmin: boolean;
  roles: Set<StudioRole>;
};

async function getAccess(ctx: Ctx): Promise<Access | null> {
  const userId = await getAuthUserId(ctx);
  if (!userId) return null;
  const user = await ctx.db.get(userId);
  if (!user) return null;
  const member = await ctx.db
    .query("studioMembers")
    .withIndex("by_userId", (q) => q.eq("userId", userId))
    .unique();
  return {
    userId,
    isAdmin: user.role === "admin",
    roles: new Set<StudioRole>(member?.roles ?? []),
  };
}

async function requireStudioUser(ctx: Ctx): Promise<Access> {
  const access = await getAccess(ctx);
  if (!access) throw new ConvexError("Not authenticated");
  if (!access.isAdmin && access.roles.size === 0) {
    throw new ConvexError("Forbidden: Studio access required");
  }
  return access;
}

async function requireAdmin(ctx: Ctx): Promise<Access> {
  const access = await getAccess(ctx);
  if (!access) throw new ConvexError("Not authenticated");
  if (!access.isAdmin) throw new ConvexError("Forbidden: admin access required");
  return access;
}

const hasRole = (access: Access, role: StudioRole) => access.isAdmin || access.roles.has(role);

function canView(access: Access, draft: Doc<"studioDrafts">): boolean {
  if (access.isAdmin) return true;
  if (draft.writerId === access.userId) return true;
  if (draft.status === "drafting") return false;
  return access.roles.has("editor") || access.roles.has("theologian");
}

function canEdit(access: Access, draft: Doc<"studioDrafts">): boolean {
  if (draft.status === "drafting") {
    return access.isAdmin || draft.writerId === access.userId;
  }
  if (draft.status === "editing") return hasRole(access, "editor");
  return false;
}

// ── Draft ⇄ fields helpers ─────────────────────────────────────────────────

function toFields(draft: Doc<"studioDrafts">): SessionFields {
  return {
    title: draft.title ?? "",
    scriptureReference: draft.scriptureReference ?? "",
    scriptureVerse: draft.scriptureVerse ?? "",
    scriptureContext: draft.scriptureContext ?? "",
    insightText: draft.insightText ?? "",
    applicationText: draft.applicationText ?? "",
    reflectionQuestions: draft.reflectionQuestions ?? [],
    guidedPrayer: draft.guidedPrayer ?? "",
  };
}

function displayName(user: Doc<"users"> | null): string {
  if (!user) return "Unknown";
  const full = [user.firstName, user.lastName].filter(Boolean).join(" ").trim();
  return full || user.name || user.email || "Unknown";
}

function blockingMessage(fields: SessionFields): string | null {
  const issues = runChecks(fields);
  if (!hasBlockingIssues(issues)) return null;
  return issues
    .filter((issue) => issue.severity === "error")
    .map((issue) => issue.message)
    .join(" ");
}

async function snapshot(
  ctx: MutationCtx,
  draft: Doc<"studioDrafts">,
  reason: string,
  savedBy: Id<"users">,
) {
  await ctx.db.insert("studioVersions", {
    draftId: draft._id,
    revision: draft.revision,
    reason,
    title: draft.title,
    scriptureReference: draft.scriptureReference,
    scriptureVerse: draft.scriptureVerse,
    scriptureContext: draft.scriptureContext,
    insightText: draft.insightText,
    applicationText: draft.applicationText,
    reflectionQuestions: draft.reflectionQuestions,
    guidedPrayer: draft.guidedPrayer,
    savedBy,
    savedAt: Date.now(),
  });
}

// ── Queries ────────────────────────────────────────────────────────────────

/** What the signed-in user may do in Studio. Null when not signed in. */
export const myAccess = query({
  args: {},
  handler: async (ctx) => {
    const access = await getAccess(ctx);
    if (!access) return null;
    return {
      userId: access.userId,
      isAdmin: access.isAdmin,
      roles: [...access.roles],
      canUseStudio: access.isAdmin || access.roles.size > 0,
    };
  },
});

/** Drafts the signed-in user owns or can act on, newest activity first. */
export const listWorkQueue = query({
  args: {},
  handler: async (ctx) => {
    const access = await requireStudioUser(ctx);

    const drafts = new Map<Id<"studioDrafts">, Doc<"studioDrafts">>();
    const add = (rows: Doc<"studioDrafts">[]) => {
      for (const row of rows) drafts.set(row._id, row);
    };

    if (access.isAdmin) {
      add(await ctx.db.query("studioDrafts").order("desc").take(300));
    } else {
      add(
        await ctx.db
          .query("studioDrafts")
          .withIndex("by_writerId", (q) => q.eq("writerId", access.userId))
          .take(200),
      );
      if (access.roles.has("editor")) {
        add(
          await ctx.db
            .query("studioDrafts")
            .withIndex("by_status", (q) => q.eq("status", "editing"))
            .take(200),
        );
      }
      if (access.roles.has("theologian")) {
        add(
          await ctx.db
            .query("studioDrafts")
            .withIndex("by_status", (q) => q.eq("status", "theology"))
            .take(200),
        );
      }
    }

    const pathCache = new Map<Id<"paths">, Doc<"paths"> | null>();
    const userCache = new Map<Id<"users">, Doc<"users"> | null>();
    const rows = [];
    for (const draft of drafts.values()) {
      if (!pathCache.has(draft.pathId)) pathCache.set(draft.pathId, await ctx.db.get(draft.pathId));
      if (!userCache.has(draft.writerId)) userCache.set(draft.writerId, await ctx.db.get(draft.writerId));
      const path = pathCache.get(draft.pathId);
      rows.push({
        draftId: draft._id,
        pathId: draft.pathId,
        pathTitle: path?.title ?? "Unknown path",
        category: path?.category ?? "",
        dayNumber: draft.dayNumber,
        title: draft.title ?? "",
        status: draft.status,
        writerId: draft.writerId,
        writerName: displayName(userCache.get(draft.writerId) ?? null),
        updatedAt: draft.updatedAt,
        isMine: draft.writerId === access.userId,
        canEdit: canEdit(access, draft),
      });
    }
    rows.sort((a, b) => b.updatedAt - a.updatedAt);
    return rows;
  },
});

/** One draft with its comments, for the editor screen. */
export const getDraft = query({
  args: { draftId: v.id("studioDrafts") },
  handler: async (ctx, args) => {
    const access = await requireStudioUser(ctx);
    const draft = await ctx.db.get(args.draftId);
    if (!draft || !canView(access, draft)) return null;

    const path = await ctx.db.get(draft.pathId);
    const writer = await ctx.db.get(draft.writerId);
    const commentRows = await ctx.db
      .query("studioComments")
      .withIndex("by_draftId", (q) => q.eq("draftId", draft._id))
      .order("desc")
      .take(200);

    const comments = [];
    for (const comment of commentRows) {
      comments.push({
        commentId: comment._id,
        body: comment.body,
        kind: comment.kind,
        createdAt: comment.createdAt,
        authorName: displayName(await ctx.db.get(comment.authorId)),
      });
    }

    const existingSession = await ctx.db
      .query("sessions")
      .withIndex("by_pathId_dayNumber", (q) =>
        q.eq("pathId", draft.pathId).eq("dayNumber", draft.dayNumber),
      )
      .first();

    return {
      draftId: draft._id,
      pathId: draft.pathId,
      pathTitle: path?.title ?? "Unknown path",
      category: path?.category ?? "",
      dayNumber: draft.dayNumber,
      status: draft.status,
      revision: draft.revision,
      writerName: displayName(writer),
      fields: toFields(draft),
      comments,
      canEdit: canEdit(access, draft),
      canSubmit:
        draft.status === "drafting" && (access.isAdmin || draft.writerId === access.userId),
      canSendToTheology: draft.status === "editing" && hasRole(access, "editor"),
      canRequestChanges:
        (draft.status === "editing" && hasRole(access, "editor")) ||
        (draft.status === "theology" && hasRole(access, "theologian")),
      canApprove: draft.status === "theology" && hasRole(access, "theologian"),
      canPublish: draft.status === "approved" && access.isAdmin,
      canReopen: access.isAdmin && (draft.status === "approved" || draft.status === "published"),
      sessionAlreadyHasContent: Boolean(
        existingSession && (existingSession.scriptureReference || existingSession.insightText),
      ),
      updatedAt: draft.updatedAt,
    };
  },
});

/** Admin: every path with its draft progress, for assigning writers. */
export const listPathsOverview = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const paths = await ctx.db.query("paths").take(100);
    const rows = [];
    for (const path of paths) {
      const drafts = await ctx.db
        .query("studioDrafts")
        .withIndex("by_pathId_dayNumber", (q) => q.eq("pathId", path._id))
        .take(14);
      const writerIds = [...new Set(drafts.map((draft) => draft.writerId))];
      const writerNames = [];
      for (const writerId of writerIds) writerNames.push(displayName(await ctx.db.get(writerId)));
      const counts: Record<DraftStatus, number> = {
        drafting: 0,
        editing: 0,
        theology: 0,
        approved: 0,
        published: 0,
      };
      for (const draft of drafts) counts[draft.status] += 1;
      rows.push({
        pathId: path._id,
        title: path.title,
        category: path.category,
        isLive: path.isLive,
        totalDays: path.totalDays,
        draftCount: drafts.length,
        counts,
        writerNames,
      });
    }
    return rows;
  },
});

/** Admin: who has Studio access. */
export const listMembers = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const members = await ctx.db.query("studioMembers").take(100);
    const rows = [];
    for (const member of members) {
      const user = await ctx.db.get(member.userId);
      rows.push({
        userId: member.userId,
        name: displayName(user),
        email: user?.email ?? "",
        roles: member.roles,
      });
    }
    return rows;
  },
});

// ── Mutations: people and assignments (admin) ──────────────────────────────

const roleValidator = v.union(
  v.literal("writer"),
  v.literal("editor"),
  v.literal("theologian"),
);

/** Admin: set a person's Studio roles by email. An empty list removes access. */
export const setMemberRoles = mutation({
  args: { email: v.string(), roles: v.array(roleValidator) },
  handler: async (ctx, args) => {
    const admin = await requireAdmin(ctx);
    const email = args.email.trim().toLowerCase();
    const user = await ctx.db
      .query("users")
      .withIndex("email", (q) => q.eq("email", email))
      .first();
    if (!user) {
      throw new ConvexError("No Lampstand account has that email. They need to sign up first.");
    }

    const roles = [...new Set(args.roles)];
    const existing = await ctx.db
      .query("studioMembers")
      .withIndex("by_userId", (q) => q.eq("userId", user._id))
      .unique();

    if (roles.length === 0) {
      if (existing) await ctx.db.delete(existing._id);
      return { userId: user._id, roles };
    }
    if (existing) {
      await ctx.db.patch(existing._id, { roles });
    } else {
      await ctx.db.insert("studioMembers", {
        userId: user._id,
        roles,
        addedBy: admin.userId,
        addedAt: Date.now(),
      });
    }
    return { userId: user._id, roles };
  },
});

/**
 * Admin: give a path to a writer. Creates one empty draft per day. If drafts
 * already exist (for example the writer left), still-unsubmitted drafts move to
 * the new writer; anything already in review stays with its original writer.
 */
export const assignPath = mutation({
  args: { pathId: v.id("paths"), writerId: v.id("users") },
  handler: async (ctx, args) => {
    const admin = await requireAdmin(ctx);
    const path = await ctx.db.get(args.pathId);
    if (!path) throw new ConvexError("Path not found");

    const writerMember = await ctx.db
      .query("studioMembers")
      .withIndex("by_userId", (q) => q.eq("userId", args.writerId))
      .unique();
    if (!writerMember?.roles.includes("writer")) {
      throw new ConvexError("That person does not have the writer role yet.");
    }

    const now = Date.now();
    let created = 0;
    let reassigned = 0;
    let untouched = 0;
    for (let day = 1; day <= path.totalDays; day++) {
      const existing = await ctx.db
        .query("studioDrafts")
        .withIndex("by_pathId_dayNumber", (q) => q.eq("pathId", args.pathId).eq("dayNumber", day))
        .first();
      if (!existing) {
        await ctx.db.insert("studioDrafts", {
          pathId: args.pathId,
          dayNumber: day,
          writerId: args.writerId,
          status: "drafting",
          reflectionQuestions: [],
          revision: 1,
          updatedAt: now,
          updatedBy: admin.userId,
        });
        created += 1;
      } else if (existing.status === "drafting" && existing.writerId !== args.writerId) {
        await ctx.db.patch(existing._id, { writerId: args.writerId, updatedAt: now });
        reassigned += 1;
      } else {
        untouched += 1;
      }
    }
    return { created, reassigned, untouched };
  },
});

// ── Mutations: writing and review ──────────────────────────────────────────

const fieldsValidator = v.object({
  title: v.optional(v.string()),
  scriptureReference: v.optional(v.string()),
  scriptureVerse: v.optional(v.string()),
  scriptureContext: v.optional(v.string()),
  insightText: v.optional(v.string()),
  applicationText: v.optional(v.string()),
  reflectionQuestions: v.optional(v.array(v.string())),
  guidedPrayer: v.optional(v.string()),
});

/** Save content. `baseRevision` must match, so nobody overwrites newer work. */
export const saveDraft = mutation({
  args: {
    draftId: v.id("studioDrafts"),
    baseRevision: v.number(),
    fields: fieldsValidator,
  },
  handler: async (ctx, args) => {
    const access = await requireStudioUser(ctx);
    const draft = await ctx.db.get(args.draftId);
    if (!draft || !canView(access, draft)) throw new ConvexError("Draft not found");
    if (!canEdit(access, draft)) throw new ConvexError("This draft cannot be edited right now.");
    if (draft.revision !== args.baseRevision) {
      throw new ConvexError("This draft was changed by someone else. Reload to see the latest version.");
    }

    const { reflectionQuestions, ...text } = args.fields;
    for (const value of Object.values(text)) {
      if (typeof value === "string" && value.length > MAX_FIELD_LENGTH) {
        throw new ConvexError("A field is too long to save.");
      }
    }
    if (reflectionQuestions) {
      if (reflectionQuestions.length > MAX_QUESTIONS) throw new ConvexError("Too many questions.");
      if (reflectionQuestions.some((q) => q.length > MAX_QUESTION_LENGTH)) {
        throw new ConvexError("A question is too long to save.");
      }
    }

    const revision = draft.revision + 1;
    await ctx.db.patch(draft._id, {
      ...text,
      ...(reflectionQuestions ? { reflectionQuestions } : {}),
      revision,
      updatedAt: Date.now(),
      updatedBy: access.userId,
    });
    return { revision };
  },
});

export const addComment = mutation({
  args: { draftId: v.id("studioDrafts"), body: v.string() },
  handler: async (ctx, args) => {
    const access = await requireStudioUser(ctx);
    const draft = await ctx.db.get(args.draftId);
    if (!draft || !canView(access, draft)) throw new ConvexError("Draft not found");
    const body = args.body.trim();
    if (!body) throw new ConvexError("Write a comment first.");
    if (body.length > MAX_COMMENT_LENGTH) throw new ConvexError("Comment is too long.");
    await ctx.db.insert("studioComments", {
      draftId: draft._id,
      authorId: access.userId,
      body,
      kind: "comment",
      createdAt: Date.now(),
    });
    return null;
  },
});

/** Move a draft to the next stage, send it back, approve it, or reopen it. */
export const transition = mutation({
  args: {
    draftId: v.id("studioDrafts"),
    action: v.union(
      v.literal("submit"),
      v.literal("send_to_theology"),
      v.literal("request_changes"),
      v.literal("approve"),
      v.literal("reopen"),
    ),
    comment: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const access = await requireStudioUser(ctx);
    const draft = await ctx.db.get(args.draftId);
    if (!draft || !canView(access, draft)) throw new ConvexError("Draft not found");

    const comment = args.comment?.trim() ?? "";
    if (comment.length > MAX_COMMENT_LENGTH) throw new ConvexError("Comment is too long.");
    let next: DraftStatus;
    let commentKind: "comment" | "changes_requested" | "approved" = "comment";

    switch (args.action) {
      case "submit": {
        if (draft.status !== "drafting") throw new ConvexError("Only a draft can be submitted.");
        if (!access.isAdmin && draft.writerId !== access.userId) {
          throw new ConvexError("Only the writer can submit this draft.");
        }
        const blocked = blockingMessage(toFields(draft));
        if (blocked) throw new ConvexError(`Fix these before submitting: ${blocked}`);
        next = "editing";
        break;
      }
      case "send_to_theology": {
        if (draft.status !== "editing") throw new ConvexError("This draft is not with the editor.");
        if (!hasRole(access, "editor")) throw new ConvexError("Only an editor can do this.");
        const blocked = blockingMessage(toFields(draft));
        if (blocked) throw new ConvexError(`Fix these first: ${blocked}`);
        next = "theology";
        break;
      }
      case "request_changes": {
        const allowed =
          (draft.status === "editing" && hasRole(access, "editor")) ||
          (draft.status === "theology" && hasRole(access, "theologian"));
        if (!allowed) throw new ConvexError("You cannot send this draft back right now.");
        if (!comment) throw new ConvexError("Say what needs to change.");
        next = "drafting";
        commentKind = "changes_requested";
        break;
      }
      case "approve": {
        if (draft.status !== "theology") throw new ConvexError("This draft is not in theological review.");
        if (!hasRole(access, "theologian")) throw new ConvexError("Only a theologian can approve.");
        const blocked = blockingMessage(toFields(draft));
        if (blocked) throw new ConvexError(`Fix these first: ${blocked}`);
        next = "approved";
        commentKind = "approved";
        break;
      }
      case "reopen": {
        if (!access.isAdmin) throw new ConvexError("Only an admin can reopen a draft.");
        if (draft.status !== "approved" && draft.status !== "published") {
          throw new ConvexError("Only approved or published drafts can be reopened.");
        }
        if (!comment) throw new ConvexError("Say why it is being reopened.");
        next = "drafting";
        commentKind = "changes_requested";
        break;
      }
    }

    await snapshot(ctx, draft, args.action, access.userId);
    await ctx.db.patch(draft._id, {
      status: next,
      updatedAt: Date.now(),
      updatedBy: access.userId,
    });
    if (comment) {
      await ctx.db.insert("studioComments", {
        draftId: draft._id,
        authorId: access.userId,
        body: comment,
        kind: commentKind,
        createdAt: Date.now(),
      });
    }
    return { status: next };
  },
});

/**
 * Admin: copy an approved draft into `sessions`, the table the app reads.
 * If that day already has content (for example the live Path 1), the caller
 * must pass `overwrite: true`, so live content is never replaced by accident.
 * Publishing never changes whether a path is live; that stays a separate,
 * deliberate decision.
 */
export const publish = mutation({
  args: { draftId: v.id("studioDrafts"), overwrite: v.optional(v.boolean()) },
  handler: async (ctx, args) => {
    const access = await requireAdmin(ctx);
    const draft = await ctx.db.get(args.draftId);
    if (!draft) throw new ConvexError("Draft not found");
    if (draft.status !== "approved") throw new ConvexError("Only approved drafts can be published.");

    const fields = toFields(draft);
    const blocked = blockingMessage(fields);
    if (blocked) throw new ConvexError(`Cannot publish: ${blocked}`);

    const content = {
      title: fields.title.trim(),
      scriptureReference: fields.scriptureReference.trim(),
      scriptureVerse: fields.scriptureVerse.trim(),
      scriptureContext: fields.scriptureContext.trim(),
      insightText: fields.insightText.trim(),
      applicationText: fields.applicationText.trim(),
      reflectionQuestions: fields.reflectionQuestions.map((q) => q.trim()).filter(Boolean),
      guidedPrayer: fields.guidedPrayer.trim(),
    };

    const existing = await ctx.db
      .query("sessions")
      .withIndex("by_pathId_dayNumber", (q) =>
        q.eq("pathId", draft.pathId).eq("dayNumber", draft.dayNumber),
      )
      .first();

    let sessionId: Id<"sessions">;
    if (existing) {
      const hasContent = Boolean(existing.scriptureReference || existing.insightText);
      if (hasContent && !args.overwrite) {
        throw new ConvexError(
          "SESSION_EXISTS: this day already has content that users may be reading. Confirm to replace it.",
        );
      }
      await ctx.db.patch(existing._id, content);
      sessionId = existing._id;
    } else {
      sessionId = await ctx.db.insert("sessions", {
        pathId: draft.pathId,
        dayNumber: draft.dayNumber,
        ...content,
      });
    }

    await snapshot(ctx, draft, "publish", access.userId);
    await ctx.db.patch(draft._id, {
      status: "published",
      publishedAt: Date.now(),
      publishedSessionId: sessionId,
      updatedAt: Date.now(),
      updatedBy: access.userId,
    });
    return { sessionId };
  },
});
