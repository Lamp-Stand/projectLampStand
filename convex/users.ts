import { getAuthUserId } from "@convex-dev/auth/server";
import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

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
      return { success: true, spiritualSeason: user.spiritualSeason };
    }

    await ctx.db.patch(userId, {
      spiritualSeason: args.spiritualSeason,
      hasCompletedOnboarding: true,
    });

    return { success: true, spiritualSeason: args.spiritualSeason };
  },
});

/**
 * Deletes duplicate entries in the authVerificationCodes table for the active dev bypass code.
 * Prevents Convex Auth unique() query check from crashing during dev login.
 */
export const cleanupDevBypassCodes = mutation({
  args: {},
  handler: async (ctx) => {
    const bypassCode = process.env.AUTH_DEV_BYPASS_CODE;
    if (!bypassCode) return;

    const duplicates = await ctx.db
      .query("authVerificationCodes")
      .withIndex("code", (q) => q.eq("code", bypassCode))
      .collect();

    for (const doc of duplicates) {
      await ctx.db.delete(doc._id);
    }
  },
});

