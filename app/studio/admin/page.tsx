"use client";

import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { useMutation, useQuery } from "convex/react";
import { useState } from "react";
import { errorText } from "@/components/studio/errors";

type Role = "writer" | "editor" | "theologian";
const ROLES: Role[] = ["writer", "editor", "theologian"];

const selectClass =
  "rounded-xl border border-border-input bg-surface-subtle px-3 py-2 text-sm text-text-dark outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-light";

function PeopleSection() {
  const members = useQuery(api.studio.listMembers);
  const setMemberRoles = useMutation(api.studio.setMemberRoles);
  const [email, setEmail] = useState("");
  const [roles, setRoles] = useState<Role[]>(["writer"]);
  const [message, setMessage] = useState<{ text: string; isError: boolean } | null>(null);
  const [busy, setBusy] = useState(false);

  const save = async (targetEmail: string, nextRoles: Role[]) => {
    setBusy(true);
    setMessage(null);
    try {
      await setMemberRoles({ email: targetEmail, roles: nextRoles });
      setMessage({ text: nextRoles.length ? "Roles saved." : "Access removed.", isError: false });
      return true;
    } catch (error) {
      setMessage({ text: errorText(error), isError: true });
      return false;
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="overflow-hidden rounded-2xl border border-border-admin bg-surface shadow-card">
      <div className="border-b border-border-admin-subtle p-5">
        <h2 className="text-sm font-semibold text-primary">People</h2>
        <p className="mt-1 text-xs text-text-admin-muted">
          They need a Lampstand account first. Use the email they signed up with.
        </p>
      </div>

      <form
        className="flex flex-col gap-3 border-b border-border-admin-subtle p-5 sm:flex-row sm:items-center"
        onSubmit={async (event) => {
          event.preventDefault();
          if (!email.trim() || roles.length === 0) return;
          if (await save(email, roles)) setEmail("");
        }}
      >
        <input
          type="email"
          aria-label="Email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="name@example.com"
          className={`${selectClass} flex-1`}
        />
        <div className="flex items-center gap-4 text-sm text-text-admin-body">
          {ROLES.map((role) => (
            <label key={role} className="flex items-center gap-1.5 capitalize">
              <input
                type="checkbox"
                checked={roles.includes(role)}
                onChange={(event) =>
                  setRoles((current) =>
                    event.target.checked ? [...current, role] : current.filter((r) => r !== role),
                  )
                }
              />
              {role}
            </label>
          ))}
        </div>
        <button
          type="submit"
          disabled={busy}
          className="rounded-xl bg-primary px-4 py-2 text-sm font-medium text-white transition hover:bg-primary-hover disabled:opacity-60"
        >
          Add or update
        </button>
      </form>
      {message ? (
        <p className={`px-5 pt-3 text-sm ${message.isError ? "text-red-700" : "text-success-deep"}`} role="status">
          {message.text}
        </p>
      ) : null}

      {members === undefined ? (
        <p className="p-5 text-sm text-text-admin-muted">Loading...</p>
      ) : members.length === 0 ? (
        <p className="p-5 text-sm text-text-admin-muted">No one has Studio access yet.</p>
      ) : (
        <ul className="divide-y divide-border-admin-subtle">
          {members.map((member) => (
            <li key={member.userId} className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-medium text-text-admin-strong">{member.name}</p>
                <p className="text-xs text-text-admin-muted">{member.email}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm capitalize text-text-admin-body">{member.roles.join(", ")}</span>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => save(member.email, [])}
                  className="text-sm text-text-admin-body hover:text-primary"
                >
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function PathsSection() {
  const paths = useQuery(api.studio.listPathsOverview);
  const members = useQuery(api.studio.listMembers);
  const assignPath = useMutation(api.studio.assignPath);
  const [choice, setChoice] = useState<Record<string, string>>({});
  const [messages, setMessages] = useState<Record<string, { text: string; isError: boolean }>>({});

  const writers = (members ?? []).filter((member) => member.roles.includes("writer"));

  const assign = async (pathId: Id<"paths">) => {
    const writerId = choice[pathId];
    if (!writerId) return;
    try {
      const result = await assignPath({ pathId, writerId: writerId as Id<"users"> });
      const parts = [
        result.created ? `${result.created} created` : "",
        result.reassigned ? `${result.reassigned} moved` : "",
        result.untouched ? `${result.untouched} left as they were` : "",
      ].filter(Boolean);
      setMessages((current) => ({ ...current, [pathId]: { text: parts.join(", ") || "Done.", isError: false } }));
    } catch (error) {
      setMessages((current) => ({ ...current, [pathId]: { text: errorText(error), isError: true } }));
    }
  };

  return (
    <section className="overflow-hidden rounded-2xl border border-border-admin bg-surface shadow-card">
      <div className="border-b border-border-admin-subtle p-5">
        <h2 className="text-sm font-semibold text-primary">Paths</h2>
        <p className="mt-1 text-xs text-text-admin-muted">
          Assigning creates one draft per day. Choosing a different writer later moves only drafts that
          have not been submitted yet.
        </p>
      </div>
      {paths === undefined ? (
        <p className="p-5 text-sm text-text-admin-muted">Loading...</p>
      ) : (
        <ul className="divide-y divide-border-admin-subtle">
          {paths.map((path) => (
            <li key={path.pathId} className="space-y-3 px-5 py-4">
              <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                <p className="text-sm font-medium text-text-admin-strong">
                  {path.title}
                  {path.isLive ? <span className="ml-2 text-xs font-normal text-success-deep">Live</span> : null}
                </p>
                <p className="text-xs text-text-admin-muted">{path.category}</p>
              </div>
              <p className="text-xs text-text-admin-body">
                {path.draftCount === 0
                  ? "Not assigned"
                  : `${path.writerNames.join(", ")} · ${path.counts.drafting} drafting, ${path.counts.editing} with editor, ${path.counts.theology} in review, ${path.counts.approved} approved, ${path.counts.published} published`}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label={`Writer for ${path.title}`}
                  className={selectClass}
                  value={choice[path.pathId] ?? ""}
                  onChange={(event) => setChoice((current) => ({ ...current, [path.pathId]: event.target.value }))}
                >
                  <option value="">Choose a writer</option>
                  {writers.map((writer) => (
                    <option key={writer.userId} value={writer.userId}>
                      {writer.name}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={!choice[path.pathId]}
                  onClick={() => assign(path.pathId)}
                  className="rounded-xl bg-primary px-4 py-2 text-sm font-medium text-white transition hover:bg-primary-hover disabled:opacity-50"
                >
                  {path.draftCount === 0 ? "Assign" : "Reassign"}
                </button>
                {messages[path.pathId] ? (
                  <span
                    className={`text-xs ${messages[path.pathId].isError ? "text-red-700" : "text-success-deep"}`}
                    role="status"
                  >
                    {messages[path.pathId].text}
                  </span>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function StudioAdminPage() {
  const access = useQuery(api.studio.myAccess);

  if (access === undefined) return <p className="text-sm text-text-admin-muted">Loading...</p>;
  if (!access?.isAdmin) {
    return <p className="text-sm text-text-admin-body">Only admins can manage paths and people.</p>;
  }

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight text-text-admin-heading">Paths and people</h1>
        <p className="mt-2 text-sm text-text-admin-body">Decide who writes, edits and reviews, and who gets which path.</p>
      </header>
      <PeopleSection />
      <PathsSection />
    </div>
  );
}
