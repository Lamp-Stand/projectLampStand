import { defineSchema, defineTable } from "convex/server";
import { authTables } from "@convex-dev/auth/server";
import { v } from "convex/values";

export default defineSchema({
  // Convex Auth tables (authSessions, authAccounts, authVerificationCodes, etc.)
  ...authTables,

  // Extended users table — adds profile fields on top of auth defaults
  users: defineTable({
    // Convex Auth populates these automatically
    email: v.optional(v.string()),
    emailVerificationTime: v.optional(v.number()),
    image: v.optional(v.string()),
    name: v.optional(v.string()),
    isAnonymous: v.optional(v.boolean()),

    // Profile fields filled in during onboarding step 3
    firstName: v.optional(v.string()),
    lastName: v.optional(v.string()),
    phoneNumber: v.optional(v.string()),
  })
    .index("email", ["email"]),
});
