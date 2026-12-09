// Lampstand Studio — content checks.
//
// Pure TypeScript with no Convex or React imports, so the exact same rules run
// in the writer's browser (live feedback) and on the server (before a draft can
// move forward or be published). Rules come from the Lampstand Content
// Playbook: session structure, word ranges, voice and theological boundaries.

export type SessionFields = {
  title: string;
  scriptureReference: string;
  scriptureVerse: string;
  scriptureContext: string; // "Context"
  insightText: string; // "Character of God"
  applicationText: string; // "Personal Application"
  reflectionQuestions: string[]; // "Formation Questions"
  guidedPrayer: string;
};

export type SectionKey =
  | "title"
  | "scriptureReference"
  | "scriptureVerse"
  | "scriptureContext"
  | "insightText"
  | "applicationText"
  | "reflectionQuestions"
  | "guidedPrayer";

// "error"   = blocks submitting the draft for editing (missing or broken).
// "warning" = visible to writer, editor and theologian, but does not block.
export type CheckSeverity = "error" | "warning";

export type CheckIssue = {
  section: SectionKey;
  severity: CheckSeverity;
  code: string;
  message: string;
};

export const WORD_RANGES = {
  scriptureContext: { min: 80, max: 120 },
  insightText: { min: 80, max: 120 },
  applicationText: { min: 60, max: 90 },
  guidedPrayer: { min: 40, max: 60 },
} as const;

export const QUESTION_RANGE = { min: 2, max: 3 } as const;

export const EMPTY_FIELDS: SessionFields = {
  title: "",
  scriptureReference: "",
  scriptureVerse: "",
  scriptureContext: "",
  insightText: "",
  applicationText: "",
  reflectionQuestions: [],
  guidedPrayer: "",
};

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

// ── Voice and boundary phrase lists ────────────────────────────────────────
// Each entry is matched case-insensitively as a whole phrase. Lists are
// deliberately short and specific: a flag should be worth the writer's time.

const URGENCY_PHRASES = [
  "don't miss",
  "do not miss",
  "last chance",
  "hurry",
  "right now or",
  "before it's too late",
  "falling behind",
  "you're behind",
  "don't wait",
];

const GUILT_PHRASES = [
  "you should have",
  "you failed",
  "shame on you",
  "you ought to be ashamed",
  "what's wrong with you",
  "you haven't been trying",
];

// Promises God has not made, or outcomes presented as guaranteed.
const OVERPROMISE_PHRASES = [
  "name it and claim it",
  "claim your breakthrough",
  "claim your blessing",
  "god will make you rich",
  "god will make you wealthy",
  "guaranteed blessing",
  "guaranteed breakthrough",
  "god will never let anything bad happen",
  "you will never suffer",
  "if you have enough faith, god will",
  "god always gives you what you ask",
  "your pain is a sign of weak faith",
];

function findPhrases(text: string, phrases: readonly string[]): string[] {
  const lower = text.toLowerCase().replace(/[’‘]/g, "'");
  return phrases.filter((phrase) => lower.includes(phrase));
}

// Prose sections get the voice rules. Scripture text itself is never flagged,
// because a verse may legitimately contain an exclamation mark.
const PROSE_SECTIONS = [
  "scriptureContext",
  "insightText",
  "applicationText",
  "guidedPrayer",
] as const;

function proseOf(fields: SessionFields, section: SectionKey): string {
  if (section === "reflectionQuestions") return fields.reflectionQuestions.join("\n");
  return fields[section];
}

function checkWordRange(
  fields: SessionFields,
  section: keyof typeof WORD_RANGES,
  label: string,
  issues: CheckIssue[],
) {
  const text = fields[section];
  if (!text.trim()) return; // reported as missing elsewhere
  const words = countWords(text);
  const { min, max } = WORD_RANGES[section];
  if (words < min) {
    issues.push({
      section,
      severity: "warning",
      code: "too_short",
      message: `${label} is ${words} words. Aim for ${min}–${max}.`,
    });
  } else if (words > max) {
    issues.push({
      section,
      severity: "warning",
      code: "too_long",
      message: `${label} is ${words} words. Aim for ${min}–${max}.`,
    });
  }
}

function checkMechanics(
  fields: SessionFields,
  section: SectionKey,
  label: string,
  issues: CheckIssue[],
) {
  const text = proseOf(fields, section);
  if (!text.trim()) return;

  if (/ {2,}/.test(text)) {
    issues.push({
      section,
      severity: "warning",
      code: "double_space",
      message: `${label} has a double space.`,
    });
  }

  const repeated = text.match(/\b([A-Za-z']+)\s+\1\b/i);
  if (repeated && repeated[1].toLowerCase() !== "that") {
    issues.push({
      section,
      severity: "warning",
      code: "repeated_word",
      message: `${label} repeats a word: "${repeated[0]}".`,
    });
  }

  if (/[a-z][.!?][A-Z]/.test(text)) {
    issues.push({
      section,
      severity: "warning",
      code: "missing_space_after_period",
      message: `${label} is missing a space after a full stop.`,
    });
  }
}

export function runChecks(fields: SessionFields): CheckIssue[] {
  const issues: CheckIssue[] = [];

  // ── Completeness (errors) ────────────────────────────────────────────────
  const requiredText: [SectionKey, string][] = [
    ["title", "Title"],
    ["scriptureReference", "Scripture reference"],
    ["scriptureVerse", "Scripture text"],
    ["scriptureContext", "Context"],
    ["insightText", "Character of God"],
    ["applicationText", "Personal Application"],
    ["guidedPrayer", "Guided Prayer"],
  ];
  for (const [section, label] of requiredText) {
    if (!proseOf(fields, section).trim()) {
      issues.push({
        section,
        severity: "error",
        code: "missing",
        message: `${label} is empty.`,
      });
    }
  }

  const questions = fields.reflectionQuestions.map((q) => q.trim()).filter(Boolean);
  if (questions.length < QUESTION_RANGE.min) {
    issues.push({
      section: "reflectionQuestions",
      severity: "error",
      code: "too_few_questions",
      message: `Add at least ${QUESTION_RANGE.min} Formation Questions (you have ${questions.length}).`,
    });
  } else if (questions.length > QUESTION_RANGE.max) {
    issues.push({
      section: "reflectionQuestions",
      severity: "warning",
      code: "too_many_questions",
      message: `Use ${QUESTION_RANGE.min}–${QUESTION_RANGE.max} Formation Questions (you have ${questions.length}).`,
    });
  }
  questions.forEach((question, index) => {
    if (!question.endsWith("?")) {
      issues.push({
        section: "reflectionQuestions",
        severity: "warning",
        code: "question_mark",
        message: `Question ${index + 1} does not end with a question mark.`,
      });
    }
  });

  // ── Scripture ────────────────────────────────────────────────────────────
  const reference = fields.scriptureReference.trim();
  if (reference && !/NKJV\s*$/i.test(reference)) {
    issues.push({
      section: "scriptureReference",
      severity: "warning",
      code: "translation",
      message: 'Reference should end with the translation, for example "Proverbs 3:5–6, NKJV".',
    });
  }

  // ── Word ranges (warnings) ───────────────────────────────────────────────
  checkWordRange(fields, "scriptureContext", "Context", issues);
  checkWordRange(fields, "insightText", "Character of God", issues);
  checkWordRange(fields, "applicationText", "Personal Application", issues);
  checkWordRange(fields, "guidedPrayer", "Guided Prayer", issues);

  // ── Voice and theological boundaries (warnings) ──────────────────────────
  const labels: Record<(typeof PROSE_SECTIONS)[number] | "reflectionQuestions", string> = {
    scriptureContext: "Context",
    insightText: "Character of God",
    applicationText: "Personal Application",
    guidedPrayer: "Guided Prayer",
    reflectionQuestions: "Formation Questions",
  };

  for (const section of [...PROSE_SECTIONS, "reflectionQuestions"] as const) {
    const text = proseOf(fields, section);
    if (!text.trim()) continue;
    const label = labels[section];

    if (text.includes("!")) {
      issues.push({
        section,
        severity: "warning",
        code: "exclamation",
        message: `${label} uses an exclamation mark. Lampstand's voice stays calm.`,
      });
    }
    for (const phrase of findPhrases(text, URGENCY_PHRASES)) {
      issues.push({
        section,
        severity: "warning",
        code: "urgency",
        message: `${label} uses urgency language ("${phrase}").`,
      });
    }
    for (const phrase of findPhrases(text, GUILT_PHRASES)) {
      issues.push({
        section,
        severity: "warning",
        code: "guilt",
        message: `${label} uses guilt language ("${phrase}").`,
      });
    }
    for (const phrase of findPhrases(text, OVERPROMISE_PHRASES)) {
      issues.push({
        section,
        severity: "warning",
        code: "overpromise",
        message: `${label} promises something Scripture does not ("${phrase}"). Send to theological review.`,
      });
    }
    checkMechanics(fields, section, label, issues);
  }

  return issues;
}

export function hasBlockingIssues(issues: CheckIssue[]): boolean {
  return issues.some((issue) => issue.severity === "error");
}
