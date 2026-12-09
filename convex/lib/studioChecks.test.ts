import { describe, expect, test } from "vitest";
import {
  EMPTY_FIELDS,
  countWords,
  hasBlockingIssues,
  runChecks,
  type SessionFields,
} from "./studioChecks";

function words(n: number): string {
  return Array.from({ length: n }, (_, i) => `word${String.fromCharCode(97 + (i % 26))}`).join(" ");
}

const GOOD: SessionFields = {
  title: "Naming the Struggle",
  scriptureReference: "Proverbs 3:5–6, NKJV",
  scriptureVerse: "Trust in the Lord with all your heart.",
  scriptureContext: words(100),
  insightText: words(100),
  applicationText: words(75),
  reflectionQuestions: [
    "What area of your life feels most uncertain right now?",
    "Where do you reach for control first?",
  ],
  guidedPrayer: words(50),
};

const codes = (fields: SessionFields) => runChecks(fields).map((i) => `${i.section}:${i.code}`);

describe("countWords", () => {
  test("counts words and ignores extra whitespace", () => {
    expect(countWords("")).toBe(0);
    expect(countWords("   ")).toBe(0);
    expect(countWords("one two\nthree   four")).toBe(4);
  });
});

describe("runChecks", () => {
  test("a complete, in-range session has no issues", () => {
    expect(runChecks(GOOD)).toEqual([]);
  });

  test("an empty session reports every required field as an error", () => {
    const issues = runChecks(EMPTY_FIELDS);
    expect(hasBlockingIssues(issues)).toBe(true);
    const missing = issues.filter((i) => i.code === "missing").map((i) => i.section);
    expect(missing).toEqual(
      expect.arrayContaining([
        "title",
        "scriptureReference",
        "scriptureVerse",
        "scriptureContext",
        "insightText",
        "applicationText",
        "guidedPrayer",
      ]),
    );
    expect(codes(EMPTY_FIELDS)).toContain("reflectionQuestions:too_few_questions");
  });

  test("word range problems are warnings, not blockers", () => {
    const issues = runChecks({ ...GOOD, scriptureContext: words(60), guidedPrayer: words(90) });
    expect(issues.map((i) => i.code)).toEqual(["too_short", "too_long"]);
    expect(hasBlockingIssues(issues)).toBe(false);
  });

  test("boundaries of the range are accepted", () => {
    expect(runChecks({ ...GOOD, scriptureContext: words(80), insightText: words(120) })).toEqual([]);
  });

  test("flags exclamation marks in prose but not in scripture text", () => {
    expect(codes({ ...GOOD, scriptureVerse: "Be strong and courageous!" })).toEqual([]);
    expect(codes({ ...GOOD, insightText: `${words(99)} amazing!` })).toContain("insightText:exclamation");
  });

  test("flags urgency, guilt and over-promising language", () => {
    const urgent = codes({ ...GOOD, applicationText: `${words(70)} Don’t miss this.` });
    expect(urgent).toContain("applicationText:urgency");

    const guilt = codes({ ...GOOD, applicationText: `${words(70)} You should have prayed more.` });
    expect(guilt).toContain("applicationText:guilt");

    const promise = codes({ ...GOOD, insightText: `${words(90)} Name it and claim it today.` });
    expect(promise).toContain("insightText:overpromise");
  });

  test("checks question count and punctuation", () => {
    expect(codes({ ...GOOD, reflectionQuestions: ["Only one question?"] })).toContain(
      "reflectionQuestions:too_few_questions",
    );
    expect(
      codes({ ...GOOD, reflectionQuestions: ["One?", "Two?", "Three?", "Four?"] }),
    ).toContain("reflectionQuestions:too_many_questions");
    expect(codes({ ...GOOD, reflectionQuestions: ["A statement.", "A question?"] })).toContain(
      "reflectionQuestions:question_mark",
    );
  });

  test("blank questions do not count toward the minimum", () => {
    expect(codes({ ...GOOD, reflectionQuestions: ["Real question?", "   "] })).toContain(
      "reflectionQuestions:too_few_questions",
    );
  });

  test("requires the translation on the reference", () => {
    expect(codes({ ...GOOD, scriptureReference: "Proverbs 3:5–6" })).toContain(
      "scriptureReference:translation",
    );
  });

  test("catches simple typing slips", () => {
    expect(codes({ ...GOOD, guidedPrayer: `${words(48)} the the` })).toContain(
      "guidedPrayer:repeated_word",
    );
    expect(codes({ ...GOOD, guidedPrayer: `${words(48)}  extra` })).toContain(
      "guidedPrayer:double_space",
    );
    expect(codes({ ...GOOD, guidedPrayer: `${words(47)} end.Next start` })).toContain(
      "guidedPrayer:missing_space_after_period",
    );
  });
});
