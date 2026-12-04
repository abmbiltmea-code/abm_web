"use client";

import * as SelectPrimitive from "@radix-ui/react-select";
import { Check, ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";

// Radix items can't use "" as a value; this stands in for "nothing selected".
const NONE = "__none__";

export type AdminSelectOption = { value: string; label: string };

/**
 * CMS dropdown (replaces the native <select>). Use with react-hook-form's Controller:
 * `value` / `onChange` work with plain string ids, "" meaning none.
 */
export default function AdminSelect({
  value,
  onChange,
  options,
  placeholder = "Select…",
  emptyLabel,
  disabled,
  className,
  name,
}: {
  value?: string | null;
  onChange: (value: string) => void;
  options: AdminSelectOption[];
  placeholder?: string;
  // adds a first item that clears the value (e.g. "Uncategorized")
  emptyLabel?: string;
  disabled?: boolean;
  className?: string;
  name?: string;
}) {
  const current = value ? value : emptyLabel ? NONE : "";

  return (
    <SelectPrimitive.Root
      value={current}
      onValueChange={(v) => onChange(v === NONE ? "" : v)}
      disabled={disabled}
      name={name}
    >
      <SelectPrimitive.Trigger
        className={cn(
          "group flex h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-lg border border-black/[0.14] bg-white px-3 text-left text-[14px] text-secondary shadow-[0_1px_2px_rgba(0,0,0,0.03)] outline-none transition-[border-color,box-shadow]",
          "hover:border-black/25 focus-visible:border-primary/60 focus-visible:ring-4 focus-visible:ring-primary/10",
          "data-[state=open]:border-primary/60 data-[state=open]:ring-4 data-[state=open]:ring-primary/10",
          "data-[placeholder]:text-secondary/45 disabled:cursor-not-allowed disabled:opacity-50",
          "[&>span]:min-w-0 [&>span]:truncate",
          className,
        )}
      >
        <SelectPrimitive.Value placeholder={placeholder} />
        <SelectPrimitive.Icon asChild>
          <ChevronDown className="h-4 w-4 shrink-0 text-secondary/50 transition-transform duration-200 group-data-[state=open]:rotate-180" />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>

      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          position="popper"
          sideOffset={6}
          className={cn(
            "admin-console relative z-[120] max-h-[min(320px,var(--radix-select-content-available-height))] w-[var(--radix-select-trigger-width)] min-w-[180px] overflow-hidden rounded-xl border border-black/10 bg-white p-1 shadow-[0_20px_50px_-18px_rgba(0,0,0,0.35),0_2px_6px_rgba(0,0,0,0.05)]",
          )}
        >
          <SelectPrimitive.ScrollUpButton className="flex h-6 cursor-default items-center justify-center text-secondary/50">
            <ChevronUp className="h-4 w-4" />
          </SelectPrimitive.ScrollUpButton>
          <SelectPrimitive.Viewport className="p-0.5">
            {emptyLabel && <Item value={NONE} label={emptyLabel} muted />}
            {options.length === 0 && !emptyLabel ? (
              <div className="px-3 py-6 text-center text-[13px] text-secondary/50">
                No options yet
              </div>
            ) : (
              options.map((o) => <Item key={o.value} value={o.value} label={o.label} />)
            )}
          </SelectPrimitive.Viewport>
          <SelectPrimitive.ScrollDownButton className="flex h-6 cursor-default items-center justify-center text-secondary/50">
            <ChevronDown className="h-4 w-4" />
          </SelectPrimitive.ScrollDownButton>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
}

function Item({ value, label, muted }: { value: string; label: string; muted?: boolean }) {
  return (
    <SelectPrimitive.Item
      value={value}
      className={cn(
        "relative flex h-9 cursor-pointer select-none items-center rounded-lg pl-3 pr-9 text-[14px] outline-none transition-colors",
        "data-[highlighted]:bg-[#F4F4F2] data-[state=checked]:bg-primary/[0.07] data-[state=checked]:font-medium data-[state=checked]:text-primary",
        muted ? "text-secondary/55" : "text-secondary",
      )}
    >
      <SelectPrimitive.ItemText>{label}</SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator className="absolute right-3 flex items-center">
        <Check className="h-4 w-4" />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  );
}
