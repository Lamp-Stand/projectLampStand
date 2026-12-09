// Publishing endpoint for Lampstand Studio, which lives in its own codebase and
// database. Studio's server sends approved session content here; nothing else
// about the app is reachable through these routes.
//
// Both routes require `Authorization: Bearer <STUDIO_PUBLISH_SECRET>`. While
// that environment variable is unset, publishing is switched off.

import { v } from "convex/values";
import { internal } from "./_generated/api";
import { httpAction, internalMutation, internalQuery } from "./_generated/server";

const MIN_SECRET_LENGTH = 32;
const MAX_BODY_CHARS = 50_000;

const TEXT_LIMITS = {
  title: 200,
  scriptureReference: 200,
  scriptureVerse: 3000,
  scriptureContext: 5000,
  insightText: 5000,
  applicationText: 5000,
  guidedPrayer: 5000,
} as const;
const QUESTION_LIMITS = { min: 2, max: 5, chars: 500 } as const;

type TextField = keyof typeof TEXT_LIMITS;
type Content = Record<TextField, string> & { reflectionQuestions: string[] };

const contentValidator = v.object({
  title: v.string(),
  scriptureReference: v.string(),
  scriptureVerse: v.string(),
  scriptureContext: v.string(),
  insightText: v.string(),
  applicationText: v.string(),
  reflectionQuestions: v.array(v.string()),
  guidedPrayer: v.string(),
});

export const listPaths = internalQuery({
  args: {},
  handler: async (ctx) => {
    const paths = await ctx.db.query("paths").take(200);
    return await Promise.all(
      paths.map(async (path) => {
        const sessions = await ctx.db
          .query("sessions")
          .withIndex("by_pathId", (q) => q.eq("pathId", path._id))
          .take(100);
        return {
          title: path.title,
          category: path.category,
          totalDays: path.totalDays,
          isLive: path.isLive,
          daysWithContent: sessions
            .filter((s) => s.scriptureReference || s.insightText)
            .map((s) => s.dayNumber)
            .sort((a, b) => a - b),
        };
      }),
    );
  },
});

export const upsertSession = internalMutation({
  args: {
    pathTitle: v.string(),
    dayNumber: v.number(),
    content: contentValidator,
    overwrite: v.boolean(),
  },
  handler: async (ctx, args) => {
    // Paths are matched by title because Studio's database has its own IDs.
    const matches = (await ctx.db.query("paths").take(200)).filter(
      (p) => p.title === args.pathTitle,
    );
    if (matches.length === 0) return { status: "path_not_found" as const };
    if (matches.length > 1) return { status: "path_ambiguous" as const };
    const path = matches[0];
    if (args.dayNumber > path.totalDays) {
      return { status: "day_out_of_range" as const, totalDays: path.totalDays };
    }

    const existing = await ctx.db
      .query("sessions")
      .withIndex("by_pathId_dayNumber", (q) =>
        q.eq("pathId", path._id).eq("dayNumber", args.dayNumber),
      )
      .first();

    if (!existing) {
      const sessionId = await ctx.db.insert("sessions", {
        pathId: path._id,
        dayNumber: args.dayNumber,
        ...args.content,
      });
      return { status: "created" as const, sessionId };
    }

    const previous = {
      title: existing.title,
      scriptureReference: existing.scriptureReference ?? "",
      scriptureVerse: existing.scriptureVerse ?? "",
      scriptureContext: existing.scriptureContext ?? "",
      insightText: existing.insightText ?? "",
      applicationText: existing.applicationText ?? "",
      reflectionQuestions: existing.reflectionQuestions ?? [],
      guidedPrayer: existing.guidedPrayer ?? "",
    };
    // A day that only has a placeholder title can be filled without asking.
    const hasContent = Object.entries(previous).some(
      ([key, value]) => key !== "title" && value.length > 0,
    );
    const unchanged = (Object.keys(previous) as (keyof Content)[]).every(
      (key) => JSON.stringify(previous[key]) === JSON.stringify(args.content[key]),
    );

    if (unchanged) return { status: "unchanged" as const, sessionId: existing._id };
    if (hasContent && !args.overwrite) return { status: "session_exists" as const };

    await ctx.db.patch(existing._id, args.content);
    // `previous` is returned so Studio can keep a copy and restore it.
    return {
      status: "updated" as const,
      sessionId: existing._id,
      ...(hasContent ? { previous } : {}),
    };
  },
});

function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

async function sha256(value: string) {
  return new Uint8Array(
    await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)),
  );
}

/** Returns an error response, or null when the caller holds the secret. */
async function rejectUnauthorized(req: Request): Promise<Response | null> {
  const secret = process.env.STUDIO_PUBLISH_SECRET;
  if (!secret || secret.length < MIN_SECRET_LENGTH) {
    return json(503, { error: "publishing_not_configured" });
  }
  const header = req.headers.get("Authorization") ?? "";
  const given = header.startsWith("Bearer ") ? header.slice("Bearer ".length) : "";
  // Compare fixed-length digests so timing does not reveal the secret.
  const [a, b] = await Promise.all([sha256(given), sha256(secret)]);
  let difference = 0;
  for (let i = 0; i < a.length; i++) difference |= a[i] ^ b[i];
  return difference === 0 ? null : json(401, { error: "unauthorized" });
}

type ParsedRequest = {
  pathTitle: string;
  dayNumber: number;
  content: Content;
  overwrite: boolean;
};

function parseRequest(raw: unknown): ParsedRequest | { problems: string[] } {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    return { problems: ["Body must be a JSON object."] };
  }
  const input = raw as Record<string, unknown>;
  const problems: string[] = [];

  const allowed = new Set([
    "pathTitle",
    "dayNumber",
    "overwrite",
    "reflectionQuestions",
    ...Object.keys(TEXT_LIMITS),
  ]);
  for (const key of Object.keys(input)) {
    if (!allowed.has(key)) problems.push(`Unknown field "${key}".`);
  }

  const text = (key: string, limit: number) => {
    const value = input[key];
    const trimmed = typeof value === "string" ? value.trim() : "";
    if (!trimmed) problems.push(`"${key}" is required.`);
    else if (trimmed.length > limit) problems.push(`"${key}" is over ${limit} characters.`);
    return trimmed;
  };

  const pathTitle = text("pathTitle", 200);
  const content = {} as Content;
  for (const [key, limit] of Object.entries(TEXT_LIMITS)) {
    content[key as TextField] = text(key, limit);
  }

  const questions = input.reflectionQuestions;
  content.reflectionQuestions = [];
  if (!Array.isArray(questions) || !questions.every((q) => typeof q === "string")) {
    problems.push('"reflectionQuestions" must be a list of strings.');
  } else {
    content.reflectionQuestions = (questions as string[]).map((q) => q.trim()).filter(Boolean);
    const count = content.reflectionQuestions.length;
    if (count < QUESTION_LIMITS.min || count > QUESTION_LIMITS.max) {
      problems.push(
        `"reflectionQuestions" needs ${QUESTION_LIMITS.min}-${QUESTION_LIMITS.max} entries.`,
      );
    }
    if (content.reflectionQuestions.some((q) => q.length > QUESTION_LIMITS.chars)) {
      problems.push(`Each question must be at most ${QUESTION_LIMITS.chars} characters.`);
    }
  }

  const dayNumber = input.dayNumber;
  if (typeof dayNumber !== "number" || !Number.isInteger(dayNumber) || dayNumber < 1) {
    problems.push('"dayNumber" must be a whole number from 1.');
  }
  if (input.overwrite !== undefined && typeof input.overwrite !== "boolean") {
    problems.push('"overwrite" must be true or false.');
  }

  if (problems.length > 0) return { problems };
  return {
    pathTitle,
    dayNumber: dayNumber as number,
    content,
    overwrite: input.overwrite === true,
  };
}

export const getPaths = httpAction(async (ctx, req) => {
  const rejected = await rejectUnauthorized(req);
  if (rejected) return rejected;
  return json(200, { paths: await ctx.runQuery(internal.studioPublish.listPaths, {}) });
});

export const publishSession = httpAction(async (ctx, req) => {
  const rejected = await rejectUnauthorized(req);
  if (rejected) return rejected;

  const text = await req.text();
  if (text.length > MAX_BODY_CHARS) return json(413, { error: "body_too_large" });
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return json(400, { error: "invalid_json" });
  }
  const parsed = parseRequest(raw);
  if ("problems" in parsed) {
    return json(400, { error: "invalid_content", problems: parsed.problems });
  }

  const result = await ctx.runMutation(internal.studioPublish.upsertSession, parsed);
  switch (result.status) {
    case "path_not_found":
      return json(404, { error: result.status });
    case "day_out_of_range":
      return json(400, { error: result.status, totalDays: result.totalDays });
    case "path_ambiguous":
    case "session_exists":
      return json(409, { error: result.status });
    default:
      return json(200, result);
  }
});
