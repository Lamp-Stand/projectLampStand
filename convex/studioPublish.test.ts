/// <reference types="vite/client" />

import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { convexTest } from "convex-test";
import schema from "./schema";

const modules = import.meta.glob("./**/*.ts");
const SECRET = "test-only-secret-".padEnd(40, "x");

beforeEach(() => {
  vi.stubEnv("STUDIO_PUBLISH_SECRET", SECRET);
});
afterEach(() => {
  vi.unstubAllEnvs();
});

const session = {
  pathTitle: "Trust in Uncertainty",
  dayNumber: 1,
  title: "When the way is unclear",
  scriptureReference: "Proverbs 3:5-6, NKJV",
  scriptureVerse: "Verse text",
  scriptureContext: "Context",
  insightText: "Insight",
  applicationText: "Application",
  reflectionQuestions: ["First?", "Second?"],
  guidedPrayer: "Prayer",
};

async function setup() {
  const t = convexTest(schema, modules);
  const pathId = await t.run((ctx) =>
    ctx.db.insert("paths", {
      title: session.pathTitle,
      description: "d",
      isLive: false,
      totalDays: 7,
      category: "Faith & Doubt",
    }),
  );
  const publish = (body: unknown, secret: string = SECRET) =>
    t.fetch("/studio/publish", {
      method: "POST",
      headers: { Authorization: `Bearer ${secret}` },
      body: typeof body === "string" ? body : JSON.stringify(body),
    });
  const sessions = () => t.run((ctx) => ctx.db.query("sessions").take(10));
  return { t, pathId, publish, sessions };
}

test("is switched off while no secret is set", async () => {
  vi.stubEnv("STUDIO_PUBLISH_SECRET", "");
  const { publish, sessions } = await setup();

  expect((await publish(session, "")).status).toBe(503);
  expect(await sessions()).toHaveLength(0);
});

test("rejects a missing or wrong secret on both routes", async () => {
  const { t, publish, sessions } = await setup();

  expect((await publish(session, "wrong")).status).toBe(401);
  expect((await t.fetch("/studio/paths", { method: "GET" })).status).toBe(401);
  expect(await sessions()).toHaveLength(0);
});

test("creates a session without making the path live", async () => {
  const { t, pathId, publish, sessions } = await setup();

  const response = await publish(session);

  expect(response.status).toBe(200);
  expect(await response.json()).toMatchObject({ status: "created" });
  expect(await sessions()).toMatchObject([{ pathId, dayNumber: 1, title: session.title }]);
  expect((await t.run((ctx) => ctx.db.get(pathId)))?.isLive).toBe(false);
});

test("fills a placeholder day without asking to overwrite", async () => {
  const { t, pathId, publish } = await setup();
  await t.run((ctx) => ctx.db.insert("sessions", { pathId, dayNumber: 1, title: "Day 1" }));

  const response = await publish(session);

  expect(response.status).toBe(200);
  expect(await response.json()).toMatchObject({ status: "updated" });
});

test("only replaces written content when overwrite is true, and returns the old copy", async () => {
  const { publish, sessions } = await setup();
  await publish(session);
  const revised = { ...session, insightText: "Revised insight" };

  expect((await publish(revised)).status).toBe(409);
  expect((await sessions())[0].insightText).toBe("Insight");

  const response = await publish({ ...revised, overwrite: true });
  expect(await response.json()).toMatchObject({
    status: "updated",
    previous: { insightText: "Insight" },
  });
  expect((await sessions())[0].insightText).toBe("Revised insight");
});

test("treats a repeat of the same content as unchanged", async () => {
  const { publish, sessions } = await setup();
  await publish(session);

  const response = await publish(session);

  expect(await response.json()).toMatchObject({ status: "unchanged" });
  expect(await sessions()).toHaveLength(1);
});

test("rejects bad input without writing anything", async () => {
  const { publish, sessions } = await setup();

  expect((await publish("not json")).status).toBe(400);
  expect((await publish({ ...session, guidedPrayer: "  " })).status).toBe(400);
  expect((await publish({ ...session, reflectionQuestions: ["One?"] })).status).toBe(400);
  expect((await publish({ ...session, isLive: true })).status).toBe(400);
  expect((await publish({ ...session, dayNumber: 8 })).status).toBe(400);
  expect((await publish({ ...session, pathTitle: "No such path" })).status).toBe(404);
  expect(await sessions()).toHaveLength(0);
});

test("lists paths and which days already have content", async () => {
  const { t, publish } = await setup();
  await publish(session);

  const response = await t.fetch("/studio/paths", {
    method: "GET",
    headers: { Authorization: `Bearer ${SECRET}` },
  });

  expect(await response.json()).toMatchObject({
    paths: [{ title: session.pathTitle, totalDays: 7, daysWithContent: [1] }],
  });
});
