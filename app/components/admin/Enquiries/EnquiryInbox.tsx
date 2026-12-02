"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowDownUp,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Eye,
  Inbox,
  Mail,
  Search,
  Trash2,
  X,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import AdminLoader from "@/app/components/admin/common/AdminLoader";
import { cn } from "@/lib/utils";

export type EnquiryRow = { _id: string; createdAt: string };

export type EnquiryColumn<T> = {
  label: string;
  value: (row: T) => string | undefined;
  className?: string;
  // shown as a soft pill (e.g. job title, subject)
  pill?: boolean;
};

export type EnquiryDetailField<T> = {
  label: string;
  icon: LucideIcon;
  value: (row: T) => string | undefined;
  href?: (row: T) => string | undefined;
  wide?: boolean;
};

export type EnquiryInboxConfig<T extends EnquiryRow> = {
  api: string; // e.g. /api/admin/forms/contact-enquiries (GET list, DELETE {ids}, DELETE /:id)
  noun: { one: string; many: string }; // "enquiry" / "enquiries"
  name: (row: T) => string;
  email: (row: T) => string | undefined;
  columns: EnquiryColumn<T>[];
  details: EnquiryDetailField<T>[];
  message: (row: T) => string | undefined;
  // extra block in the detail dialog (e.g. CV download)
  extra?: (row: T) => React.ReactNode;
  // CSV export columns
  csv: { label: string; value: (row: T) => string | undefined }[];
  fileName: string;
};

const PAGE_SIZE = 10;

const fmtDate = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric" }).format(
    new Date(iso),
  );
const fmtDateTime = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));

const relative = (iso: string, now: number) => {
  const mins = Math.max(0, Math.round((now - new Date(iso).getTime()) / 60000));
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} hr${hours === 1 ? "" : "s"} ago`;
  const days = Math.round(hours / 24);
  if (days < 7) return days === 1 ? "Yesterday" : `${days} days ago`;
  return fmtDate(iso);
};

const initials = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("") || "?";

const csvCell = (v: string | undefined) => `"${(v ?? "").replace(/"/g, '""')}"`;

export default function EnquiryInbox<T extends EnquiryRow>({ config }: { config: EnquiryInboxConfig<T> }) {
  const { noun } = config;
  const [rows, setRows] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [newestFirst, setNewestFirst] = useState(true);
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [viewing, setViewing] = useState<T | null>(null);
  const [confirmIds, setConfirmIds] = useState<string[] | null>(null);
  const [deleting, setDeleting] = useState(false);
  // captured once per load, so relative times stay pure during render
  const [now, setNow] = useState(0);

  useEffect(() => {
    fetch(config.api)
      .then((res) => res.json())
      .then((json) => (json.data || []) as T[])
      .catch((err) => {
        console.error(err);
        toast.error(`Could not load ${noun.many}`);
        return [] as T[];
      })
      .then((data) => {
        setRows(data);
        setNow(Date.now());
        setLoading(false);
      });
  }, [config.api, noun.many]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? rows.filter((r) =>
          [config.name(r), config.email(r), config.message(r), ...config.columns.map((c) => c.value(r))]
            .filter(Boolean)
            .some((v) => v!.toLowerCase().includes(q)),
        )
      : rows;
    return [...list].sort((a, b) => {
      const d = new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      return newestFirst ? d : -d;
    });
  }, [rows, query, newestFirst, config]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount - 1);
  const visible = filtered.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE);
  const allVisibleSelected = visible.length > 0 && visible.every((r) => selected.has(r._id));
  const thisWeek = now ? rows.filter((r) => now - new Date(r.createdAt).getTime() < 7 * 864e5).length : 0;

  const toggle = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const toggleVisible = () =>
    setSelected((prev) => {
      const next = new Set(prev);
      visible.forEach((r) => (allVisibleSelected ? next.delete(r._id) : next.add(r._id)));
      return next;
    });

  const runDelete = async () => {
    if (!confirmIds?.length) return;
    setDeleting(true);
    try {
      const res =
        confirmIds.length === 1
          ? await fetch(`${config.api}/${confirmIds[0]}`, { method: "DELETE" })
          : await fetch(config.api, {
              method: "DELETE",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ ids: confirmIds }),
            });
      if (!res.ok) throw new Error("Delete failed");
      const gone = new Set(confirmIds);
      setRows((prev) => prev.filter((r) => !gone.has(r._id)));
      setSelected((prev) => new Set([...prev].filter((id) => !gone.has(id))));
      if (viewing && gone.has(viewing._id)) setViewing(null);
      toast.success(
        confirmIds.length === 1 ? `${cap(noun.one)} deleted` : `${confirmIds.length} ${noun.many} deleted`,
      );
      setConfirmIds(null);
    } catch (err) {
      console.error(err);
      toast.error(`Failed to delete ${confirmIds.length === 1 ? noun.one : noun.many}`);
    } finally {
      setDeleting(false);
    }
  };

  const exportCsv = () => {
    const source = selected.size ? filtered.filter((r) => selected.has(r._id)) : filtered;
    const lines = [
      [...config.csv.map((c) => c.label), "Date"].map(csvCell).join(","),
      ...source.map((r) =>
        [...config.csv.map((c) => c.value(r)), fmtDateTime(r.createdAt)].map(csvCell).join(","),
      ),
    ];
    const blob = new Blob(["﻿" + lines.join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${config.fileName}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) return <AdminLoader label={`Loading ${noun.many}`} />;

  return (
    <div className="flex flex-col gap-4">
      {/* summary */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Stat label={`Total ${noun.many}`} value={rows.length} />
        <Stat label="Last 7 days" value={thisWeek} accent />
        <Stat label="Selected" value={selected.size} />
      </div>

      <div className="overflow-hidden rounded-2xl border border-black/[0.08] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04),0_10px_30px_-16px_rgba(0,0,0,0.14)]">
        {/* toolbar */}
        <div className="flex flex-wrap items-center gap-3 border-b border-black/[0.07] px-5 py-4">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary/40" />
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(0);
              }}
              placeholder={`Search ${noun.many} by name, email or message…`}
              className="h-10 w-full rounded-lg border border-black/[0.14] bg-white pl-9 pr-9 text-[14px] text-secondary outline-none transition-[border-color,box-shadow] placeholder:text-secondary/40 hover:border-black/25 focus:border-primary/60 focus:ring-4 focus:ring-primary/10"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-secondary/40 hover:bg-black/[0.06] hover:text-secondary"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <ToolbarButton onClick={() => setNewestFirst((v) => !v)} icon={ArrowDownUp}>
            {newestFirst ? "Newest first" : "Oldest first"}
          </ToolbarButton>
          <ToolbarButton onClick={exportCsv} icon={Download} disabled={filtered.length === 0}>
            {selected.size ? `Export ${selected.size}` : "Export CSV"}
          </ToolbarButton>
          {selected.size > 0 && (
            <button
              type="button"
              onClick={() => setConfirmIds([...selected])}
              className="flex h-10 cursor-pointer items-center gap-2 rounded-full bg-primary px-4 text-[13px] font-medium text-white shadow-[0_8px_20px_-10px_rgba(227,30,38,0.7)] transition-colors hover:bg-[#c8161e]"
            >
              <Trash2 className="h-4 w-4" />
              Delete {selected.size}
            </button>
          )}
        </div>

        {rows.length === 0 ? (
          <Empty title={`No ${noun.many} yet`} text={`New ${noun.many} from the website will show up here.`} />
        ) : filtered.length === 0 ? (
          <Empty title="No matches" text={`No ${noun.many} match “${query}”.`} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-[13.5px]">
              <thead>
                <tr className="border-b border-black/[0.07] bg-[#FAFAF9] text-[11.5px] font-semibold uppercase tracking-[0.06em] text-secondary/55">
                  <th className="w-12 py-3 pl-5">
                    <Checkbox checked={allVisibleSelected} onChange={toggleVisible} label="Select all on this page" />
                  </th>
                  <th className="py-3 pr-4">Name</th>
                  {config.columns.map((c) => (
                    <th key={c.label} className={cn("py-3 pr-4", c.className)}>
                      {c.label}
                    </th>
                  ))}
                  <th className="py-3 pr-4">Message</th>
                  <th className="py-3 pr-4">Received</th>
                  <th className="w-24 py-3 pr-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((r) => {
                  const isSelected = selected.has(r._id);
                  const name = config.name(r);
                  return (
                    <tr
                      key={r._id}
                      onClick={() => setViewing(r)}
                      className={cn(
                        "group cursor-pointer border-b border-black/[0.05] transition-colors last:border-0",
                        isSelected ? "bg-primary/[0.04]" : "hover:bg-[#FAFAF9]",
                      )}
                    >
                      <td className="py-3 pl-5" onClick={(e) => e.stopPropagation()}>
                        <Checkbox checked={isSelected} onChange={() => toggle(r._id)} label={`Select ${name}`} />
                      </td>
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-secondary text-[12px] font-semibold text-white">
                            {initials(name)}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate font-medium text-secondary">{name || "Unknown"}</p>
                            <p className="truncate text-[12px] text-secondary/50">{config.email(r)}</p>
                          </div>
                        </div>
                      </td>
                      {config.columns.map((c) => {
                        const v = c.value(r);
                        return (
                          <td key={c.label} className={cn("py-3 pr-4 text-secondary/80", c.className)}>
                            {!v ? (
                              <span className="text-secondary/30">—</span>
                            ) : c.pill ? (
                              <span className="inline-block max-w-[200px] truncate rounded-full border border-black/[0.08] bg-[#F4F4F2] px-2.5 py-0.5 text-[12px] font-medium text-secondary/80">
                                {v}
                              </span>
                            ) : (
                              <span className="block max-w-[200px] truncate">{v}</span>
                            )}
                          </td>
                        );
                      })}
                      <td className="max-w-[240px] py-3 pr-4">
                        <span className="line-clamp-1 text-secondary/60">{config.message(r) || "—"}</span>
                      </td>
                      <td className="whitespace-nowrap py-3 pr-4">
                        <span title={fmtDateTime(r.createdAt)} className="text-secondary/70">
                          {relative(r.createdAt, now)}
                        </span>
                      </td>
                      <td className="py-3 pr-5" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1.5">
                          <IconButton label="View" onClick={() => setViewing(r)} icon={Eye} />
                          <IconButton label="Delete" onClick={() => setConfirmIds([r._id])} icon={Trash2} danger />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* pagination */}
        {filtered.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-black/[0.07] bg-[#FAFAF9] px-5 py-3 text-[12.5px] text-secondary/60">
            <span>
              Showing {currentPage * PAGE_SIZE + 1}–{Math.min((currentPage + 1) * PAGE_SIZE, filtered.length)} of{" "}
              {filtered.length}
            </span>
            <nav aria-label="Pagination" className="flex items-center gap-1.5">
              <IconButton
                label="Previous page"
                icon={ChevronLeft}
                disabled={currentPage === 0}
                onClick={() => setPage(currentPage - 1)}
              />
              {pageNumbers(currentPage, pageCount).map((n, i) =>
                n === null ? (
                  <span key={`gap-${i}`} className="w-6 text-center text-secondary/40">
                    …
                  </span>
                ) : (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setPage(n)}
                    aria-current={n === currentPage ? "page" : undefined}
                    className={cn(
                      "flex h-8 min-w-8 cursor-pointer items-center justify-center rounded-lg border px-2 text-[12.5px] font-medium transition-colors",
                      n === currentPage
                        ? "border-primary bg-primary text-white"
                        : "border-black/[0.1] bg-white text-secondary/70 hover:border-secondary hover:text-secondary",
                    )}
                  >
                    {n + 1}
                  </button>
                ),
              )}
              <IconButton
                label="Next page"
                icon={ChevronRight}
                disabled={currentPage >= pageCount - 1}
                onClick={() => setPage(currentPage + 1)}
              />
            </nav>
          </div>
        )}
      </div>

      {/* detail */}
      <Dialog open={!!viewing} onOpenChange={(open) => !open && setViewing(null)}>
        <DialogContent className="max-w-[560px] gap-0 overflow-hidden rounded-2xl border border-black/10 bg-white p-0 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.55)]">
          {viewing && (
            <>
              <div className="flex items-center gap-4 border-b border-black/[0.07] px-6 py-5">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-secondary text-[15px] font-semibold text-white">
                  {initials(config.name(viewing))}
                </span>
                <div className="min-w-0">
                  <DialogTitle className="truncate text-[18px] font-semibold text-secondary">
                    {config.name(viewing) || "Unknown"}
                  </DialogTitle>
                  <DialogDescription className="mt-0.5 flex items-center gap-1.5 text-[12.5px] text-secondary/55">
                    <Calendar className="h-3.5 w-3.5" />
                    Received {fmtDateTime(viewing.createdAt)}
                  </DialogDescription>
                </div>
              </div>

              <div className="max-h-[60vh] overflow-y-auto">
                <div className="grid grid-cols-1 gap-3 px-6 py-5 sm:grid-cols-2">
                  {config.details.map((f) => {
                    const v = f.value(viewing);
                    const href = v ? f.href?.(viewing) : undefined;
                    return (
                      <div
                        key={f.label}
                        className={cn(
                          "flex items-start gap-3 rounded-xl border border-black/[0.07] bg-[#FAFAF9] p-3",
                          f.wide && "sm:col-span-2",
                        )}
                      >
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-secondary/60 ring-1 ring-black/[0.06]">
                          <f.icon className="h-4 w-4" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-secondary/45">
                            {f.label}
                          </p>
                          {href ? (
                            <a href={href} className="break-all text-[13.5px] font-medium text-secondary hover:text-primary">
                              {v}
                            </a>
                          ) : (
                            <p className="break-words text-[13.5px] font-medium text-secondary">{v || "—"}</p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="px-6 pb-5">
                  <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-secondary/45">Message</p>
                  <p className="whitespace-pre-wrap rounded-xl border border-black/[0.07] bg-white p-4 text-[13.5px] leading-relaxed text-secondary/85">
                    {config.message(viewing) || "No message provided."}
                  </p>
                </div>

                {config.extra && <div className="px-6 pb-5">{config.extra(viewing)}</div>}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-black/[0.07] bg-[#F7F7F5] px-6 py-4">
                <button
                  type="button"
                  onClick={() => setConfirmIds([viewing._id])}
                  className="flex h-10 cursor-pointer items-center gap-2 rounded-full border border-red-200 bg-white px-4 text-[13px] font-medium text-red-600 transition-colors hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete
                </button>
                <div className="flex items-center gap-2">
                  {config.email(viewing) && (
                    <CopyButton text={config.email(viewing)!} />
                  )}
                  {config.email(viewing) && (
                    <a
                      href={`mailto:${config.email(viewing)}`}
                      className="flex h-10 items-center gap-2 rounded-full bg-secondary px-4 text-[13px] font-medium text-white transition-colors hover:bg-[#1f1f1f]"
                    >
                      <Mail className="h-4 w-4" />
                      Reply by email
                    </a>
                  )}
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* delete confirm */}
      <Dialog open={!!confirmIds} onOpenChange={(open) => !open && !deleting && setConfirmIds(null)}>
        <DialogContent
          hideClose
          className="max-w-[400px] gap-0 overflow-hidden rounded-2xl border border-black/10 bg-white p-0 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.55)]"
        >
          <div className="flex flex-col items-center px-7 pb-6 pt-8 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600 ring-1 ring-red-100">
              <Trash2 className="h-6 w-6" />
            </span>
            <DialogTitle className="mt-5 text-[18px] font-semibold text-secondary">
              {confirmIds && confirmIds.length > 1
                ? `Delete ${confirmIds.length} ${noun.many}?`
                : `Delete this ${noun.one}?`}
            </DialogTitle>
            <DialogDescription className="mt-2 max-w-[30ch] text-[13.5px] leading-relaxed text-secondary/60">
              This permanently removes {confirmIds && confirmIds.length > 1 ? "them" : "it"} and can&apos;t be
              undone.
            </DialogDescription>
          </div>
          <div className="grid grid-cols-2 gap-3 border-t border-black/[0.07] bg-[#F7F7F5] px-6 py-4">
            <button
              type="button"
              autoFocus
              disabled={deleting}
              onClick={() => setConfirmIds(null)}
              className="h-11 cursor-pointer rounded-full border border-black/15 bg-white text-[14px] font-medium text-secondary transition-colors hover:bg-[#f5f5f5] disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={deleting}
              onClick={runDelete}
              className="flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-primary text-[14px] font-medium text-white transition-colors hover:bg-[#c8161e] disabled:opacity-70"
            >
              {deleting && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
              {deleting ? "Deleting…" : "Delete"}
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// 0-based page numbers to show, with null for a gap: 1 … 4 5 6 … 12
function pageNumbers(current: number, count: number): (number | null)[] {
  if (count <= 7) return Array.from({ length: count }, (_, i) => i);
  const pages = new Set([0, count - 1, current - 1, current, current + 1]);
  const sorted = [...pages].filter((n) => n >= 0 && n < count).sort((a, b) => a - b);
  const out: (number | null)[] = [];
  sorted.forEach((n, i) => {
    if (i > 0 && n - sorted[i - 1] > 1) out.push(null);
    out.push(n);
  });
  return out;
}

function Stat({ label, value, accent }: { label: string; value: number; accent?: boolean }) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-black/[0.08] bg-white px-5 py-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
      <span className="text-[12.5px] font-medium text-secondary/60">{label}</span>
      <span className={cn("text-[24px] font-semibold leading-none", accent && value > 0 ? "text-primary" : "text-secondary")}>
        {value}
      </span>
    </div>
  );
}

function Empty({ title, text }: { title: string; text: string }) {
  return (
    <div className="flex flex-col items-center gap-2 px-6 py-16 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F4F4F2] text-secondary/35 ring-1 ring-black/[0.05]">
        <Inbox className="h-5 w-5" />
      </span>
      <p className="mt-1 text-[14px] font-medium text-secondary/80">{title}</p>
      <p className="text-[12.5px] text-secondary/50">{text}</p>
    </div>
  );
}

function Checkbox({ checked, onChange, label }: { checked: boolean; onChange: () => void; label: string }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={cn(
        "flex h-[18px] w-[18px] cursor-pointer items-center justify-center rounded-[5px] border transition-colors",
        checked ? "border-primary bg-primary text-white" : "border-black/25 bg-white hover:border-black/45",
      )}
    >
      {checked && <Check className="h-3 w-3" strokeWidth={3} />}
    </button>
  );
}

function ToolbarButton({
  onClick,
  icon: Icon,
  disabled,
  children,
}: {
  onClick: () => void;
  icon: LucideIcon;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="flex h-10 cursor-pointer items-center gap-2 rounded-full border border-black/[0.14] bg-white px-4 text-[13px] font-medium text-secondary transition-colors hover:border-secondary hover:bg-secondary hover:text-white disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-black/[0.14] disabled:hover:bg-white disabled:hover:text-secondary"
    >
      <Icon className="h-4 w-4" />
      {children}
    </button>
  );
}

function IconButton({
  label,
  icon: Icon,
  onClick,
  danger,
  disabled,
}: {
  label: string;
  icon: LucideIcon;
  onClick: () => void;
  danger?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border transition-colors disabled:cursor-not-allowed disabled:opacity-35",
        danger
          ? "border-red-100 bg-white text-red-500 hover:border-red-200 hover:bg-red-50"
          : "border-black/[0.1] bg-white text-secondary/60 hover:border-secondary hover:bg-secondary hover:text-white",
      )}
    >
      <Icon className="h-4 w-4" />
    </button>
  );
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={() =>
        navigator.clipboard
          .writeText(text)
          .then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          })
          .catch(() => toast.error("Could not copy"))
      }
      className="flex h-10 cursor-pointer items-center gap-2 rounded-full border border-black/15 bg-white px-4 text-[13px] font-medium text-secondary transition-colors hover:bg-[#f5f5f5]"
    >
      {copied ? <Check className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4" />}
      {copied ? "Copied" : "Copy email"}
    </button>
  );
}
