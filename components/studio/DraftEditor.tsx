"use client";

import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import {
  QUESTION_RANGE,
  WORD_RANGES,
  countWords,
  runChecks,
  type CheckIssue,
  type SectionKey,
  type SessionFields,
} from "@/convex/lib/studioChecks";
import { useMutation } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { useCallback, useMemo, useRef, useState } from "react";
import { errorText } from "./errors";
import { StatusBadge, formatWhen } from "./status";

type Draft = NonNullable<FunctionReturnType<typeof api.studio.getDraft>>;
type SaveState = "saved" | "unsaved" | "saving" | "error";

const AUTOSAVE_MS = 2000;

const SAVE_LABEL: Record<SaveState, string> = {
  saved: "All changes saved",
  unsaved: "Unsaved changes",
  saving: "Saving...",
  error: "Could not save",
};

function IssueList({ issues }: { issues: CheckIssue[] }) {
  if (issues.length === 0) return null;
  return (
    <ul className="mt-2 space-y-1" aria-label="Checks">
      {issues.map((issue, index) => (
        <li
          key={`${issue.code}-${index}`}
          className={`text-xs ${issue.severity === "error" ? "text-red-700" : "text-amber-700"}`}
        >
          {issue.severity === "error" ? "Needs fixing: " : "Check: "}
          {issue.message}
        </li>
      ))}
    </ul>
  );
}

function Counter({ text, min, max }: { text: string; min: number; max: number }) {
  const words = countWords(text);
  const inRange = words >= min && words <= max;
  return (
    <span
      className={`text-xs tabular-nums ${
        words === 0 ? "text-text-admin-muted" : inRange ? "text-success-deep" : "text-amber-700"
      }`}
    >
      {words} / {min}–{max} words
    </span>
  );
}

const inputClass =
  "w-full rounded-xl border border-border-input bg-surface-subtle px-3 py-2.5 text-sm text-text-dark outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-light disabled:cursor-not-allowed disabled:opacity-70";

export default function DraftEditor({ draft }: { draft: Draft }) {
  const draftId = draft.draftId as Id<"studioDrafts">;
  const saveDraft = useMutation(api.studio.saveDraft);
  const transition = useMutation(api.studio.transition);
  const publish = useMutation(api.studio.publish);
  const addComment = useMutation(api.studio.addComment);

  const [fields, setFields] = useState<SessionFields>(draft.fields);
  const [saveState, setSaveState] = useState<SaveState>("saved");
  const [saveError, setSaveError] = useState("");
  const [note, setNote] = useState("");
  const [commentText, setCommentText] = useState("");
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState("");
  const [confirmingPublish, setConfirmingPublish] = useState(false);

  // Refs let the save routine always see the latest text and revision, even
  // when saves overlap or a button is pressed mid-typing.
  const fieldsRef = useRef(fields);
  const revisionRef = useRef(draft.revision);
  const editCountRef = useRef(0);
  const savedEditCountRef = useRef(0);
  const saveChain = useRef<Promise<void>>(Promise.resolve());
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const editable = draft.canEdit;
  const issues = useMemo(() => runChecks(fields), [fields]);
  const issuesFor = (section: SectionKey) => issues.filter((issue) => issue.section === section);
  const mustFix = issues.filter((issue) => issue.severity === "error").length;
  const toReview = issues.length - mustFix;

  const doSave = useCallback(async () => {
    if (editCountRef.current === savedEditCountRef.current) return;
    const countAtStart = editCountRef.current;
    setSaveState("saving");
    try {
      const result = await saveDraft({
        draftId,
        baseRevision: revisionRef.current,
        fields: fieldsRef.current,
      });
      revisionRef.current = result.revision;
      savedEditCountRef.current = countAtStart;
      setSaveError("");
      setSaveState(editCountRef.current === countAtStart ? "saved" : "unsaved");
    } catch (error) {
      setSaveError(errorText(error));
      setSaveState("error");
      throw error;
    }
  }, [draftId, saveDraft]);

  const flushSave = useCallback(async () => {
    if (timer.current) clearTimeout(timer.current);
    saveChain.current = saveChain.current.then(doSave);
    await saveChain.current;
  }, [doSave]);

  const update = <K extends keyof SessionFields>(key: K, value: SessionFields[K]) => {
    const next = { ...fieldsRef.current, [key]: value };
    fieldsRef.current = next;
    editCountRef.current += 1;
    setFields(next);
    setSaveState("unsaved");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      saveChain.current = saveChain.current.then(doSave).catch(() => undefined);
    }, AUTOSAVE_MS);
  };

  const run = async (work: () => Promise<unknown>) => {
    setBusy(true);
    setActionError("");
    try {
      if (editable) await flushSave();
      await work();
    } catch (error) {
      setActionError(errorText(error));
    } finally {
      setBusy(false);
    }
  };

  const move = (action: "submit" | "send_to_theology" | "request_changes" | "approve" | "reopen") =>
    run(async () => {
      await transition({ draftId, action, comment: note.trim() || undefined });
      setNote("");
    });

  const questions = fields.reflectionQuestions;
  const setQuestion = (index: number, value: string) =>
    update(
      "reflectionQuestions",
      questions.map((q, i) => (i === index ? value : q)),
    );

  const showNote = draft.canRequestChanges || draft.canApprove || draft.canReopen;

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
      {/* ── Writing area ─────────────────────────────────────────────── */}
      <div className="space-y-6">
        <header>
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-primary">
            {draft.category} · {draft.pathTitle}
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-text-admin-heading">
            Day {draft.dayNumber}
          </h1>
          <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-text-admin-body">
            <StatusBadge status={draft.status} />
            <span>Writer: {draft.writerName}</span>
            {editable ? (
              <span
                className={saveState === "error" ? "text-red-700" : "text-text-admin-muted"}
                role="status"
              >
                {SAVE_LABEL[saveState]}
              </span>
            ) : (
              <span className="text-text-admin-muted">Read only at this stage</span>
            )}
          </div>
          {saveState === "error" && saveError ? (
            <p className="mt-2 text-sm text-red-700">{saveError}</p>
          ) : null}
        </header>

        <section className="space-y-3 rounded-2xl border border-border-admin bg-surface p-5 shadow-card">
          <label className="block">
            <span className="text-sm font-semibold text-primary">Session title</span>
            <input
              className={`${inputClass} mt-2`}
              value={fields.title}
              disabled={!editable}
              onChange={(event) => update("title", event.target.value)}
              placeholder="e.g. Naming the Struggle"
            />
          </label>
          <IssueList issues={issuesFor("title")} />
        </section>

        <section className="space-y-3 rounded-2xl border border-border-admin bg-surface p-5 shadow-card">
          <h2 className="text-sm font-semibold text-primary">Scripture</h2>
          <label className="block">
            <span className="text-xs text-text-admin-muted">Reference (with translation)</span>
            <input
              className={`${inputClass} mt-1`}
              value={fields.scriptureReference}
              disabled={!editable}
              onChange={(event) => update("scriptureReference", event.target.value)}
              placeholder="Proverbs 3:5–6, NKJV"
            />
          </label>
          <IssueList issues={issuesFor("scriptureReference")} />
          <label className="block">
            <span className="text-xs text-text-admin-muted">Passage text</span>
            <textarea
              className={`${inputClass} mt-1 min-h-28`}
              value={fields.scriptureVerse}
              disabled={!editable}
              onChange={(event) => update("scriptureVerse", event.target.value)}
            />
          </label>
          <IssueList issues={issuesFor("scriptureVerse")} />
        </section>

        {(
          [
            ["scriptureContext", "Context", "Where this passage sits and who it was written to."],
            ["insightText", "Character of God", "What this passage shows about who God is."],
            ["applicationText", "Personal Application", "How this meets real life, without pressure."],
          ] as const
        ).map(([key, label, hint]) => (
          <section key={key} className="space-y-3 rounded-2xl border border-border-admin bg-surface p-5 shadow-card">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="text-sm font-semibold text-primary">{label}</h2>
              <Counter text={fields[key]} min={WORD_RANGES[key].min} max={WORD_RANGES[key].max} />
            </div>
            <p className="text-xs text-text-admin-muted">{hint}</p>
            <textarea
              aria-label={label}
              className={`${inputClass} min-h-44`}
              value={fields[key]}
              disabled={!editable}
              onChange={(event) => update(key, event.target.value)}
            />
            <IssueList issues={issuesFor(key)} />
          </section>
        ))}

        <section className="space-y-3 rounded-2xl border border-border-admin bg-surface p-5 shadow-card">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-sm font-semibold text-primary">Formation Questions</h2>
            <span className="text-xs text-text-admin-muted">
              {QUESTION_RANGE.min}–{QUESTION_RANGE.max} questions
            </span>
          </div>
          {questions.map((question, index) => (
            <div key={index} className="flex items-start gap-2">
              <input
                aria-label={`Question ${index + 1}`}
                className={inputClass}
                value={question}
                disabled={!editable}
                onChange={(event) => setQuestion(index, event.target.value)}
              />
              {editable ? (
                <button
                  type="button"
                  onClick={() =>
                    update(
                      "reflectionQuestions",
                      questions.filter((_, i) => i !== index),
                    )
                  }
                  className="rounded-xl px-3 py-2.5 text-sm text-text-admin-body hover:bg-surface-hover hover:text-primary"
                >
                  Remove
                </button>
              ) : null}
            </div>
          ))}
          {editable && questions.length < QUESTION_RANGE.max ? (
            <button
              type="button"
              onClick={() => update("reflectionQuestions", [...questions, ""])}
              className="text-sm font-medium text-primary hover:text-primary-hover"
            >
              + Add a question
            </button>
          ) : null}
          <IssueList issues={issuesFor("reflectionQuestions")} />
        </section>

        <section className="space-y-3 rounded-2xl border border-border-admin bg-surface p-5 shadow-card">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-sm font-semibold text-primary">Guided Prayer</h2>
            <Counter
              text={fields.guidedPrayer}
              min={WORD_RANGES.guidedPrayer.min}
              max={WORD_RANGES.guidedPrayer.max}
            />
          </div>
          <textarea
            aria-label="Guided Prayer"
            className={`${inputClass} min-h-32`}
            value={fields.guidedPrayer}
            disabled={!editable}
            onChange={(event) => update("guidedPrayer", event.target.value)}
          />
          <IssueList issues={issuesFor("guidedPrayer")} />
        </section>
      </div>

      {/* ── Side panel ───────────────────────────────────────────────── */}
      <aside className="space-y-6 lg:sticky lg:top-6 lg:self-start">
        <section className="space-y-4 rounded-2xl border border-border-admin bg-surface p-5 shadow-card">
          <div>
            <h2 className="text-sm font-semibold text-primary">Checks</h2>
            <p className="mt-1 text-sm text-text-admin-body">
              {issues.length === 0
                ? "All checks pass."
                : `${mustFix} to fix, ${toReview} to review. Details sit under each section.`}
            </p>
          </div>

          {showNote ? (
            <label className="block">
              <span className="text-xs text-text-admin-muted">
                Note (required when sending back or reopening)
              </span>
              <textarea
                className={`${inputClass} mt-1 min-h-24`}
                value={note}
                onChange={(event) => setNote(event.target.value)}
              />
            </label>
          ) : null}

          <div className="flex flex-col gap-2">
            {draft.canSubmit ? (
              <button type="button" disabled={busy} onClick={() => move("submit")} className="rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-white transition hover:bg-primary-hover disabled:opacity-60">
                Submit for editing
              </button>
            ) : null}
            {draft.canSendToTheology ? (
              <button type="button" disabled={busy} onClick={() => move("send_to_theology")} className="rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-white transition hover:bg-primary-hover disabled:opacity-60">
                Send to theological review
              </button>
            ) : null}
            {draft.canApprove ? (
              <button type="button" disabled={busy} onClick={() => move("approve")} className="rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-white transition hover:bg-primary-hover disabled:opacity-60">
                Approve
              </button>
            ) : null}
            {draft.canRequestChanges ? (
              <button type="button" disabled={busy} onClick={() => move("request_changes")} className="rounded-xl border border-border-input px-4 py-2.5 text-sm font-medium text-text-admin-strong transition hover:bg-surface-hover disabled:opacity-60">
                Send back to writer
              </button>
            ) : null}
            {draft.canPublish ? (
              confirmingPublish || !draft.sessionAlreadyHasContent ? (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    run(async () => {
                      await publish({ draftId, overwrite: draft.sessionAlreadyHasContent || undefined });
                      setConfirmingPublish(false);
                    })
                  }
                  className="rounded-xl bg-success-deep px-4 py-2.5 text-sm font-medium text-white transition hover:opacity-90 disabled:opacity-60"
                >
                  {draft.sessionAlreadyHasContent ? "Yes, replace live content" : "Publish to app"}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmingPublish(true)}
                  className="rounded-xl bg-success-deep px-4 py-2.5 text-sm font-medium text-white transition hover:opacity-90"
                >
                  Publish to app
                </button>
              )
            ) : null}
            {draft.canPublish && draft.sessionAlreadyHasContent ? (
              <p className="text-xs text-amber-700">
                This day already has content in the app. Publishing replaces what users see.
              </p>
            ) : null}
            {draft.canReopen ? (
              <button type="button" disabled={busy} onClick={() => move("reopen")} className="rounded-xl border border-border-input px-4 py-2.5 text-sm font-medium text-text-admin-strong transition hover:bg-surface-hover disabled:opacity-60">
                Reopen for changes
              </button>
            ) : null}
          </div>
          {actionError ? (
            <p className="text-sm text-red-700" role="alert">
              {actionError}
            </p>
          ) : null}
        </section>

        <section className="space-y-4 rounded-2xl border border-border-admin bg-surface p-5 shadow-card">
          <h2 className="text-sm font-semibold text-primary">Comments</h2>
          <form
            className="space-y-2"
            onSubmit={async (event) => {
              event.preventDefault();
              if (!commentText.trim()) return;
              try {
                await addComment({ draftId, body: commentText });
                setCommentText("");
              } catch (error) {
                setActionError(errorText(error));
              }
            }}
          >
            <textarea
              aria-label="Add a comment"
              className={`${inputClass} min-h-20`}
              value={commentText}
              onChange={(event) => setCommentText(event.target.value)}
              placeholder="Add a comment"
            />
            <button type="submit" className="rounded-xl border border-border-input px-4 py-2 text-sm font-medium text-text-admin-strong transition hover:bg-surface-hover">
              Post comment
            </button>
          </form>
          {draft.comments.length === 0 ? (
            <p className="text-sm text-text-admin-muted">No comments yet.</p>
          ) : (
            <ul className="space-y-3">
              {draft.comments.map((comment) => (
                <li key={comment.commentId} className="rounded-xl bg-surface-subtle p-3">
                  <p className="text-xs text-text-admin-muted">
                    {comment.authorName} · {formatWhen(comment.createdAt)}
                    {comment.kind === "changes_requested" ? " · Sent back" : null}
                    {comment.kind === "approved" ? " · Approved" : null}
                  </p>
                  <p className="mt-1 whitespace-pre-wrap text-sm text-text-admin-strong">{comment.body}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </aside>
    </div>
  );
}
