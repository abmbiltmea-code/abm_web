"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { memo, useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface ClientSideLinkProps {
  href: string;
  name: string;
  icon: React.ReactNode;
  className?: string;
  children?: { href: string; name: string }[];
  isOpen?: boolean;
  setOpenLink?: (href: string | null) => void;
  hasChild?: boolean;
  isActiveOverride?: boolean;
  /** Icon-only sidebar mode: hides the label and shows it as a hover tooltip. */
  collapsed?: boolean;
}

function ClientSideLink({
  href,
  name,
  icon,
  className,
  children,
  isOpen = false,
  setOpenLink,
  hasChild = false,
  isActiveOverride,
  collapsed = false,
}: ClientSideLinkProps) {
  const pathname = usePathname();
  // fixed-position tooltip so the scrollable nav never clips it in icon-only mode
  const [tip, setTip] = useState<{ top: number; left: number } | null>(null);

  const isActive =
    isActiveOverride ?? (pathname === href || pathname?.startsWith(`${href}/`));

  const showChildren = hasChild && children && !collapsed;

  return (
    <div>
      <Link
        href={href}
        aria-label={collapsed ? name : undefined}
        aria-current={isActive ? "page" : undefined}
        onClick={() => setOpenLink?.(isOpen ? null : href)}
        onMouseEnter={(e) => {
          if (!collapsed) return;
          const rect = e.currentTarget.getBoundingClientRect();
          setTip({ top: rect.top + rect.height / 2, left: rect.right + 12 });
        }}
        onMouseLeave={() => setTip(null)}
        className={cn(
          "group relative flex items-center gap-3 rounded-xl py-1.5 text-[14px] font-medium transition-all duration-200",
          collapsed ? "justify-center px-0" : "justify-between px-2",
          isActive
            ? "bg-gradient-to-r from-primary/25 to-primary/[0.03] text-white"
            : "text-white/65 hover:bg-white/[0.06] hover:text-white",
          className,
        )}
      >
        {isActive && (
          <span className="absolute -left-3 top-1/2 h-6 w-[3px] -translate-y-1/2 rounded-r-full bg-primary" />
        )}
        <span className="flex min-w-0 items-center gap-3">
          <span
            className={cn(
              "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-all duration-200",
              isActive
                ? "bg-primary text-white shadow-[0_6px_14px_-6px_rgba(227,30,38,0.8)]"
                : "bg-white/[0.06] text-white/60 group-hover:bg-white/[0.12] group-hover:text-white",
            )}
          >
            {icon}
          </span>
          {!collapsed && <span className="truncate">{name}</span>}
        </span>
        {hasChild && !collapsed && (
          <ChevronDown
            className={cn(
              "mr-1 h-4 w-4 shrink-0 text-white/50 transition-transform duration-200",
              isOpen && "rotate-180",
            )}
          />
        )}
      </Link>

      {collapsed && tip && (
        <span
          role="tooltip"
          style={{ top: tip.top, left: tip.left }}
          className="pointer-events-none fixed z-[60] -translate-y-1/2 whitespace-nowrap rounded-md bg-[#111] px-2.5 py-1 text-[12px] font-medium text-white shadow-lg ring-1 ring-white/10"
        >
          {name}
        </span>
      )}

      {showChildren && (
        <div
          className={cn(
            "grid transition-all duration-200 ease-out",
            isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
          )}
        >
          <div className="overflow-hidden">
            <div className="mb-1 ml-[26px] mt-1 flex flex-col gap-0.5 border-l border-white/15 pl-3">
              {children.map((item) => {
                const isChildActive =
                  pathname === item.href || pathname?.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={isChildActive ? "page" : undefined}
                    className={cn(
                      "relative rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors",
                      isChildActive
                        ? "bg-white/[0.07] text-white"
                        : "text-white/55 hover:bg-white/[0.05] hover:text-white",
                    )}
                  >
                    {isChildActive && (
                      <span className="absolute -left-[13px] top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary" />
                    )}
                    {item.name}
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default memo(ClientSideLink);
