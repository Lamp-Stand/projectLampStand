/// <reference types="vite/client" />

import { expect, test } from "vitest";
import { convexTest } from "convex-test";
import { api } from "./_generated/api";
import schema from "./schema";

const modules = import.meta.glob("./**/*.ts");

async function createUser(t: ReturnType<typeof convexTest>, role?: "admin") {
  return await t.run(async (ctx) => {
    return await ctx.db.insert("users", role ? { role } : {});
  });
}

const as = (t: ReturnType<typeof convexTest>, userId: string) =>
  t.withIdentity({ subject: `${userId}|session` });

test("rejects unauthenticated journey resets", async () => {
  const t = convexTest(schema, modules);
  const userId = await createUser(t);

  await expect(t.mutation(api.users.resetUserJourney, { userId })).rejects.toThrow(
    "Not authenticated",
  );
});

test("lets users reset their own journey", async () => {
  const t = convexTest(schema, modules);
  const userId = await createUser(t);

  await expect(
    as(t, userId).mutation(api.users.resetUserJourney, { userId }),
  ).resolves.toMatchObject({ pathsCleared: 0 });
});

test("stops users resetting someone else's journey", async () => {
  const t = convexTest(schema, modules);
  const callerId = await createUser(t);
  const targetId = await createUser(t);

  await expect(
    as(t, callerId).mutation(api.users.resetUserJourney, { userId: targetId }),
  ).rejects.toThrow("Forbidden: admin access required");
});

test("lets admins reset anyone's journey", async () => {
  const t = convexTest(schema, modules);
  const adminId = await createUser(t, "admin");
  const targetId = await createUser(t);

  await expect(
    as(t, adminId).mutation(api.users.resetUserJourney, { userId: targetId }),
  ).resolves.toMatchObject({ pathsCleared: 0 });
});

test("keeps session resets admin-only", async () => {
  const t = convexTest(schema, modules);
  const userId = await createUser(t);

  await expect(
    as(t, userId).mutation(api.users.resetUserSession, { userId }),
  ).rejects.toThrow("Forbidden: admin access required");
});
