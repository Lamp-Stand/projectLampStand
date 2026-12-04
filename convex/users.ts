import { getAuthUserId } from "@convex-dev/auth/server";
import { internalMutation, mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { internal } from "./_generated/api";
import { MutationCtx, QueryCtx } from "./_generated/server";

type AdminCtx = QueryCtx | MutationCtx;

async function requireAdmin(ctx: AdminCtx) {
  const userId = await getAuthUserId(ctx);
  if (!userId) throw new Error("Not authenticated");
  const user = await ctx.db.get(userId);
  if (!user || user.role !== "admin") {
    throw new Error("Forbidden: admin access required");
  }
  return userId;
}

const VALID_SPIRITUAL_SEASONS = [
  "uncertain_future",
  "pressure_stress",
  "struggling_to_trust",
  "waiting",
  "distant_from_god",
  "none",
] as const;

/**
 * Returns the current authenticated user's full profile.
 * Used by the onboarding page to check hasCompletedOnboarding
 * and by the dashboard header to show "Hi, {firstName}".
 */
export const me = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;
    return await ctx.db.get(userId);
  },
});

/**
 * Saves first name, last name, and optional phone number.
 * Called from /onboarding step 1 (profile form).
 * Does NOT set hasCompletedOnboarding — that happens in completeOnboarding.
 */
export const updateProfile = mutation({
  args: {
    firstName: v.string(),
    lastName: v.string(),
    phoneNumber: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    await ctx.db.patch(userId, {
      firstName: args.firstName,
      lastName: args.lastName,
      phoneNumber: args.phoneNumber,
    });
  },
});

/**
 * Records the user's spiritual season and marks onboarding complete.
 * Called from /onboarding step 2 (spiritual season selector).
 *
 * Idempotent: if onboarding is already complete, returns success without
 * overwriting the existing spiritualSeason value.
 */
export const completeOnboarding = mutation({
  args: {
    spiritualSeason: v.string(),
    studyTimePreference: v.optional(v.string()),
    contactPreference: v.optional(v.string()),
    phoneNumber: v.optional(v.string()),
    timezone: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    if (!VALID_SPIRITUAL_SEASONS.includes(args.spiritualSeason as typeof VALID_SPIRITUAL_SEASONS[number])) {
      throw new Error("INVALID_SEASON_VALUE");
    }

    const user = await ctx.db.get(userId);
    if (!user) throw new Error("User not found");

    // Idempotency: never overwrite an already-completed onboarding
    if (user.hasCompletedOnboarding === true) {
      return {
        success: true,
        spiritualSeason: user.spiritualSeason,
        studyTimePreference: user.studyTimePreference,
        contactPreference: user.contactPreference,
      };
    }

    await ctx.db.patch(userId, {
      spiritualSeason: args.spiritualSeason,
      studyTimePreference: args.studyTimePreference ?? "morning",
      contactPreference: args.contactPreference ?? "email",
      phoneNumber: args.phoneNumber,
      timezone: args.timezone ?? "UTC",
      hasCompletedOnboarding: true,
    });

    // Schedule welcome email to run immediately in the background
    await ctx.scheduler.runAfter(0, internal.reminders.sendWelcomeEmail, {
      userId,
    });

    return {
      success: true,
      spiritualSeason: args.spiritualSeason,
      studyTimePreference: args.studyTimePreference ?? "morning",
      contactPreference: args.contactPreference ?? "email",
    };
  },
});

/**
 * Updates user's reminder preferences from the profile page.
 */
export const updateNotificationPreferences = mutation({
  args: {
    studyTimePreference: v.string(),
    contactPreference: v.string(),
    phoneNumber: v.optional(v.string()),
    timezone: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    await ctx.db.patch(userId, {
      studyTimePreference: args.studyTimePreference,
      contactPreference: args.contactPreference,
      phoneNumber: args.phoneNumber,
      timezone: args.timezone,
    });
  },
});

/**
 * Deletes duplicate entries in the authVerificationCodes table for the active dev bypass code.
 * Prevents Convex Auth unique() query check from crashing during dev login.
 * Internal only — run via: npx convex run users:cleanupDevBypassCodes
 */
export const cleanupDevBypassCodes = internalMutation({
  args: {},
  handler: async (ctx) => {
    const bypassCode = process.env.AUTH_DEV_BYPASS_CODE;
    if (!bypassCode) return;

    // Hash the bypass code using SHA-256 to match the database representation
    const encoder = new TextEncoder();
    const data = encoder.encode(bypassCode);
    const hashBuffer = await crypto.subtle.digest("SHA-256", data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashedCode = hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");

    const duplicates = await ctx.db
      .query("authVerificationCodes")
      .withIndex("code", (q) => q.eq("code", hashedCode))
      .collect();

    for (const doc of duplicates) {
      await ctx.db.delete(doc._id);
    }
  },
});

/**
 * Resets a specific user's study journey by wiping all their path progress,
 * session completions, session pulses, and path debriefs.
 * Does NOT touch onboarding, profile, or auth sessions.
 * Intended for the mobile app to restart a single user's study journey from scratch.
 * Users may reset their own journey; admins may reset anyone's.
 */
export const resetUserJourney = mutation({
  args: {
    userId: v.id("users"),
  },
  handler: async (ctx, args) => {
    const callerId = await getAuthUserId(ctx);
    if (!callerId) throw new Error("Not authenticated");
    if (callerId !== args.userId) await requireAdmin(ctx);
    const user = await ctx.db.get(args.userId);
    if (!user) throw new Error("User not found");

    // 1. Delete all userPaths records (path progress)
    const userPaths = await ctx.db
      .query("userPaths")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .collect();
    for (const record of userPaths) {
      await ctx.db.delete(record._id);
    }

    // 2. Delete all userSessionCompletions (completed session log)
    const completions = await ctx.db
      .query("userSessionCompletions")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .collect();
    for (const record of completions) {
      await ctx.db.delete(record._id);
    }

    // 3. Delete all sessionPulses (per-session feedback)
    const pulses = await ctx.db
      .query("sessionPulses")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .collect();
    for (const record of pulses) {
      await ctx.db.delete(record._id);
    }

    // 4. Delete all pathDebriefs (end-of-path reflections)
    const debriefs = await ctx.db
      .query("pathDebriefs")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .collect();
    for (const record of debriefs) {
      await ctx.db.delete(record._id);
    }

    console.log(
      `[resetUserJourney] Cleared journey for user ${args.userId}: ` +
      `${userPaths.length} paths, ${completions.length} completions, ` +
      `${pulses.length} pulses, ${debriefs.length} debriefs.`
    );

    return {
      pathsCleared: userPaths.length,
      completionsCleared: completions.length,
      pulsesCleared: pulses.length,
      debriefsCleared: debriefs.length,
    };
  },
});

/**
 * Resets the session for a specific user by deleting their active sessions
 * and refresh tokens. Does NOT touch onboarding state.
 * Intended for the mobile app to force a clean re-login for a single user.
 */
export const resetUserSession = mutation({
  args: {
    userId: v.id("users"),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    // Delete all active sessions belonging to this user
    const sessions = await ctx.db
      .query("authSessions")
      .filter((q) => q.eq(q.field("userId"), args.userId))
      .collect();

    let sessionCount = 0;
    for (const session of sessions) {
      // Also delete all refresh tokens tied to each session
      const refreshTokens = await ctx.db
        .query("authRefreshTokens")
        .filter((q) => q.eq(q.field("sessionId"), session._id))
        .collect();

      for (const token of refreshTokens) {
        await ctx.db.delete(token._id);
      }

      await ctx.db.delete(session._id);
      sessionCount++;
    }

    console.log(
      `[resetUserSession] Invalidated ${sessionCount} session(s) for user ${args.userId}.`
    );

    return {
      sessionsInvalidated: sessionCount,
    };
  },
});

/**
 * One-off migration mutation to force all users to sign in again
 * and re-complete onboarding preferences.
 * Internal only — run via: npx convex run users:resetAllUsersOnboardingAndSessions
 */
export const resetAllUsersOnboardingAndSessions = internalMutation({
  args: {},
  handler: async (ctx) => {
    // 1. Reset onboarding flag for all users
    const users = await ctx.db.query("users").collect();
    let userCount = 0;
    for (const user of users) {
      if (user.isAnonymous) continue;
      await ctx.db.patch(user._id, {
        hasCompletedOnboarding: false,
      });
      userCount++;
    }

    // 2. Invalidate all active user sessions
    const sessions = await ctx.db.query("authSessions").collect();
    let sessionCount = 0;
    for (const session of sessions) {
      await ctx.db.delete(session._id);
      sessionCount++;
    }

    // 3. Clear all refresh tokens
    const refreshTokens = await ctx.db.query("authRefreshTokens").collect();
    let tokenCount = 0;
    for (const token of refreshTokens) {
      await ctx.db.delete(token._id);
      tokenCount++;
    }

    console.log(`[Migration] Reset onboarding for ${userCount} users. Invalidated ${sessionCount} sessions and ${tokenCount} refresh tokens.`);
    return {
      usersReset: userCount,
      sessionsInvalidated: sessionCount,
      tokensCleared: tokenCount,
    };
  },
});

