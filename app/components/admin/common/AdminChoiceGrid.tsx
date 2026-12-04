"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Multi-select as a grid of cards (replaces checkbox lists). `ordered` shows the pick
 * order (1, 2, 3…) when the website displays the items in that order.
 */
export default function AdminChoiceGrid({
  options,
  selected,
  onChange,
  ordered = false,
  emptyText = "Nothing to choose from yet.",
}: {
  options: { id: string; label: string }[];
  selected: string[];
  onChange: (ids: string[]) => void;
  ordered?: boolean;
  emptyText?: string;
}) {
  const valid = selected.filter((id) => options.some((o) => o.id === id));
  const allSelected = options.length > 0 && valid.length === options.length;

  const toggle = (id: string) =>
    onChange(selected.includes(id) ? selected.filter((s) => s !== id) : [...selected, id]);

  if (options.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-black/15 bg-[#FAFAF9] px-4 py-6 text-center text-[13px] text-secondary/50">
        {emptyText}
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3 text-[12.5px]">
        <span className="text-secondary/55">
          <span className="font-semibold text-secondary">{valid.length}</span> of {options.length} selected
          {ordered && valid.length > 1 && " · shown on the website in this order"}
        </span>
        <button
          type="button"
          onClick={() => onChange(allSelected ? [] : options.map((o) => o.id))}
          className="cursor-pointer rounded-full px-2.5 py-1 font-medium text-secondary/70 transition-colors hover:bg-black/[0.05] hover:text-secondary"
        >
          {allSelected ? "Clear all" : "Select all"}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 xl:grid-cols-3">
        {options.map((o) => {
          const index = selected.indexOf(o.id);
          const isOn = index !== -1;
          return (
            <button
              key={o.id}
              type="button"
              role="checkbox"
              aria-checked={isOn}
              onClick={() => toggle(o.id)}
              className={cn(
                "group flex min-h-[52px] cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-all",
                isOn
                  ? "border-secondary bg-secondary text-white shadow-[0_8px_20px_-12px_rgba(0,0,0,0.55)]"
                  : "border-black/[0.1] bg-white text-secondary hover:border-black/25 hover:bg-[#FAFAF9]",
              )}
            >
              <span
                className={cn(
                  "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[11px] font-semibold transition-colors",
                  isOn ? "border-primary bg-primary text-white" : "border-black/20 bg-white text-transparent group-hover:border-black/35",
                )}
              >
                {isOn ? ordered ? index + 1 : <Check className="h-3.5 w-3.5" strokeWidth={3} /> : null}
              </span>
              <span className="min-w-0 flex-1 truncate text-[13.5px] font-medium capitalize">
                {o.label.toLowerCase()}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
