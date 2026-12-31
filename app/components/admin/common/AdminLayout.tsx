"use client";

import { Eye, EyeOff, Plus, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Label } from "@/components/ui/label";

/*
 * Layout primitives for CMS section cards (inside <AdminItemContainer>, after the <Label main> title).
 *
 *   <AdminSectionBody>
 *     <AdminFieldGrid>                         two columns, stacks on narrow screens
 *       <AdminField label="Title">…</AdminField>
 *       <AdminField label="Link" hint="/path">…</AdminField>
 *       <AdminField label="Description" full>…</AdminField>   spans both columns
 *     </AdminFieldGrid>
 *     <AdminSubsection title="Button">…</AdminSubsection>    titled group with a divider
 *     <AdminRepeater title="Items" count={n} onAdd={…}>     repeatable items as a card grid
 *       <AdminRepeaterItem index={i} onRemove={…}>…</AdminRepeaterItem>
 *     </AdminRepeater>
 *   </AdminSectionBody>
 */

export function AdminSectionBody({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={cn("flex flex-col gap-6 p-6", className)}>{children}</div>;
}

export function AdminFieldGrid({
  children,
  cols = 2,
  className,
}: {
  children: React.ReactNode;
  cols?: 1 | 2 | 3;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "grid grid-cols-1 gap-x-5 gap-y-5",
        cols === 2 && "lg:grid-cols-2",
        cols === 3 && "lg:grid-cols-3",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function AdminField({
  label,
  hint,
  full = false,
  htmlFor,
  children,
  className,
}: {
  label: React.ReactNode;
  // small helper text under the label (e.g. recommended size, format)
  hint?: React.ReactNode;
  // span all columns of an AdminFieldGrid
  full?: boolean;
  htmlFor?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-2", full && "lg:col-span-full", className)}>
      <div className="flex flex-col gap-1">
        <Label htmlFor={htmlFor}>{label}</Label>
        {hint && <p className="text-[12px] leading-snug text-secondary/50">{hint}</p>}
      </div>
      {children}
    </div>
  );
}

export function AdminSubsection({
  title,
  description,
  actions,
  children,
  className,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("flex flex-col gap-4 border-t border-black/[0.07] pt-6", className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <h3 className="font-tasa text-[14px] font-semibold uppercase tracking-[0.08em] text-secondary/80">
            {title}
          </h3>
          {description && <p className="text-[12.5px] text-secondary/50">{description}</p>}
        </div>
        {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
      </div>
      {children}
    </section>
  );
}

export function AdminRepeater({
  title,
  count,
  description,
  onAdd,
  addLabel = "Add item",
  cols = 3,
  emptyText = "No items yet.",
  actions,
  children,
  className,
}: {
  title: React.ReactNode;
  count?: number;
  description?: React.ReactNode;
  onAdd?: () => void;
  addLabel?: string;
  cols?: 1 | 2 | 3 | 4;
  emptyText?: string;
  // extra header buttons (e.g. reorder)
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  const isEmpty = count === 0;
  return (
    <section className={cn("flex flex-col gap-4", className)}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex items-center gap-2">
            <h3 className="font-tasa text-[14px] font-semibold uppercase tracking-[0.08em] text-secondary/80">
              {title}
            </h3>
            {count !== undefined && (
              <span className="rounded-full bg-black/[0.05] px-2 py-0.5 text-[11px] font-semibold text-secondary/60">
                {count}
              </span>
            )}
          </div>
          {description && <p className="text-[12.5px] text-secondary/50">{description}</p>}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {actions}
          {onAdd && (
            <button
              type="button"
              onClick={onAdd}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-dashed border-primary/45 bg-primary/[0.04] px-4 text-[13px] font-medium text-primary transition-colors hover:border-solid hover:border-primary hover:bg-primary hover:text-white"
            >
              <Plus className="h-4 w-4" />
              {addLabel}
            </button>
          )}
        </div>
      </div>
      {isEmpty ? (
        <p className="rounded-xl border border-dashed border-black/10 bg-[#FAFAF9] px-4 py-8 text-center text-[13px] text-secondary/45">
          {emptyText}
        </p>
      ) : (
        <div
          className={cn(
            "grid grid-cols-1 gap-4",
            cols === 2 && "md:grid-cols-2",
            cols === 3 && "md:grid-cols-2 xl:grid-cols-3",
            cols === 4 && "md:grid-cols-2 xl:grid-cols-4",
          )}
        >
          {children}
        </div>
      )}
    </section>
  );
}

export function AdminRepeaterItem({
  index,
  label = "Item",
  isHidden = false,
  onToggleHidden,
  onRemove,
  actions,
  children,
  className,
}: {
  index: number;
  label?: string;
  // show/hide toggle: pass both; a hidden item stays in the CMS but not on the website
  isHidden?: boolean;
  onToggleHidden?: () => void;
  onRemove?: () => void;
  // extra header buttons (e.g. move up/down)
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex min-w-0 flex-col rounded-xl border border-black/[0.08] bg-[#FAFAF9] transition-colors hover:border-black/[0.16]",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2 border-b border-black/[0.06] px-4 py-2.5">
        <span className="flex items-center gap-2 text-[12.5px] font-semibold text-secondary/80">
          <span className="flex h-6 min-w-6 items-center justify-center rounded-md bg-secondary px-1.5 text-[11px] text-white">
            {index + 1}
          </span>
          {label}
          {isHidden && (
            <span className="rounded-full bg-black/[0.06] px-2 py-0.5 text-[11px] font-medium text-secondary/60">
              Hidden
            </span>
          )}
        </span>
        <div className="flex items-center gap-1.5">
          {actions}
          {onToggleHidden && (
            <button
              type="button"
              onClick={onToggleHidden}
              aria-label={`${isHidden ? "Show" : "Hide"} ${label.toLowerCase()} ${index + 1}`}
              title={isHidden ? "Hidden on website. Click to show" : "Visible on website. Click to hide"}
              className={cn(
                "flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border transition-colors",
                isHidden
                  ? "border-black/10 bg-black/[0.04] text-secondary/50 hover:border-secondary/40 hover:text-secondary"
                  : "border-emerald-200 bg-emerald-50 text-emerald-600 hover:border-emerald-600 hover:bg-emerald-600 hover:text-white",
              )}
            >
              {isHidden ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            </button>
          )}
          {onRemove && (
            <button
              type="button"
              onClick={onRemove}
              aria-label={`Remove ${label.toLowerCase()} ${index + 1}`}
              title="Remove"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-600 transition-colors hover:border-red-600 hover:bg-red-600 hover:text-white"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
      <div className={cn("flex flex-col gap-4 p-4 transition-opacity", isHidden && "opacity-50")}>
        {children}
      </div>
    </div>
  );
}
