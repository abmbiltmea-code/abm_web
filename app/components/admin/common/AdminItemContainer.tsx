"use client";

import React, { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface AdminItemContainerProps {
  children: React.ReactNode;
  // false: always open, no toggle. Defaults to collapsible when the first child is a `<Label main>` section title.
  expansion?: boolean;
  // start opened (collapsible sections start closed otherwise)
  defaultOpen?: boolean;
  className?: string;
}

const cardClass =
  "flex flex-col rounded-2xl border border-black/[0.08] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04),0_10px_30px_-16px_rgba(0,0,0,0.14)] transition-[box-shadow,border-color] duration-300";

const isSectionTitle = (node: React.ReactNode) =>
  React.isValidElement<{ main?: boolean }>(node) && Boolean(node.props.main);

// CMS section card. When the first child is the section title (`<Label main>`), clicking it opens / closes the rest.
// Closed content is only hidden (0 height), never unmounted, so every field keeps its value and is still submitted.
// It opens by itself when a field inside it gets focus, or a validation message ([data-form-error]) appears in it.
const AdminItemContainer = ({
  children,
  expansion,
  defaultOpen = false,
  className,
}: AdminItemContainerProps) => {
  const [isExpanded, setIsExpanded] = useState(defaultOpen);
  // content is clipped only while closed or animating; once open, dropdowns / pickers inside can overflow
  const [isOpenSettled, setIsOpenSettled] = useState(defaultOpen);
  const contentRef = useRef<HTMLDivElement>(null);

  const [header, ...content] = React.Children.toArray(children);
  // a title with nothing under it (e.g. only a show/hide toggle) has nothing to expand
  const titleOnly = isSectionTitle(header) && content.length === 0;
  const collapsible = !titleOnly && (expansion ?? isSectionTitle(header));

  useEffect(() => {
    const el = contentRef.current;
    if (!collapsible || !el) return;
    const observer = new MutationObserver(() => {
      if (el.querySelector("[data-form-error]")) setIsExpanded(true);
    });
    observer.observe(el, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [collapsible]);

  if (titleOnly) {
    return (
      <div
        className={cn(
          cardClass,
          "min-h-[64px] justify-center pr-[52px] [&_[data-section-title]]:border-b-0",
          className,
        )}
      >
        {header}
      </div>
    );
  }

  if (!collapsible) {
    return <div className={cn(cardClass, "gap-2", className)}>{children}</div>;
  }

  const toggle = () => {
    setIsOpenSettled(false);
    setIsExpanded((prev) => !prev);
  };

  return (
    <div
      className={cn(
        cardClass,
        isExpanded
          ? "border-black/[0.12] shadow-[0_1px_2px_rgba(0,0,0,0.05),0_18px_40px_-20px_rgba(0,0,0,0.28)]"
          : "hover:border-black/[0.14]",
        className,
      )}
    >
      <div
        role="button"
        tabIndex={0}
        aria-expanded={isExpanded}
        onClick={toggle}
        onKeyDown={(e) => {
          if (e.target !== e.currentTarget) return;
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            toggle();
          }
        }}
        className={cn(
          "group flex min-h-[64px] cursor-pointer select-none items-center justify-between gap-2 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20",
          // the section title label drops its own divider; the card adds one when open
          "[&_[data-section-title]]:cursor-pointer [&_[data-section-title]]:border-b-0",
          // the title's accent bar grows with the section (transition lives on the Label)
          isExpanded
            ? "rounded-t-2xl bg-gradient-to-r from-primary/[0.06] via-transparent to-transparent [&_[data-section-title]]:before:h-9"
            : "rounded-2xl hover:bg-gradient-to-r hover:from-black/[0.025] hover:to-transparent",
        )}
      >
        <div className="min-w-0 flex-1">{header}</div>
        <span
          aria-hidden
          className={cn(
            "mr-5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-all duration-300",
            isExpanded
              ? "border-secondary bg-secondary text-white"
              : "border-black/10 bg-[#F4F4F2] text-secondary/60 group-hover:border-secondary/40 group-hover:text-secondary",
          )}
        >
          <ChevronDown
            className={cn(
              "h-4 w-4 transition-transform duration-300",
              isExpanded && "rotate-180",
            )}
          />
        </span>
      </div>

      <div
        className={cn(
          "grid transition-[grid-template-rows] duration-400 ease-in-out",
          isExpanded ? "border-t border-black/[0.07]" : "border-t-0",
        )}
        style={{ gridTemplateRows: isExpanded ? "1fr" : "0fr" }}
        onTransitionEnd={(e) => {
          if (e.target === e.currentTarget) setIsOpenSettled(isExpanded);
        }}
      >
        <div
          ref={contentRef}
          // relative: absolutely positioned descendants (e.g. dropzone's visually-hidden file input)
          // are clipped with the collapsed section instead of stretching the page's scroll height
          className={cn(
            "relative min-h-0",
            isExpanded && isOpenSettled ? "overflow-visible" : "overflow-hidden",
          )}
          onFocusCapture={() => setIsExpanded(true)}
        >
          <div className="flex flex-col gap-2">{content}</div>
        </div>
      </div>
    </div>
  );
};

export default AdminItemContainer;
