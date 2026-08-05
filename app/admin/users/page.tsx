"use client";

import { useDeferredValue, useState } from "react";
import { usePaginatedQuery, useConvex } from "convex/react";
import { ArrowUpDown, Search, UsersRound, Download } from "lucide-react";
import { api } from "@/convex/_generated/api";

const PAGE_SIZE = 25;

export default function AdminUsersPage() {
  const [search, setSearch] = useState("");
  const [sortAscending, setSortAscending] = useState(true);
  const deferredSearch = useDeferredValue(search.trim().toLowerCase());
  const convex = useConvex();
  const [isExporting, setIsExporting] = useState(false);
  const { results, status, loadMore } = usePaginatedQuery(
    api.admin.getUserDirectory,
    {},
    { initialNumItems: PAGE_SIZE },
  );

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const data = await convex.query(api.admin.getAllUsersForExport);
      const csvHeader = "Name,Email,Phone,Last Activity\n";
      const csvRows = data.map((row) => {
        const escape = (str: string) => `"${str.replace(/"/g, '""')}"`;
        return `${escape(row.name)},${escape(row.email)},${escape(row.phoneNumber)},${escape(row.lastSession)}`;
      });
      const csvContent = csvHeader + csvRows.join("\n");
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute("download", "lampstand_users.csv");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error("Export failed:", error);
      alert("Failed to export users.");
    } finally {
      setIsExporting(false);
    }
  };

  const filteredUsers = results.filter((user) => {
    if (!deferredSearch) return true;
    return [user.name, user.email, user.phoneNumber].some((value) =>
      value.toLowerCase().includes(deferredSearch),
    );
  });

  const sortedUsers = [...filteredUsers].sort((a, b) => {
    const result = a.name.localeCompare(b.name);
    return sortAscending ? result : -result;
  });

  const isLoadingFirstPage = status === "LoadingFirstPage";
  const isLoadingMore = status === "LoadingMore";
  const canLoadMore = status === "CanLoadMore";

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <UsersRound size={18} className="text-[#335E78]" aria-hidden="true" />
            <span className="text-xs font-medium uppercase tracking-[0.14em] text-[#335E78]">
              Directory
            </span>
          </div>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#263D4A]">
            Users
          </h1>
          <p className="mt-2 text-sm text-[#6C7780]">
            Review registered users and their latest activity.
          </p>
        </div>
        
        <button
          type="button"
          onClick={handleExport}
          disabled={isExporting}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#335E78] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#284C62] disabled:cursor-wait disabled:opacity-60"
        >
          <Download size={16} aria-hidden="true" />
          {isExporting ? "Exporting..." : "Download CSV"}
        </button>
      </header>

      <section className="overflow-hidden rounded-2xl border border-[#E5E9EC] bg-white shadow-[0_8px_24px_rgba(51,94,120,0.05)]">
        <div className="flex flex-col gap-4 border-b border-[#EEF1F3] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-[#335E78]">
              {results.length.toLocaleString()} loaded users
            </p>
            <p className="mt-1 text-xs text-[#8A959C]">
              Search filters users loaded so far.
            </p>
          </div>
          <label className="relative block w-full sm:w-80">
            <span className="sr-only">Search loaded users</span>
            <Search
              size={17}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#8A959C]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search name, email, or phone"
              className="w-full rounded-xl border border-[#D8E1E6] bg-[#FAFCFD] py-2.5 pl-10 pr-3 text-sm text-[#464646] outline-none transition focus:border-[#335E78] focus:ring-2 focus:ring-[#E7F6FF]"
            />
          </label>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-[#EEF1F3] bg-[#FAFCFD] text-xs uppercase tracking-[0.08em] text-[#8A959C]">
              <tr>
                <th scope="col" className="px-5 py-4">
                  <button
                    type="button"
                    onClick={() => setSortAscending((value) => !value)}
                    className="inline-flex items-center gap-2 font-medium hover:text-[#335E78]"
                  >
                    Name
                    <ArrowUpDown size={14} aria-hidden="true" />
                  </button>
                </th>
                <th scope="col" className="px-5 py-4 font-medium">Email</th>
                <th scope="col" className="px-5 py-4 font-medium">Phone</th>
                <th scope="col" className="px-5 py-4 font-medium">Last activity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF1F3]">
              {sortedUsers.map((user) => (
                <tr key={user.userId} className="transition-colors hover:bg-[#FAFCFD]">
                  <td className="px-5 py-4 font-medium text-[#354E5C]">{user.name}</td>
                  <td className="px-5 py-4 text-[#6C7780]">{user.email}</td>
                  <td className="px-5 py-4 text-[#6C7780]">{user.phoneNumber}</td>
                  <td className="px-5 py-4 text-[#6C7780]">{user.lastSession}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {isLoadingFirstPage ? (
          <div className="flex min-h-44 items-center justify-center text-sm text-[#8A959C]">
            Loading users...
          </div>
        ) : sortedUsers.length === 0 ? (
          <div className="flex min-h-44 items-center justify-center px-5 text-center text-sm text-[#8A959C]">
            No users match your search.
          </div>
        ) : null}

        <div className="flex items-center justify-center border-t border-[#EEF1F3] p-5">
          {canLoadMore || isLoadingMore ? (
            <button
              type="button"
              onClick={() => loadMore(PAGE_SIZE)}
              disabled={isLoadingMore}
              className="rounded-xl bg-[#335E78] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#284C62] disabled:cursor-wait disabled:opacity-60"
            >
              {isLoadingMore ? "Loading more..." : "Load more users"}
            </button>
          ) : (
            <p className="text-xs text-[#8A959C]">
              {results.length ? "All loaded users are shown." : "No users available."}
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
